"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  BookOpen, 
  Clock, 
  Award, 
  TrendingUp, 
  Target,
  Brain,
  Zap,
  Users,
  BarChart3,
  Calendar,
  Star,
  Play
} from "lucide-react"
import { cn } from "@/lib/utils"
import RecentSessions from "./recent-sessions"

interface UserStats {
  totalSessions: number
  totalTimeSpent: number
  averageProgress: number
  topicsCompleted: number
  topicsInProgress: number
  topicsJustStarted: number
  currentStreak: number
  longestStreak: number
  favoriteSubject: string
  mostActiveTime: string
  learningStyle: string
}

interface Recommendation {
  type: "continue" | "review" | "new"
  topicId: string
  title: string
  reason: string
  priority: "high" | "medium" | "low"
}

interface LearningDashboardProps {
  className?: string
}

export default function LearningDashboard({ className }: LearningDashboardProps) {
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const response = await fetch('/api/recent-sessions')
      const data = await response.json()
      
      if (data.success) {
        setUserStats(data.userStats)
        setRecommendations(data.recommendations)
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
      // Fallback data
      setUserStats({
        totalSessions: 5,
        totalTimeSpent: 187,
        averageProgress: 66.8,
        topicsCompleted: 1,
        topicsInProgress: 3,
        topicsJustStarted: 1,
        currentStreak: 3,
        longestStreak: 7,
        favoriteSubject: "Biology",
        mostActiveTime: "afternoon",
        learningStyle: "visual-kinesthetic"
      })
      setRecommendations([
        {
          type: "continue",
          topicId: "topic-001",
          title: "Continue Photosynthesis",
          reason: "You're 85% complete! Just one more section to finish this topic.",
          priority: "high"
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "low":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "continue":
        return <Play className="h-4 w-4" />
      case "review":
        return <Brain className="h-4 w-4" />
      case "new":
        return <Star className="h-4 w-4" />
      default:
        return <BookOpen className="h-4 w-4" />
    }
  }

  if (loading) {
    return (
      <div className={cn("space-y-6", className)}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded mb-2"></div>
                <div className="h-8 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <BookOpen className="h-4 w-4 text-muted-foreground" />
              <div className="ml-2">
                <p className="text-sm font-medium leading-none">Total Sessions</p>
                <p className="text-2xl font-bold">{userStats?.totalSessions || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div className="ml-2">
                <p className="text-sm font-medium leading-none">Time Spent</p>
                <p className="text-2xl font-bold">{Math.round((userStats?.totalTimeSpent || 0) / 60)}h</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Award className="h-4 w-4 text-muted-foreground" />
              <div className="ml-2">
                <p className="text-sm font-medium leading-none">Topics Completed</p>
                <p className="text-2xl font-bold">{userStats?.topicsCompleted || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              <div className="ml-2">
                <p className="text-sm font-medium leading-none">Current Streak</p>
                <p className="text-2xl font-bold">{userStats?.currentStreak || 0} days</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Sessions */}
        <div className="lg:col-span-2">
          <RecentSessions maxSessions={3} />
        </div>

        {/* Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Target className="h-5 w-5 mr-2" />
              Recommendations
            </CardTitle>
            <CardDescription>Personalized learning suggestions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recommendations.map((rec, index) => (
                <div key={index} className="p-3 rounded-lg border bg-muted/30">
                  <div className="flex items-start gap-3">
                    <div className="p-1 rounded bg-primary/10">
                      {getTypeIcon(rec.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-sm">{rec.title}</p>
                        <Badge 
                          variant="outline" 
                          className={cn("text-xs", getPriorityColor(rec.priority))}
                        >
                          {rec.priority}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{rec.reason}</p>
                    </div>
                  </div>
                </div>
              ))}
              
              {recommendations.length === 0 && (
                <div className="text-center py-4">
                  <Target className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No recommendations yet</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Learning Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            Learning Insights
          </CardTitle>
          <CardDescription>Your learning patterns and preferences</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Average Progress</span>
                <span className="text-sm text-muted-foreground">
                  {Math.round(userStats?.averageProgress || 0)}%
                </span>
              </div>
              <Progress value={userStats?.averageProgress || 0} className="h-2" />
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Favorite Subject</span>
                <Badge variant="outline">{userStats?.favoriteSubject || "N/A"}</Badge>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Most Active Time</span>
                <span className="text-sm text-muted-foreground capitalize">
                  {userStats?.mostActiveTime || "N/A"}
                </span>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Learning Style</span>
                <Badge variant="secondary" className="capitalize">
                  {userStats?.learningStyle?.replace('-', ' ') || "N/A"}
                </Badge>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Longest Streak</span>
                <span className="text-sm text-muted-foreground">
                  {userStats?.longestStreak || 0} days
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Topics in Progress</span>
                <span className="text-sm text-muted-foreground">
                  {userStats?.topicsInProgress || 0}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
