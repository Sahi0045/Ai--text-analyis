import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import type { InsertDto } from '@/lib/supabase'
import type { TextbookData, UserProfile, PaginatedResponse } from '@/types/api'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const subject = searchParams.get('subject')
    const gradeLevel = searchParams.get('gradeLevel')
    const search = searchParams.get('search')

    const offset = (page - 1) * limit

    let query = supabase
      .from('textbooks')
      .select(`
        id,
        title,
        subject,
        grade_level,
        isbn,
        cover_image_url,
        description,
        publisher,
        author,
        total_pages,
        created_at,
        users!textbooks_created_by_fkey (
          full_name
        )
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (subject) {
      query = query.ilike('subject', `%${subject}%`)
    }

    if (gradeLevel) {
      query = query.eq('grade_level', gradeLevel)
    }

    if (search) {
      query = query.or(`title.ilike.%${search}%,author.ilike.%${search}%,publisher.ilike.%${search}%`)
    }

    const { data: textbooks, error: textbooksError } = await query

    if (textbooksError) {
      console.error('Error fetching textbooks:', textbooksError)
      return NextResponse.json(
        { error: 'Failed to fetch textbooks' },
        { status: 500 }
      )
    }

    // Get total count for pagination
    let countQuery = supabase
      .from('textbooks')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true)

    if (subject) {
      countQuery = countQuery.ilike('subject', `%${subject}%`)
    }

    if (gradeLevel) {
      countQuery = countQuery.eq('grade_level', gradeLevel)
    }

    if (search) {
      countQuery = countQuery.or(`title.ilike.%${search}%,author.ilike.%${search}%,publisher.ilike.%${search}%`)
    }

    const { count, error: countError } = await countQuery

    if (countError) {
      console.error('Error getting textbook count:', countError)
    }

    return NextResponse.json({
      textbooks,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    })

  } catch (error) {
    console.error('Get textbooks error:', error)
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
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profileError || !userProfile || !['teacher', 'admin'].includes((userProfile as UserProfile).role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    const textbookData: Partial<TextbookData> = await request.json()

    // Validate required fields
    const requiredFields = ['title', 'subject', 'grade_level']
    for (const field of requiredFields) {
      if (!textbookData[field]) {
        return NextResponse.json(
          { error: `${field} is required` },
          { status: 400 }
        )
      }
    }

    const textbookInsert: InsertDto<'textbooks'> = {
      title: textbookData.title,
      subject: textbookData.subject,
      grade_level: textbookData.grade_level,
      isbn: textbookData.isbn,
      cover_image_url: textbookData.cover_image_url,
      description: textbookData.description,
      publisher: textbookData.publisher,
      author: textbookData.author,
      total_pages: textbookData.total_pages,
      created_by: user.id,
    }

    const { data: textbook, error: createError } = await supabase
      .from('textbooks')
      .insert(textbookInsert)
      .select()
      .single()

    if (createError) {
      console.error('Error creating textbook:', createError)
      return NextResponse.json(
        { error: 'Failed to create textbook' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      textbook,
      message: 'Textbook created successfully'
    })

  } catch (error) {
    console.error('Create textbook error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}