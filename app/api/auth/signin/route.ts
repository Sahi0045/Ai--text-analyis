import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import type { AuthRequest, AuthResponse, UserProfile } from '@/types/api'

export async function POST(request: NextRequest) {
  try {
    const { email, password }: AuthRequest = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 401 }
      )
    }

    // Get user profile data
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single() as { data: UserProfile | null; error: any }

    if (profileError && profileError.code !== 'PGRST116') {
      console.error('Error fetching user profile:', profileError)
    }

    const response: AuthResponse = {
      user: data.user ? {
        id: data.user.id,
        email: data.user.email || '',
        role: userProfile?.role || 'student'
      } : undefined,
      profile: userProfile || undefined,
      session: data.session,
      message: 'Sign in successful'
    }
    
    return NextResponse.json(response)

  } catch (error) {
    console.error('Sign in error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}