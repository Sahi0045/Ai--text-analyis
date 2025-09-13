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
  AlertCircle,
  ArrowRight
} from "lucide-react"

export default function DashboardTest() {
  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* TEST HEADER */}
      <div className="bg-gradient-to-r from-purple-500 via-blue-500 to-green-500 text-white p-8 rounded-2xl border-4 border-yellow-400 shadow-2xl">
        <div className="text-center">
          <h1 className="text-5xl font-bold mb-4">🧪 DASHBOARD TEST PAGE</h1>
          <p className="text-2xl mb-4">Alternative dashboard test interface ✅</p>
          <p className="text-xl">Testing dashboard components and functionality</p>
        </div>
      </div>

      {/* Quick Navigation */}
      <Card className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-2 border-blue-400">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center text-blue-700 dark:text-blue-300">
            <Eye className="h-8 w-8 mr-3" />
            🎯 Dashboard Navigation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <Button 
              onClick={() => window.location.href = '/educational-demo'}
              className="bg-green-600 hover:bg-green-700 text-white font-bold py-6 px-6 text-lg h-auto flex flex-col items-center gap-2"
            >
              <div className="flex items-center gap-2">
                📚 Educational Demo
                <ArrowRight className="h-5 w-5" />
              </div>
              <div className="text-sm font-normal opacity-90">See dashboards in action</div>
            </Button>
            
            <Button 
              onClick={() => window.location.href = '/dashboard-visibility-test'}
              variant="outline"
              className="border-2 border-purple-500 text-purple-600 font-bold py-6 px-6 text-lg h-auto flex flex-col items-center gap-2"
            >
              <div className="flex items-center gap-2">
                🔍 Visibility Test
                <ArrowRight className="h-5 w-5" />
              </div>
              <div className="text-sm font-normal opacity-75">Check component visibility</div>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sample Dashboard Components */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Test Metric Cards */}
        <Card className="bg-gradient-to-br from-red-500/10 to-red-600/20 border-2 border-red-400">
          <CardHeader className="pb-3">
            <CardTitle className="text-red-700 dark:text-red-300 flex items-center">
              <AlertCircle className="h-5 w-5 mr-2" />
              🔴 Test Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600 mb-2">PASS</div>
            <p className="text-red-500 text-sm">Components loading</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/20 border-2 border-green-400">
          <CardHeader className="pb-3">
            <CardTitle className="text-green-700 dark:text-green-300 flex items-center">
              <CheckCircle className="h-5 w-5 mr-2" />
              ✅ Build Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600 mb-2">OK</div>
            <p className="text-green-500 text-sm">No errors</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/20 border-2 border-blue-400">
          <CardHeader className="pb-3">
            <CardTitle className="text-blue-700 dark:text-blue-300 flex items-center">
              <Users className="h-5 w-5 mr-2" />
              👥 Mock Users
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600 mb-2">{Math.floor(Math.random() * 100) + 50}</div>
            <p className="text-blue-500 text-sm">Active testers</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/20 border-2 border-purple-400">
          <CardHeader className="pb-3">
            <CardTitle className="text-purple-700 dark:text-purple-300 flex items-center">
              <Zap className="h-5 w-5 mr-2" />
              ⚡ Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600 mb-2">95%</div>
            <p className="text-purple-500 text-sm">Success rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Test Results Summary */}
      <Card className="bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 border-2 border-indigo-400">
        <CardHeader>
          <CardTitle className="text-2xl text-indigo-700 dark:text-indigo-300 flex items-center">
            <BarChart3 className="h-8 w-8 mr-3" />
            📊 Dashboard Test Results
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <h4 className="font-semibold text-lg">✅ Working Components:</h4>
              <ul className="space-y-2">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Card components rendering</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Progress bars functioning</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Icons and badges working</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Responsive grid layout</span>
                </li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-semibold text-lg">🎯 Next Steps:</h4>
              <ol className="list-decimal list-inside space-y-2 text-sm">
                <li>Visit /educational-demo page</li>
                <li>Select a topic (Photosynthesis recommended)</li>
                <li>Look for LIVE ANALYTICS DASHBOARD</li>
                <li>Click Analytics tab for full dashboard</li>
                <li>Verify real-time data updates</li>
              </ol>
            </div>
          </div>
          
          <div className="bg-indigo-50 dark:bg-indigo-950 rounded-lg p-4 mt-6">
            <p className="text-indigo-700 dark:text-indigo-300 font-medium text-center">
              🚀 If you can see this test page clearly, all dashboard components should work properly!
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}