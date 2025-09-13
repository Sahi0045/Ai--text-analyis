"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BookOpen, BarChart3, Target, Users } from "lucide-react"
import RecentSessions from "@/components/recent-sessions"
import LearningDashboard from "@/components/learning-dashboard"

export default function DashboardDemo() {
  const [activeTab, setActiveTab] = useState("recent")

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Learning Dashboard Demo</h1>
          <p className="text-muted-foreground">
            Explore the recent sessions and learning analytics components
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="recent">
              <BookOpen className="h-4 w-4 mr-2" />
              Recent Sessions
            </TabsTrigger>
            <TabsTrigger value="dashboard">
              <BarChart3 className="h-4 w-4 mr-2" />
              Full Dashboard
            </TabsTrigger>
            <TabsTrigger value="stats">
              <Target className="h-4 w-4 mr-2" />
              Statistics
            </TabsTrigger>
            <TabsTrigger value="data">
              <Users className="h-4 w-4 mr-2" />
              Data Structure
            </TabsTrigger>
          </TabsList>

          <TabsContent value="recent" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Sessions Component</CardTitle>
                <CardDescription>
                  A standalone component showing recent learning sessions with progress tracking
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RecentSessions maxSessions={3} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Sessions (Limited)</CardTitle>
                <CardDescription>
                  Showing only 2 sessions as it would appear on the home page
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RecentSessions maxSessions={2} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="dashboard" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Complete Learning Dashboard</CardTitle>
                <CardDescription>
                  Full dashboard with statistics, recent sessions, and recommendations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <LearningDashboard />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stats" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Sample User Statistics</CardTitle>
                  <CardDescription>
                    Example data structure for user learning statistics
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Total Sessions:</span>
                      <span className="font-medium">5</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Time Spent:</span>
                      <span className="font-medium">187 minutes</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Average Progress:</span>
                      <span className="font-medium">66.8%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Topics Completed:</span>
                      <span className="font-medium">1</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Current Streak:</span>
                      <span className="font-medium">3 days</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Favorite Subject:</span>
                      <span className="font-medium">Biology</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Learning Insights</CardTitle>
                  <CardDescription>
                    Personalized learning patterns and preferences
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium mb-2">Learning Style</p>
                      <p className="text-sm text-muted-foreground">Visual-Kinesthetic</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-2">Most Active Time</p>
                      <p className="text-sm text-muted-foreground">Afternoon</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-2">Topics in Progress</p>
                      <p className="text-sm text-muted-foreground">3 topics</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-2">Longest Streak</p>
                      <p className="text-sm text-muted-foreground">7 days</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="data" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Data Structure</CardTitle>
                <CardDescription>
                  The JSON data structure used for recent sessions and user progress
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Recent Sessions Data</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Located in: <code className="bg-muted px-2 py-1 rounded">/data/recent-sessions.json</code>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Contains session data, user statistics, and personalized recommendations.
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">API Endpoint</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      <code className="bg-muted px-2 py-1 rounded">/api/recent-sessions</code>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Serves the data and handles progress updates and interaction tracking.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Components</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• <code>RecentSessions</code> - Displays recent learning sessions</li>
                      <li>• <code>LearningDashboard</code> - Complete dashboard with stats and recommendations</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
