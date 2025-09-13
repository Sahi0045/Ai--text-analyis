import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import type { UpdateDto } from '@/lib/supabase'

interface RouteParams {
  params: {
    id: string
  }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { data: scan, error: scanError } = await supabase
      .from('scans')
      .select(`
        *,
        textbooks (
          id,
          title,
          subject,
          grade_level,
          author,
          publisher
        ),
        ar_content (
          id,
          title,
          description,
          story_narrative,
          key_terms,
          ar_model_url,
          audio_narration_url,
          audio_duration,
          thumbnail_url,
          is_published,
          quizzes (
            id,
            title,
            description,
            questions,
            total_questions,
            passing_score,
            time_limit,
            is_active
          )
        )
      `)
      .eq('id', params.id)
      .eq('user_id', user.id)
      .single()

    if (scanError) {
      if (scanError.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Scan not found' },
          { status: 404 }
        )
      }
      console.error('Error fetching scan:', scanError)
      return NextResponse.json(
        { error: 'Failed to fetch scan' },
        { status: 500 }
      )
    }

    return NextResponse.json({ scan })

  } catch (error) {
    console.error('Get scan error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const updates = await request.json()

    // Only allow certain fields to be updated
    const allowedFields = ['textbook_id', 'page_number', 'extracted_text', 'processing_status']
    const filteredUpdates = Object.keys(updates)
      .filter(key => allowedFields.includes(key))
      .reduce((obj, key) => {
        (obj as any)[key] = updates[key]
        return obj
      }, {} as UpdateDto<'scans'>)

    // @ts-expect-error - Supabase type inference issue with strict mode
    const { data: scan, error: updateError } = await supabase
      .from('scans')
      .update(filteredUpdates)
      .eq('id', params.id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (updateError) {
      if (updateError.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Scan not found' },
          { status: 404 }
        )
      }
      console.error('Error updating scan:', updateError)
      return NextResponse.json(
        { error: 'Failed to update scan' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      scan,
      message: 'Scan updated successfully'
    })

  } catch (error) {
    console.error('Update scan error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // First check if scan exists and belongs to user
    const { data: existingScan, error: fetchError } = await supabase
      .from('scans')
      .select('id, original_image_url')
      .eq('id', params.id)
      .eq('user_id', user.id)
      .single()

    if (fetchError || !existingScan) {
      return NextResponse.json(
        { error: 'Scan not found' },
        { status: 404 }
      )
    }

    // Delete the scan record (this will cascade delete related AR content)
    const { error: deleteError } = await supabase
      .from('scans')
      .delete()
      .eq('id', params.id)
      .eq('user_id', user.id)

    if (deleteError) {
      console.error('Error deleting scan:', deleteError)
      return NextResponse.json(
        { error: 'Failed to delete scan' },
        { status: 500 }
      )
    }

    // TODO: Delete associated files from storage
    // You might want to do this in a background job

    return NextResponse.json({
      message: 'Scan deleted successfully'
    })

  } catch (error) {
    console.error('Delete scan error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}