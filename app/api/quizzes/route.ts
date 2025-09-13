import { NextRequest, NextResponse } from 'next/server'
import { supabase, supabaseAdmin } from '@/lib/supabase'
import type { InsertDto } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const arContentId = searchParams.get('arContentId')
    const isActive = searchParams.get('isActive')

    let query = supabase
      .from('quizzes')
      .select(`
        *,
        ar_content (
          id,
          title,
          scan_id
        )
      `)
      .order('created_at', { ascending: false })

    if (arContentId) {
      query = query.eq('ar_content_id', arContentId)
    }

    if (isActive !== null) {
      query = query.eq('is_active', isActive === 'true')
    }

    const { data: quizzes, error: quizzesError } = await query

    if (quizzesError) {
      console.error('Error fetching quizzes:', quizzesError)
      return NextResponse.json(
        { error: 'Failed to fetch quizzes' },
        { status: 500 }
      )
    }

    return NextResponse.json({ quizzes })

  } catch (error) {
    console.error('Get quizzes error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if user is teacher or admin
    const { data: userProfile } = await supabaseAdmin
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!userProfile || !['teacher', 'admin'].includes((userProfile as any).role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    const quizData = await request.json()

    // Validate required fields
    const requiredFields = ['ar_content_id', 'title', 'questions']
    for (const field of requiredFields) {
      if (!quizData[field]) {
        return NextResponse.json(
          { error: `${field} is required` },
          { status: 400 }
        )
      }
    }

    // Validate questions format
    if (!Array.isArray(quizData.questions) || quizData.questions.length === 0) {
      return NextResponse.json(
        { error: 'At least one question is required' },
        { status: 400 }
      )
    }

    const quizInsert: InsertDto<'quizzes'> = {
      ar_content_id: quizData.ar_content_id,
      title: quizData.title,
      description: quizData.description,
      questions: quizData.questions,
      total_questions: quizData.questions.length,
      passing_score: quizData.passing_score || 70,
      time_limit: quizData.time_limit,
    }

    const { data: quiz, error: createError } = await supabase
      .from('quizzes')
      .insert(quizInsert as any)
      .select()
      .single()

    if (createError) {
      console.error('Error creating quiz:', createError)
      return NextResponse.json(
        { error: 'Failed to create quiz' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      quiz,
      message: 'Quiz created successfully'
    })

  } catch (error) {
    console.error('Create quiz error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}