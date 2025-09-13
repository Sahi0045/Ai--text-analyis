import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import fs from 'fs'
import path from 'path'

export async function GET(request: NextRequest) {
  try {
    // For now, we'll serve the static data from the JSON file
    // In a real implementation, this would fetch from the database
    const dataPath = path.join(process.cwd(), 'data', 'recent-sessions.json')
    const fileContents = fs.readFileSync(dataPath, 'utf8')
    const data = JSON.parse(fileContents)

    // Optionally, you could also fetch real user data from Supabase
    // const { data: { user }, error: authError } = await supabase.auth.getUser()
    // if (!authError && user) {
    //   // Fetch user's actual progress from database
    //   const { data: userProgress } = await supabase
    //     .from('user_progress')
    //     .select('*')
    //     .eq('user_id', user.id)
    //     .order('last_accessed', { ascending: false })
    // }

    return NextResponse.json({
      success: true,
      data: data.recentSessions,
      userStats: data.userStats,
      recommendations: data.recommendations
    })
  } catch (error) {
    console.error('Error fetching recent sessions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch recent sessions' },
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

    const body = await request.json()
    const { action, sessionData } = body

    switch (action) {
      case 'update-progress':
        // Update user progress in database
        // Note: This would need to be implemented based on your actual database schema
        console.log('Update progress:', sessionData)
        return NextResponse.json({ success: true })

      case 'track-interaction':
        // Track user interaction
        // Note: This would need to be implemented based on your actual database schema
        console.log('Track interaction:', sessionData)
        return NextResponse.json({ success: true })

      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        )
    }
  } catch (error) {
    console.error('Error processing recent sessions request:', error)
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    )
  }
}
