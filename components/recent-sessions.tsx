"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { BookOpen, Clock, Award, TrendingUp, Play } from "lucide-react"
import { cn } from "@/lib/utils"

interface RecentSession {
  id: string
  topicId: string
  title: string
  subject: string
  chapter: string
  progressPercentage: number
  lastAccessed: string
  timeSpent: number
  sectionsCompleted: number
  totalSections: number
  difficulty: string
  icon: {
    color: string
    bgColor: string
  }
  status: "in-progress" | "nearly-complete" | "completed" | "just-started"
  nextSection?: string
  achievements: string[]
  recentActivity: Array<{
    action: string
    timestamp: string
    [key: string]: any
  }>
}

interface RecentSessionsProps {
  className?: string
  maxSessions?: number
  showStats?: boolean
}

export default function RecentSessions({ 
  className, 
  maxSessions = 2,
  showStats = false 
}: RecentSessionsProps) {
  const [sessions, setSessions] = useState<RecentSession[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRecentSessions()
  }, [])

  const loadRecentSessions = async () => {
    try {
      // Try API first, then fallback to direct JSON file
      try {
        const response = await fetch('/api/recent-sessions')
        const data = await response.json()
        
        if (data.success) {
          // Sort by last accessed and limit results
          const sortedSessions = data.data
            .sort((a: RecentSession, b: RecentSession) => 
              new Date(b.lastAccessed).getTime() - new Date(a.lastAccessed).getTime()
            )
            .slice(0, maxSessions)
          
          setSessions(sortedSessions)
          return
        }
      } catch (apiError) {
        console.warn('API failed, trying direct file access:', apiError)
      }

      // Fallback to direct JSON file access
      const response = await fetch('/recent-sessions.json')
      const data = await response.json()
      
      // Sort by last accessed and limit results
      const sortedSessions = data.recentSessions
        .sort((a: RecentSession, b: RecentSession) => 
          new Date(b.lastAccessed).getTime() - new Date(a.lastAccessed).getTime()
        )
        .slice(0, maxSessions)
      
      setSessions(sortedSessions)
    } catch (error) {
      console.error('Failed to load recent sessions:', error)
      // Fallback to hardcoded data
      setSessions([
        {
          id: "session-001",
          topicId: "topic-001",
          title: "Photosynthesis",
          subject: "Biology",
          chapter: "Chapter 3",
          progressPercentage: 85,
          lastAccessed: "2025-01-13T10:30:00Z",
          timeSpent: 38,
          sectionsCompleted: 3,
          totalSections: 4,
          difficulty: "intermediate",
          icon: { color: "chart-3", bgColor: "chart-3/10" },
          status: "in-progress",
          nextSection: "Chloroplasts: Nature's Solar Panels",
          achievements: ["Completed Introduction", "Mastered Chemical Equation"],
          recentActivity: []
        },
        {
          id: "session-002",
          topicId: "topic-002",
          title: "Solar System",
          subject: "Physics",
          chapter: "Chapter 1",
          progressPercentage: 92,
          lastAccessed: "2025-01-12T15:45:00Z",
          timeSpent: 52,
          sectionsCompleted: 4,
          totalSections: 5,
          difficulty: "beginner",
          icon: { color: "chart-4", bgColor: "chart-4/10" },
          status: "nearly-complete",
          nextSection: "Planetary Motion and Orbits",
          achievements: ["Completed Solar System Overview", "Explored Planet Characteristics"],
          recentActivity: []
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "nearly-complete":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "in-progress":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "just-started":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return "text-green-600"
      case "intermediate":
        return "text-yellow-600"
      case "advanced":
        return "text-red-600"
      default:
        return "text-gray-600"
    }
  }

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date()
    const time = new Date(timestamp)
    const diffInHours = Math.floor((now.getTime() - time.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return "Just now"
    if (diffInHours < 24) return `${diffInHours}h ago`
    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays < 7) return `${diffInDays}d ago`
    return time.toLocaleDateString()
  }

  const handleContinueSession = (session: RecentSession) => {
    // Navigate to the topic with the current section
    window.location.href = `/educational-demo?topic=${session.topicId}`
  }

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">Recent Sessions</CardTitle>
          <CardDescription>Continue where you left off</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: maxSessions }).map((_, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg border bg-muted/30 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-muted rounded"></div>
                  <div className="space-y-1">
                    <div className="h-4 w-24 bg-muted rounded"></div>
                    <div className="h-3 w-32 bg-muted rounded"></div>
                  </div>
                </div>
                <div className="h-6 w-20 bg-muted rounded"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg">Recent Sessions</CardTitle>
        <CardDescription>Continue where you left off</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {sessions.map((session) => (
            <div 
              key={session.id}
              className="flex items-center justify-between p-3 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer group"
              onClick={() => handleContinueSession(session)}
            >
              <div className="flex items-center gap-3 flex-1">
                <div className={cn("p-2 rounded", session.icon.bgColor)}>
                  <BookOpen className={cn("h-4 w-4", `text-${session.icon.color}`)} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-sm truncate">{session.title}</p>
                    <Badge 
                      variant="outline" 
                      className={cn("text-xs", getStatusColor(session.status))}
                    >
                      {session.status.replace('-', ' ')}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {session.subject} {session.chapter}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={cn("text-xs", getDifficultyColor(session.difficulty))}>
                      {session.difficulty}
                    </span>
                    <span className="text-xs text-muted-foreground">•</span>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {session.timeSpent}m
                    </div>
                    <span className="text-xs text-muted-foreground">•</span>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Award className="h-3 w-3" />
                      {session.achievements.length} achievements
                    </div>
                  </div>
                  {session.nextSection && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Next: {session.nextSection}
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-sm font-medium">{session.progressPercentage}%</div>
                  <div className="text-xs text-muted-foreground">
                    {session.sectionsCompleted}/{session.totalSections} sections
                  </div>
                  <Progress 
                    value={session.progressPercentage} 
                    className="w-16 h-2 mt-1"
                  />
                </div>
                <Button 
                  size="sm" 
                  variant="outline"
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Play className="h-3 w-3 mr-1" />
                  Continue
                </Button>
              </div>
            </div>
          ))}
          
          {sessions.length === 0 && (
            <div className="text-center py-8">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No recent sessions</p>
              <p className="text-sm text-muted-foreground mt-1">
                Start learning to see your progress here
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
