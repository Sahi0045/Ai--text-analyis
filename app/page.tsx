"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Camera, BookOpen, Sparkles, Volume2, Trophy, Moon, Sun, User, LogOut, Wifi, Download } from "lucide-react"
import { useTheme } from "next-themes"
import { useServiceWorker } from "@/hooks/use-service-worker"
import OnboardingScreen from "@/components/onboarding-screen"
import AuthModal from "@/components/auth-modal"
import CameraScanningInterface from "@/components/camera-scanning-interface"
import ContentDisplaySystem from "@/components/content-display-system"
import ARViewerComponent from "@/components/ar-viewer-component"
import InteractiveQuizSystem from "@/components/interactive-quiz-system"
import AudioNarrationControls from "@/components/audio-narration-controls"
import RecentSessions from "@/components/recent-sessions"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type AppScreen = "onboarding" | "home" | "scan" | "content" | "ar" | "quiz"

export default function HomePage() {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>("onboarding")
  const [isFirstTime, setIsFirstTime] = useState(true)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  const { theme, setTheme } = useTheme()
  const { isOffline, updateAvailable, refreshApp } = useServiceWorker()

  // Check for existing user session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("ar-textbook-user")
    const hasSeenOnboarding = localStorage.getItem("ar-textbook-onboarding")

    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }

    if (hasSeenOnboarding) {
      setIsFirstTime(false)
      if (savedUser) {
        setCurrentScreen("home")
      } else {
        setShowAuthModal(true)
      }
    }
  }, [])

  const handleScreenChange = (screen: AppScreen) => {
    setCurrentScreen(screen)
    if (screen === "home") {
      setIsFirstTime(false)
    }
  }

  const handleOnboardingComplete = () => {
    localStorage.setItem("ar-textbook-onboarding", "true")
    setIsFirstTime(false)

    if (!user) {
      setShowAuthModal(true)
    } else {
      setCurrentScreen("home")
    }
  }

  const handleAuthComplete = (userData: { name: string; email: string }) => {
    setUser(userData)
    localStorage.setItem("ar-textbook-user", JSON.stringify(userData))
    setCurrentScreen("home")
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem("ar-textbook-user")
    setShowAuthModal(true)
  }

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case "onboarding":
        return <OnboardingScreen onComplete={handleOnboardingComplete} />
      case "scan":
        return <CameraScanningInterface onScanComplete={() => handleScreenChange("content")} />
      case "content":
        return <ContentDisplaySystem onEnterAR={() => handleScreenChange("ar")} />
      case "ar":
        return <ARViewerComponent onStartQuiz={() => handleScreenChange("quiz")} />
      case "quiz":
        return <InteractiveQuizSystem onComplete={() => handleScreenChange("home")} />
      default:
        return <HomeScreen onNavigate={handleScreenChange} />
    }
  }

  const HomeScreen = ({ onNavigate }: { onNavigate: (screen: AppScreen) => void }) => (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Offline/Update Notifications */}
      {isOffline && (
        <Alert className="mb-4 border-yellow-200 bg-yellow-50 text-yellow-800">
          <Wifi className="h-4 w-4" />
          <AlertDescription>
            You're currently offline. Some features may be limited.
          </AlertDescription>
        </Alert>
      )}
      
      {updateAvailable && (
        <Alert className="mb-4 border-blue-200 bg-blue-50 text-blue-800">
          <Download className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>A new version is available!</span>
            <Button size="sm" onClick={refreshApp}>
              Update
            </Button>
          </AlertDescription>
        </Alert>
      )}
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary rounded-lg">
            <BookOpen className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-balance" style={{ fontFamily: "var(--font-manrope)" }}>
              AR Textbooks
            </h1>
            <p className="text-sm text-muted-foreground">Interactive Learning</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Welcome Message */}
      {user && (
        <Card className="mb-6 border-accent/20 bg-accent/5">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-accent mt-0.5" />
              <div>
                <h3 className="font-semibold text-balance">Welcome back, {user.name.split(" ")[0]}!</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Ready to continue your AR learning adventure? Scan a textbook to get started.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Action */}
      <Card className="mb-8">
        <CardHeader className="text-center">
          <CardTitle className="text-balance" style={{ fontFamily: "var(--font-manrope)" }}>
            Ready to Learn?
          </CardTitle>
          <CardDescription>Scan any textbook page to begin your interactive AR experience</CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <Button size="lg" className="w-full max-w-sm" onClick={() => onNavigate("scan")}>
            <Camera className="mr-2 h-5 w-5" />
            Scan Textbook
          </Button>
        </CardContent>
      </Card>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <Card className="quiz-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-secondary/10 rounded-lg">
                <Sparkles className="h-5 w-5 text-secondary" />
              </div>
              <h3 className="font-semibold">AR Models</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              See 3D models come to life in your real environment with interactive labels and animations.
            </p>
          </CardContent>
        </Card>

        <Card className="quiz-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-accent/10 rounded-lg">
                <Volume2 className="h-5 w-5 text-accent" />
              </div>
              <h3 className="font-semibold">Voice Narration</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Listen to engaging story-based explanations with synchronized text highlighting.
            </p>
          </CardContent>
        </Card>

        <Card className="quiz-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-chart-1/10 rounded-lg">
                <Trophy className="h-5 w-5 text-chart-1" />
              </div>
              <h3 className="font-semibold">Interactive Quizzes</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Test your knowledge with gamified quizzes directly in the AR environment.
            </p>
          </CardContent>
        </Card>

        <Card className="quiz-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-chart-2/10 rounded-lg">
                <BookOpen className="h-4 w-4 text-chart-2" />
              </div>
              <div>
                <p className="font-medium text-sm">Story Mode</p>
                <p className="text-xs text-muted-foreground">
                  Complex concepts transformed into engaging, easy-to-understand narratives.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Sessions */}
      <RecentSessions maxSessions={2} />

      {/* Topic Board */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Explore Topics</CardTitle>
          <CardDescription>Discover educational content with audio narration and AR features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h4 className="font-medium">Available Topics</h4>
              <p className="text-sm text-muted-foreground">
                Interactive learning modules with integrated audio and AR experiences
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                <Badge variant="outline">Biology</Badge>
                <Badge variant="outline">Technology</Badge>
                <Badge variant="outline">Physics</Badge>
                <Badge variant="outline">Chemistry</Badge>
              </div>
            </div>
            <div className="flex items-center justify-end">
              <Button 
                onClick={() => window.location.href = '/topic-board-demo'}
                className="w-full md:w-auto"
              >
                <BookOpen className="h-4 w-4 mr-2" />
                View Topic Board
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  return (
    <div className="min-h-screen bg-background">
      {renderCurrentScreen()}

      {/* Auth Modal */}
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} onAuthComplete={handleAuthComplete} />

      {/* Audio Controls - Always visible when content is playing */}
      {(currentScreen === "content" || currentScreen === "ar") && (
        <div className="fixed bottom-4 left-4 right-4 z-50">
          <AudioNarrationControls 
            onTextHighlight={(segmentIndex) => {
              // Handle text highlighting in content display
              console.log('Highlighting segment:', segmentIndex)
            }}
          />
        </div>
      )}
    </div>
  )
}
