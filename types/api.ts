// API Types and Interfaces
export interface UserProfile {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: 'student' | 'teacher' | 'admin'
  grade_level: string | null
  school: string | null
  preferences: Record<string, unknown> | null
  created_at: string
  updated_at: string
  last_login: string | null
}

export interface TextbookData {
  id: string
  title: string
  subject: string
  grade_level: string
  isbn: string | null
  cover_image_url: string | null
  description: string | null
  publisher: string | null
  author: string | null
  total_pages: number | null
  created_by: string
  created_at: string
  updated_at: string
  is_active: boolean
}

export interface ScanData {
  id: string
  user_id: string
  textbook_id: string | null
  original_image_url: string
  processed_image_url: string | null
  extracted_text: string | null
  page_number: number | null
  scan_quality: number | null
  processing_status: 'pending' | 'processing' | 'completed' | 'failed'
  created_at: string
  updated_at: string
}

export interface ARContentData {
  id: string
  scan_id: string
  title: string
  description: string | null
  story_narrative: string[]
  key_terms: Array<{ term: string; definition: string }>
  ar_model_url: string | null
  ar_model_type: '3d' | 'animation' | 'interactive'
  audio_narration_url: string | null
  audio_duration: number | null
  thumbnail_url: string | null
  metadata: Record<string, unknown> | null
  created_at: string
  updated_at: string
  is_published: boolean
}

export interface QuizData {
  id: string
  ar_content_id: string
  title: string
  description: string | null
  questions: QuizQuestion[]
  total_questions: number
  passing_score: number
  time_limit: number | null
  created_at: string
  updated_at: string
  is_active: boolean
}

export interface QuizQuestion {
  id: string
  question: string
  type: 'multiple-choice' | 'ar-interaction' | 'tap-target'
  options?: string[]
  correctAnswer?: string
  explanation?: string
  arTarget?: {
    modelId: string
    position: { x: number; y: number; z: number }
  }
}

export interface QuizSessionData {
  id: string
  user_id: string
  quiz_id: string
  answers: Record<string, unknown>
  score: number
  total_questions: number
  correct_answers: number
  time_taken: number
  completed_at: string | null
  created_at: string
}

export interface UserProgressData {
  id: string
  user_id: string
  textbook_id: string
  ar_content_id: string
  progress_percentage: number
  time_spent: number
  interactions_count: number
  last_accessed: string
  created_at: string
  updated_at: string
}

export interface AnalyticsEventData {
  id: string
  user_id: string | null
  event_type: string
  event_data: Record<string, unknown>
  session_id: string | null
  ip_address: string | null
  user_agent: string | null
  created_at: string
}

// API Request/Response Types
export interface ApiResponse<T = unknown> {
  data?: T
  error?: string
  message?: string
}

export interface PaginationParams {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: PaginationParams
}

export interface AuthRequest {
  email: string
  password: string
  full_name?: string
  role?: 'student' | 'teacher' | 'admin'
}

export interface AuthResponse extends ApiResponse {
  user?: {
    id: string
    email: string
    role: string
  }
  profile?: UserProfile
  session?: {
    access_token: string
    refresh_token: string
  }
}

export interface ScanRequest {
  image: File
  textbookId?: string
  pageNumber?: number
}

export interface ScanResponse extends ApiResponse {
  scan?: ScanData
}

export interface QuizSubmissionRequest {
  answers: Record<string, unknown>
  time_taken: number
}

export interface QuizSubmissionResponse extends ApiResponse {
  score?: number
  correct_answers?: number
  total_questions?: number
  passed?: boolean
}

export interface ProgressUpdateRequest {
  textbook_id: string
  ar_content_id: string
  progress_percentage: number
  time_spent: number
  interactions_count: number
}

export interface AnalyticsEventRequest {
  eventType: string
  eventData: Record<string, unknown>
  sessionId?: string
}
