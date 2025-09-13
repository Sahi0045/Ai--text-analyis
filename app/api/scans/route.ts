import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { uploadFile, getPublicUrl } from '@/lib/supabase'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import type { InsertDto } from '@/lib/supabase'
import type { ScanData, ScanRequest, ScanResponse } from '@/types/api'

// Helper function to parse form data
async function parseFormData(request: NextRequest) {
  const data = await request.formData()
  const file = data.get('image') as File
  const textbookId = data.get('textbookId') as string
  const pageNumber = data.get('pageNumber') as string
  
  return { file, textbookId, pageNumber: pageNumber ? parseInt(pageNumber) : null }
}

export async function POST(request: NextRequest) {
  try {
    // Get user from auth
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { file, textbookId, pageNumber } = await parseFormData(request)

    if (!file) {
      return NextResponse.json(
        { error: 'No image file provided' },
        { status: 400 }
      )
    }

    // Generate unique filename
    const fileExtension = path.extname(file.name)
    const fileName = `${user.id}/${uuidv4()}${fileExtension}`

    // Convert File to Buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Upload file to Supabase Storage
    const { error: uploadError } = await uploadFile(
      'textbook-scans',
      fileName,
      buffer,
      {
        contentType: file.type,
        upsert: false,
      }
    )

    if (uploadError) {
      console.error('Upload error:', uploadError)
      return NextResponse.json(
        { error: 'Failed to upload image' },
        { status: 500 }
      )
    }

    // Get public URL
    const imageUrl = getPublicUrl('textbook-scans', fileName)

    // Create scan record
    const scanInsert: InsertDto<'scans'> = {
      user_id: user.id,
      textbook_id: textbookId || null,
      original_image_url: imageUrl,
      page_number: pageNumber,
      processing_status: 'pending',
    }

    const { data: scanData, error: scanError } = await supabase
      .from('scans')
      .insert(scanInsert as any)
      .select()
      .single()

    if (scanError) {
      console.error('Scan creation error:', scanError)
      return NextResponse.json(
        { error: 'Failed to create scan record' },
        { status: 500 }
      )
    }

    // Trigger background processing (you can implement this with a queue)
    // For now, we'll just return the scan ID
    
    const response: ScanResponse = {
      scan: scanData,
      message: 'Image uploaded successfully. Processing will begin shortly.'
    }
    
    return NextResponse.json(response)

  } catch (error) {
    console.error('Scan upload error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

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
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const status = searchParams.get('status')
    const textbookId = searchParams.get('textbookId')

    const offset = (page - 1) * limit

    let query = supabase
      .from('scans')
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
          is_published
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (status) {
      query = query.eq('processing_status', status)
    }

    if (textbookId) {
      query = query.eq('textbook_id', textbookId)
    }

    const { data: scans, error: scansError } = await query

    if (scansError) {
      console.error('Error fetching scans:', scansError)
      return NextResponse.json(
        { error: 'Failed to fetch scans' },
        { status: 500 }
      )
    }

    // Get total count for pagination
    let countQuery = supabase
      .from('scans')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)

    if (status) {
      countQuery = countQuery.eq('processing_status', status)
    }

    if (textbookId) {
      countQuery = countQuery.eq('textbook_id', textbookId)
    }

    const { count, error: countError } = await countQuery

    if (countError) {
      console.error('Error getting scan count:', countError)
    }

    return NextResponse.json({
      scans,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    })

  } catch (error) {
    console.error('Get scans error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}