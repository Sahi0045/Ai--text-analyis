import { NextRequest, NextResponse } from 'next/server'
import { supabase, supabaseAdmin } from '@/lib/supabase'
import type { InsertDto } from '@/lib/supabase'

interface RouteParams {
  params: {
    id: string
  }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { data: quiz, error: quizError } = await supabase
      .from('quizzes')
      .select(`
        *,
        ar_content (
          id,
          title,
          description,
          scan_id
        )
      `)
      .eq('id', params.id)
      .eq('is_active', true)
      .single()

    if (quizError) {
      if (quizError.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Quiz not found' },
          { status: 404 }
        )
      }
      console.error('Error fetching quiz:', quizError)
      return NextResponse.json(
        { error: 'Failed to fetch quiz' },
        { status: 500 }
      )
    }

    return NextResponse.json({ quiz })

  } catch (error) {
    console.error('Get quiz error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const sessionData = await request.json()

    // Validate required fields
    if (!sessionData.answers || !Array.isArray(sessionData.answers)) {
      return NextResponse.json(
        { error: 'Answers are required' },
        { status: 400 }
      )
    }

    // Get quiz details
    const { data: quiz, error: quizError } = await supabase
      .from('quizzes')
      .select('*')
      .eq('id', params.id)
      .eq('is_active', true)
      .single()

    if (quizError || !quiz) {
      return NextResponse.json(
        { error: 'Quiz not found' },
        { status: 404 }
      )
    }

    // Calculate score
    const questions = (quiz as any).questions as any[]
    const answers = sessionData.answers
    let correctAnswers = 0

    for (let i = 0; i < Math.min(questions.length, answers.length); i++) {
      const question = questions[i]
      const userAnswer = answers[i]

      if (question.correctAnswer === userAnswer.answer) {
        correctAnswers++
      }
    }

    const score = Math.round((correctAnswers / questions.length) * 100)

    // Create quiz session
    const sessionInsert: InsertDto<'quiz_sessions'> = {
      user_id: user.id,
      quiz_id: params.id,
      answers: sessionData.answers,
      score,
      total_questions: questions.length,
      correct_answers: correctAnswers,
      time_taken: sessionData.time_taken || 0,
      completed_at: new Date().toISOString(),
    }

    const { data: session, error: sessionError } = await supabase
      .from('quiz_sessions')
      .insert(sessionInsert as any)
      .select()
      .single()

    if (sessionError) {
      console.error('Error creating quiz session:', sessionError)
      return NextResponse.json(
        { error: 'Failed to save quiz session' },
        { status: 500 }
      )
    }

    // Return results
    const passed = score >= (quiz as any).passing_score
    
    return NextResponse.json({
      session,
      results: {
        score,
        correctAnswers,
        totalQuestions: questions.length,
        passed,
        passingScore: (quiz as any).passing_score,
        timeTaken: sessionData.time_taken || 0,
      },
      message: passed ? 'Congratulations! You passed the quiz!' : 'You can try again to improve your score.'
    })

  } catch (error) {
    console.error('Submit quiz error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}