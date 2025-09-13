import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import type { Tables } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if user is admin
    const { data: userProfile } = await supabaseAdmin
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!userProfile || (userProfile as any).role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    // Get dashboard statistics
    const [
      { count: totalUsers },
      { count: totalTextbooks },
      { count: totalScans },
      { count: totalQuizzes },
      { count: totalSessions },
      { data: recentActivity },
      { data: topTextbooks },
      { data: userStats },
    ] = await Promise.all([
      // Total users count
      supabaseAdmin
        .from('users')
        .select('*', { count: 'exact', head: true }),

      // Total textbooks count
      supabaseAdmin
        .from('textbooks')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true),

      // Total scans count
      supabaseAdmin
        .from('scans')
        .select('*', { count: 'exact', head: true }),

      // Total quizzes count
      supabaseAdmin
        .from('quizzes')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true),

      // Total quiz sessions count
      supabaseAdmin
        .from('quiz_sessions')
        .select('*', { count: 'exact', head: true }),

      // Recent activity (last 10 analytics events)
      supabaseAdmin
        .from('analytics_events')
        .select(`
          *,
          users (
            full_name,
            role
          )
        `)
        .order('created_at', { ascending: false })
        .limit(10),

      // Top textbooks by scan count
      supabaseAdmin
        .from('textbooks')
        .select(`
          id,
          title,
          subject,
          grade_level,
          scans (count)
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(5),

      // User role distribution
      supabaseAdmin
        .from('users')
        .select('role')
    ])

    // Process user role statistics
    const roleStats = (userStats || []).reduce((acc: Record<string, number>, user: Tables<'users'>) => {
      acc[user.role] = (acc[user.role] || 0) + 1
      return acc
    }, {})

    // Get recent scans with processing status
    const { data: recentScans } = await supabaseAdmin
      .from('scans')
      .select(`
        id,
        processing_status,
        created_at,
        users (
          full_name
        ),
        textbooks (
          title
        )
      `)
      .order('created_at', { ascending: false })
      .limit(5)

    // Calculate average quiz scores
    const { data: avgScores } = await supabaseAdmin
      .from('quiz_sessions')
      .select('score')
      .limit(1000)

    const averageQuizScore = avgScores && avgScores.length > 0
      ? avgScores.reduce((sum, session) => sum + (session as any).score, 0) / avgScores.length
      : 0

    return NextResponse.json({
      stats: {
        totalUsers: totalUsers || 0,
        totalTextbooks: totalTextbooks || 0,
        totalScans: totalScans || 0,
        totalQuizzes: totalQuizzes || 0,
        totalSessions: totalSessions || 0,
        roleDistribution: roleStats,
        averageQuizScore: Math.round(averageQuizScore),
      },
      recentActivity: recentActivity || [],
      topTextbooks: topTextbooks || [],
      recentScans: recentScans || [],
    })

  } catch (error) {
    console.error('Admin dashboard error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}