import { NextRequest, NextResponse } from 'next/server'
import { supabase, supabaseAdmin } from '@/lib/supabase'
import type { Tables, InsertDto, UpdateDto } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const textbookId = searchParams.get('textbookId')
    const arContentId = searchParams.get('arContentId')

    let query = supabase
      .from('user_progress')
      .select(`
        *,
        textbooks (
          id,
          title,
          subject,
          grade_level
        ),
        ar_content (
          id,
          title,
          description
        )
      `)
      .eq('user_id', user.id)
      .order('last_accessed', { ascending: false })

    if (textbookId) {
      query = query.eq('textbook_id', textbookId)
    }

    if (arContentId) {
      query = query.eq('ar_content_id', arContentId)
    }

    const { data: progress, error: progressError } = await query

    if (progressError) {
      console.error('Error fetching user progress:', progressError)
      return NextResponse.json(
        { error: 'Failed to fetch progress' },
        { status: 500 }
      )
    }

    // Calculate summary statistics
    const totalInteractions = (progress || []).reduce((sum, p: Tables<'user_progress'>) => sum + p.interactions_count, 0)
    const totalTimeSpent = (progress || []).reduce((sum, p: Tables<'user_progress'>) => sum + p.time_spent, 0)
    const averageProgress = progress && progress.length > 0 
      ? (progress as Tables<'user_progress'>[]).reduce((sum, p) => sum + p.progress_percentage, 0) / progress.length 
      : 0

    return NextResponse.json({
      progress,
      summary: {
        totalInteractions,
        totalTimeSpent,
        averageProgress: Math.round(averageProgress),
        activeContent: progress.length,
      },
    })

  } catch (error) {
    console.error('Get progress error:', error)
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

    const progressData = await request.json()

    // Validate required fields
    const requiredFields = ['textbook_id', 'ar_content_id']
    for (const field of requiredFields) {
      if (!progressData[field]) {
        return NextResponse.json(
          { error: `${field} is required` },
          { status: 400 }
        )
      }
    }

    // Check if progress record exists
    const { data: existingProgress, error: fetchError } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('ar_content_id', progressData.ar_content_id)
      .single()

    let progressRecord

    if (existingProgress) {
      // Update existing progress
      const updateData: UpdateDto<'user_progress'> = {
        progress_percentage: Math.max(
          (existingProgress as any).progress_percentage,
          progressData.progress_percentage || 0
        ),
        time_spent: (existingProgress as any).time_spent + (progressData.time_increment || 0),
        interactions_count: (existingProgress as any).interactions_count + (progressData.interactions_increment || 0),
        last_accessed: new Date().toISOString(),
      }

      // @ts-expect-error - Supabase type inference issue with strict mode
      const { data: updated, error: updateError } = await supabase
        .from('user_progress')
        .update(updateData)
        .eq('id', (existingProgress as any).id)
        .select()
        .single()

      if (updateError) {
        console.error('Error updating progress:', updateError)
        return NextResponse.json(
          { error: 'Failed to update progress' },
          { status: 500 }
        )
      }

      progressRecord = updated

    } else {
      // Create new progress record
      const insertData: InsertDto<'user_progress'> = {
        user_id: user.id,
        textbook_id: progressData.textbook_id,
        ar_content_id: progressData.ar_content_id,
        progress_percentage: progressData.progress_percentage || 0,
        time_spent: progressData.time_increment || 0,
        interactions_count: progressData.interactions_increment || 0,
      }

      const { data: created, error: createError } = await supabase
        .from('user_progress')
        .insert(insertData as any)
        .select()
        .single()

      if (createError) {
        console.error('Error creating progress:', createError)
        return NextResponse.json(
          { error: 'Failed to create progress record' },
          { status: 500 }
        )
      }

      progressRecord = created
    }

    return NextResponse.json({
      progress: progressRecord,
      message: 'Progress updated successfully'
    })

  } catch (error) {
    console.error('Update progress error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}