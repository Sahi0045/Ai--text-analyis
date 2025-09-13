import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import type { UpdateDto } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const { email, password, fullName, role = 'student', gradeLevel, school } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Create auth user
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role,
          grade_level: gradeLevel,
          school,
        },
      },
    })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    // The user profile will be created automatically via the trigger
    // But we can update additional fields if needed
    if (data.user && (gradeLevel || school)) {
      const updateData: UpdateDto<'users'> = {
        grade_level: gradeLevel,
        school,
      }

      const { error: updateError } = await supabase
        .from('users')
        // @ts-expect-error - Supabase type inference issue with strict mode
        .update(updateData)
        .eq('id', data.user.id)

      if (updateError) {
        console.error('Error updating user profile:', updateError)
      }
    }

    return NextResponse.json({
      user: data.user,
      session: data.session,
      message: data.user 
        ? 'Account created successfully! Please check your email to confirm your account.'
        : 'Please check your email to confirm your account.'
    })

  } catch (error) {
    console.error('Sign up error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}