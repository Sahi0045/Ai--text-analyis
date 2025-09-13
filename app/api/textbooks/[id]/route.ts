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
    const { data: textbook, error: textbookError } = await supabase
      .from('textbooks')
      .select(`
        *,
        users!textbooks_created_by_fkey (
          full_name,
          email
        )
      `)
      .eq('id', params.id)
      .eq('is_active', true)
      .single()

    if (textbookError) {
      if (textbookError.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Textbook not found' },
          { status: 404 }
        )
      }
      console.error('Error fetching textbook:', textbookError)
      return NextResponse.json(
        { error: 'Failed to fetch textbook' },
        { status: 500 }
      )
    }

    // Get scan count for this textbook
    const { count: scanCount, error: scanCountError } = await supabase
      .from('scans')
      .select('*', { count: 'exact', head: true })
      .eq('textbook_id', params.id)

    if (scanCountError) {
      console.error('Error getting scan count:', scanCountError)
    }

    return NextResponse.json({
      textbook: {
        ...(textbook as any),
        scan_count: scanCount || 0,
      },
    })

  } catch (error) {
    console.error('Get textbook error:', error)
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

    // Check if user owns this textbook or is admin
    const { data: textbook, error: fetchError } = await supabase
      .from('textbooks')
      .select('created_by')
      .eq('id', params.id)
      .single()

    if (fetchError || !textbook) {
      return NextResponse.json(
        { error: 'Textbook not found' },
        { status: 404 }
      )
    }

    // Check permissions
    const { data: userProfile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    const isOwner = (textbook as any).created_by === user.id
    const isAdmin = (userProfile as any)?.role === 'admin'

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    const updates = await request.json()

    // Filter allowed fields
    const allowedFields = [
      'title', 'subject', 'grade_level', 'isbn', 'cover_image_url',
      'description', 'publisher', 'author', 'total_pages'
    ]
    
    const filteredUpdates = Object.keys(updates)
      .filter(key => allowedFields.includes(key))
      .reduce((obj, key) => {
        (obj as any)[key] = updates[key]
        return obj
      }, {} as UpdateDto<'textbooks'>)

    // @ts-expect-error - Supabase type inference issue with strict mode
    const { data: updatedTextbook, error: updateError } = await supabase
      .from('textbooks')
      .update(filteredUpdates)
      .eq('id', params.id)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating textbook:', updateError)
      return NextResponse.json(
        { error: 'Failed to update textbook' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      textbook: updatedTextbook,
      message: 'Textbook updated successfully'
    })

  } catch (error) {
    console.error('Update textbook error:', error)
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

    // Check if user is admin (only admins can delete textbooks)
    const { data: userProfile } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!userProfile || (userProfile as any).role !== 'admin') {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    // @ts-expect-error - Supabase type inference issue with strict mode
    // Soft delete by setting is_active to false
    const { data: deletedTextbook, error: deleteError } = await supabase
      .from('textbooks')
      .update({ is_active: false })
      .eq('id', params.id)
      .select()
      .single()

    if (deleteError) {
      if (deleteError.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Textbook not found' },
          { status: 404 }
        )
      }
      console.error('Error deleting textbook:', deleteError)
      return NextResponse.json(
        { error: 'Failed to delete textbook' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: 'Textbook deleted successfully'
    })

  } catch (error) {
    console.error('Delete textbook error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}