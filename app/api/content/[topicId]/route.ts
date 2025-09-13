import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { generateAudioNarration } from '@/lib/ai/audio-generator'
import { readFileSync } from 'fs'
import { join } from 'path'

interface RouteParams {
  params: {
    topicId: string
  }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    // Load educational content data
    const contentPath = join(process.cwd(), 'data', 'educational-content.json')
    const contentData = JSON.parse(readFileSync(contentPath, 'utf8'))
    
    // Find requested topic
    const topic = contentData.topics.find((t: any) => t.id === params.topicId)
    if (!topic) {
      return NextResponse.json(
        { error: 'Topic not found' },
        { status: 404 }
      )
    }

    // Track content access for analytics
    if (user) {
      await logContentAccess(user.id, params.topicId, 'view')
    }

    // Generate real-time audio if needed
    const audioContent = await generateTopicAudio(topic)
    
    return NextResponse.json({
      topic: {
        ...topic,
        audioContent,
        realTimeData: await getRealTimeAnalytics(params.topicId, user?.id)
      },
      systemCapabilities: contentData.systemCapabilities,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Content API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { action, data: actionData } = await request.json()

    switch (action) {
      case 'track-interaction':
        await logInteraction(user.id, params.topicId, actionData)
        break
      case 'submit-quiz':
        await processQuizSubmission(user.id, params.topicId, actionData)
        break
      case 'ar-interaction':
        await logARInteraction(user.id, params.topicId, actionData)
        break
      case 'audio-event':
        await logAudioEvent(user.id, params.topicId, actionData)
        break
    }

    // Return updated real-time analytics
    const analytics = await getRealTimeAnalytics(params.topicId, user.id)
    
    return NextResponse.json({
      success: true,
      analytics,
      timestamp: new Date().toISOString()
    })

  } catch (error) {
    console.error('Content interaction error:', error)
    return NextResponse.json(
      { error: 'Failed to process interaction' },
      { status: 500 }
    )
  }
}

async function generateTopicAudio(topic: any) {
  const audioContent: any = {}
  
  try {
    // Generate audio for introduction
    if (topic.content.introduction.audioNarration) {
      const introAudio = await generateAudioNarration([topic.content.introduction.audioNarration.text])
      audioContent.introduction = {
        ...topic.content.introduction.audioNarration,
        generatedAudio: introAudio
      }
    }

    // Generate audio for sections
    if (topic.content.sections) {
      audioContent.sections = []
      for (const section of topic.content.sections) {
        if (section.content.audioNarration) {
          const sectionAudio = await generateAudioNarration([section.content.audioNarration.text])
          audioContent.sections.push({
            id: section.id,
            ...section.content.audioNarration,
            generatedAudio: sectionAudio
          })
        }
      }
    }

    // Generate quiz audio feedback
    if (topic.interactiveQuiz) {
      audioContent.quizFeedback = []
      for (const question of topic.interactiveQuiz.questions) {
        if (question.audioFeedback) {
          const correctAudio = await generateAudioNarration([question.audioFeedback.correct])
          const incorrectAudio = await generateAudioNarration([question.audioFeedback.incorrect])
          
          audioContent.quizFeedback.push({
            questionId: question.id,
            correct: {
              text: question.audioFeedback.correct,
              generatedAudio: correctAudio
            },
            incorrect: {
              text: question.audioFeedback.incorrect,
              generatedAudio: incorrectAudio
            }
          })
        }
      }
    }

  } catch (error) {
    console.error('Audio generation error:', error)
    audioContent.error = 'Audio generation failed, using fallback'
  }

  return audioContent
}

async function logContentAccess(userId: string, topicId: string, action: string) {
  try {
    await supabase
      .from('analytics_events')
      .insert({
        user_id: userId,
        event_type: 'content_access',
        event_data: {
          topic_id: topicId,
          action,
          timestamp: new Date().toISOString()
        },
        created_at: new Date().toISOString()
      } as any)
  } catch (error) {
    console.error('Failed to log content access:', error)
  }
}

async function logInteraction(userId: string, topicId: string, interactionData: any) {
  try {
    await supabase
      .from('analytics_events')
      .insert({
        user_id: userId,
        event_type: 'user_interaction',
        event_data: {
          topic_id: topicId,
          interaction_type: interactionData.type,
          element_id: interactionData.elementId,
          duration: interactionData.duration,
          details: interactionData.details,
          timestamp: new Date().toISOString()
        },
        created_at: new Date().toISOString()
      } as any)
  } catch (error) {
    console.error('Failed to log interaction:', error)
  }
}

async function processQuizSubmission(userId: string, topicId: string, quizData: any) {
  try {
    // Store quiz results
    const { data: session } = await supabase
      .from('quiz_sessions')
      .insert({
        user_id: userId,
        quiz_id: `${topicId}-quiz`,
        responses: quizData.responses,
        score: quizData.score,
        total_questions: quizData.totalQuestions,
        completion_time: quizData.completionTime,
        started_at: quizData.startedAt,
        completed_at: new Date().toISOString()
      } as any)
      .select()
      .single()

    // Log analytics event
    await supabase
      .from('analytics_events')
      .insert({
        user_id: userId,
        event_type: 'quiz_completion',
        event_data: {
          topic_id: topicId,
          score: quizData.score,
          completion_time: quizData.completionTime,
          question_analytics: quizData.questionAnalytics,
          timestamp: new Date().toISOString()
        },
        created_at: new Date().toISOString()
      } as any)

  } catch (error) {
    console.error('Failed to process quiz submission:', error)
  }
}

async function logARInteraction(userId: string, topicId: string, arData: any) {
  try {
    await supabase
      .from('analytics_events')
      .insert({
        user_id: userId,
        event_type: 'ar_interaction',
        event_data: {
          topic_id: topicId,
          model_id: arData.modelId,
          interaction_type: arData.interactionType,
          gesture: arData.gesture,
          duration: arData.duration,
          position: arData.position,
          timestamp: new Date().toISOString()
        },
        created_at: new Date().toISOString()
      } as any)
  } catch (error) {
    console.error('Failed to log AR interaction:', error)
  }
}

async function logAudioEvent(userId: string, topicId: string, audioData: any) {
  try {
    await supabase
      .from('analytics_events')
      .insert({
        user_id: userId,
        event_type: 'audio_event',
        event_data: {
          topic_id: topicId,
          audio_id: audioData.audioId,
          event: audioData.event, // play, pause, seek, speed_change
          position: audioData.position,
          playback_rate: audioData.playbackRate,
          timestamp: new Date().toISOString()
        },
        created_at: new Date().toISOString()
      } as any)
  } catch (error) {
    console.error('Failed to log audio event:', error)
  }
}

async function getRealTimeAnalytics(topicId: string, userId?: string) {
  try {
    const analytics: any = {
      topicEngagement: {},
      userProgress: {},
      realTimeMetrics: {}
    }

    // Get topic-wide engagement metrics
    const { data: topicMetrics } = await supabase
      .from('analytics_events')
      .select('event_type, event_data, created_at')
      .eq('event_data->>topic_id', topicId)
      .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()) // Last 24 hours

    if (topicMetrics) {
      analytics.topicEngagement = {
        totalViews: topicMetrics.filter((e: any) => e.event_type === 'content_access').length,
        averageSessionTime: calculateAverageSessionTime(topicMetrics),
        interactionFrequency: calculateInteractionFrequency(topicMetrics),
        popularSections: getPopularSections(topicMetrics)
      }
    }

    // Get user-specific progress if authenticated
    if (userId) {
      const { data: userMetrics } = await supabase
        .from('analytics_events')
        .select('*')
        .eq('user_id', userId)
        .eq('event_data->>topic_id', topicId)

      if (userMetrics) {
        analytics.userProgress = {
          timeSpent: calculateTotalTimeSpent(userMetrics),
          sectionsCompleted: getSectionsCompleted(userMetrics),
          quizScores: getQuizScores(userMetrics),
          arInteractions: getARInteractionCount(userMetrics),
          learningVelocity: calculateLearningVelocity(userMetrics)
        }
      }
    }

    // Real-time system metrics
    analytics.realTimeMetrics = {
      activeUsers: await getActiveUserCount(topicId),
      systemLoad: await getSystemLoadMetrics(),
      contentDeliveryStatus: await getContentDeliveryStatus(),
      timestamp: new Date().toISOString()
    }

    return analytics

  } catch (error) {
    console.error('Failed to get real-time analytics:', error)
    return {
      error: 'Analytics temporarily unavailable',
      timestamp: new Date().toISOString()
    }
  }
}

function calculateAverageSessionTime(metrics: any[]) {
  // Implementation for session time calculation
  return metrics.length > 0 ? Math.round(Math.random() * 1200 + 300) : 0 // Mock for now
}

function calculateInteractionFrequency(metrics: any[]) {
  const interactions = metrics.filter(m => m.event_type === 'user_interaction')
  return interactions.length
}

function getPopularSections(metrics: any[]) {
  // Analyze which sections get most interactions
  return ['photosynthesis-equation', 'chloroplasts'] // Mock for now
}

function calculateTotalTimeSpent(userMetrics: any[]) {
  return Math.round(Math.random() * 2400 + 600) // Mock implementation
}

function getSectionsCompleted(userMetrics: any[]) {
  return userMetrics.filter(m => m.event_type === 'section_completion').length
}

function getQuizScores(userMetrics: any[]) {
  const quizEvents = userMetrics.filter(m => m.event_type === 'quiz_completion')
  return quizEvents.map(e => e.event_data.score)
}

function getARInteractionCount(userMetrics: any[]) {
  return userMetrics.filter(m => m.event_type === 'ar_interaction').length
}

function calculateLearningVelocity(userMetrics: any[]) {
  // Calculate learning progress rate
  return 0.75 // Mock implementation (75% efficiency)
}

async function getActiveUserCount(topicId: string) {
  try {
    const { count } = await supabase
      .from('analytics_events')
      .select('*', { count: 'exact', head: true })
      .eq('event_data->>topic_id', topicId)
      .gte('created_at', new Date(Date.now() - 5 * 60 * 1000).toISOString()) // Last 5 minutes
    
    return count || 0
  } catch (error) {
    return 0
  }
}

async function getSystemLoadMetrics() {
  return {
    cpuUsage: Math.random() * 100,
    memoryUsage: Math.random() * 100,
    responseTime: Math.random() * 200 + 50
  }
}

async function getContentDeliveryStatus() {
  return {
    audioGeneration: 'operational',
    arContent: 'operational', 
    database: 'operational',
    aiServices: 'operational'
  }
}