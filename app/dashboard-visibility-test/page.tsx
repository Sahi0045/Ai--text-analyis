"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  BarChart3, 
  Users, 
  Clock, 
  Award, 
  Zap,
  Eye,
  CheckCircle,
  AlertCircle
} from "lucide-react"

export default function DashboardVisibilityTest() {
  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* SUPER PROMINENT TEST HEADER */}
      <div className="bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 text-white p-8 rounded-2xl border-4 border-blue-500 shadow-2xl">
        <div className="text-center">
          <h1 className="text-5xl font-bold mb-4">🎯 DASHBOARD VISIBILITY TEST</h1>
          <p className="text-2xl mb-4">Can you see this colorful banner? ✅</p>
          <p className="text-xl">If YES, then all dashboard components below should be visible!</p>
        </div>
      </div>

      {/* TEST CHECKLIST */}
      <Card className="border-4 border-green-500 bg-green-50 dark:bg-green-950">
        <CardHeader>
          <CardTitle className="text-2xl text-green-700 dark:text-green-300 flex items-center">
            <CheckCircle className="h-8 w-8 mr-3" />
            Dashboard Visibility Checklist
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                <CheckCircle className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-semibold">Colorful Header Banner</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                <Eye className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-semibold">Analytics Cards Below</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                <BarChart3 className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-semibold">Progress Bars</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                <Zap className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-semibold">Real-time Metrics</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* SAMPLE DASHBOARD COMPONENTS */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Active Users Card */}
        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/20 border-4 border-blue-400 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-blue-700 dark:text-blue-300 flex items-center text-lg">
              <Users className="h-6 w-6 mr-2" />
              👥 Active Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-blue-600 mb-2">
              {Math.floor(Math.random() * 50) + 25}
            </div>
            <p className="text-blue-500 text-sm font-medium">Currently learning</p>
            <div className="mt-2 bg-blue-200 h-2 rounded-full">
              <div className="bg-blue-600 h-2 rounded-full" style={{ width: '70%' }}></div>
            </div>
          </CardContent>
        </Card>

        {/* Session Time Card */}
        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/20 border-4 border-green-400 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-green-700 dark:text-green-300 flex items-center text-lg">
              <Clock className="h-6 w-6 mr-2" />
              ⏱️ Session Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-green-600 mb-2">
              {Math.floor(Math.random() * 20) + 10}m
            </div>
            <p className="text-green-500 text-sm font-medium">Average duration</p>
            <div className="mt-2 bg-green-200 h-2 rounded-full">
              <div className="bg-green-600 h-2 rounded-full" style={{ width: '85%' }}></div>
            </div>
          </CardContent>
        </Card>

        {/* Interactions Card */}
        <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/20 border-4 border-purple-400 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-purple-700 dark:text-purple-300 flex items-center text-lg">
              <Zap className="h-6 w-6 mr-2" />
              🎯 Interactions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-purple-600 mb-2">
              {Math.floor(Math.random() * 300) + 100}
            </div>
            <p className="text-purple-500 text-sm font-medium">User engagements</p>
            <div className="mt-2 bg-purple-200 h-2 rounded-full">
              <div className="bg-purple-600 h-2 rounded-full" style={{ width: '92%' }}></div>
            </div>
          </CardContent>
        </Card>

        {/* Progress Card */}
        <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/20 border-4 border-orange-400 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-orange-700 dark:text-orange-300 flex items-center text-lg">
              <Award className="h-6 w-6 mr-2" />
              📊 Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-orange-600 mb-2">
              60%
            </div>
            <p className="text-orange-500 text-sm font-medium">Completion rate</p>
            <div className="mt-2 bg-orange-200 h-2 rounded-full">
              <div className="bg-orange-600 h-2 rounded-full" style={{ width: '60%' }}></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ENHANCED ANALYTICS DASHBOARD PREVIEW */}
      <Card className="bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border-4 border-indigo-400 shadow-xl">
        <CardHeader>
          <CardTitle className="text-3xl text-indigo-700 dark:text-indigo-300 flex items-center">
            <BarChart3 className="h-10 w-10 mr-4" />
            🔴 LIVE ANALYTICS DASHBOARD PREVIEW
          </CardTitle>
          <p className="text-xl text-indigo-600 dark:text-indigo-400">
            This shows you exactly what the dashboard looks like in the educational content viewer
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="bg-white/20 dark:bg-black/20 rounded-lg p-4 border-2 border-green-400">
              <div className="flex justify-between items-center">
                <span className="font-bold text-green-700 dark:text-green-300 text-lg">👥 Active Users:</span>
                <span className="text-3xl font-bold text-green-600 bg-green-100 dark:bg-green-900 px-4 py-2 rounded-full">
                  42
                </span>
              </div>
            </div>
            
            <div className="bg-white/20 dark:bg-black/20 rounded-lg p-4 border-2 border-orange-400">
              <div className="flex justify-between items-center">
                <span className="font-bold text-orange-700 dark:text-orange-300 text-lg">⏱️ Avg Session:</span>
                <span className="text-3xl font-bold text-orange-600 bg-orange-100 dark:bg-orange-900 px-4 py-2 rounded-full">
                  12m
                </span>
              </div>
            </div>
            
            <div className="bg-white/20 dark:bg-black/20 rounded-lg p-4 border-2 border-purple-400">
              <div className="flex justify-between items-center">
                <span className="font-bold text-purple-700 dark:text-purple-300 text-lg">🎯 Interactions:</span>
                <span className="text-3xl font-bold text-purple-600 bg-purple-100 dark:bg-purple-900 px-4 py-2 rounded-full">
                  156
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white/20 dark:bg-black/20 rounded-lg p-4 border-2 border-blue-400">
            <div className="flex justify-between items-center mb-3">
              <span className="font-bold text-blue-700 dark:text-blue-300 text-xl">📊 Your Progress:</span>
              <span className="font-bold text-blue-600 text-xl">3/5</span>
            </div>
            <Progress value={60} className="h-4 bg-blue-200 dark:bg-blue-800" />
            <div className="text-lg text-blue-600 dark:text-blue-400 mt-2 font-bold">
              60% Complete
            </div>
          </div>
        </CardContent>
      </Card>

      {/* NAVIGATION HELP */}
      <Card className="border-4 border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
        <CardHeader>
          <CardTitle className="text-2xl text-yellow-700 dark:text-yellow-300 flex items-center">
            <AlertCircle className="h-8 w-8 mr-3" />
            📍 How to See the Real Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-lg space-y-3">
            <p className="font-semibold">✅ If you can see all the colorful cards above, then:</p>
            <ol className="list-decimal list-inside space-y-2 ml-4">
              <li className="font-medium">Go to <code className="bg-yellow-200 dark:bg-yellow-800 px-2 py-1 rounded">/educational-demo</code> in your browser</li>
              <li className="font-medium">Select either "Photosynthesis" or "AR Textbook Project"</li>
              <li className="font-medium">Look for the blue "LIVE ANALYTICS DASHBOARD" on the right side</li>
              <li className="font-medium">Click on the "Analytics" tab to see the full detailed dashboard</li>
            </ol>
          </div>
          
          <div className="flex gap-4 mt-6">
            <Button 
              onClick={() => window.location.href = '/educational-demo'}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 text-lg"
            >
              🚀 Go to Educational Demo
            </Button>
            <Button 
              onClick={() => window.location.href = '/dashboard-test'}
              variant="outline"
              className="border-2 border-blue-500 text-blue-600 font-bold py-3 px-6 text-lg"
            >
              🔧 Alternative Test Page
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}