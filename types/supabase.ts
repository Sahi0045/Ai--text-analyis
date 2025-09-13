export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: 'student' | 'teacher' | 'admin'
          grade_level: string | null
          school: string | null
          preferences: Json | null
          created_at: string
          updated_at: string
          last_login: string | null
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'student' | 'teacher' | 'admin'
          grade_level?: string | null
          school?: string | null
          preferences?: Json | null
          created_at?: string
          updated_at?: string
          last_login?: string | null
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'student' | 'teacher' | 'admin'
          grade_level?: string | null
          school?: string | null
          preferences?: Json | null
          created_at?: string
          updated_at?: string
          last_login?: string | null
        }
      }
      textbooks: {
        Row: {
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
        Insert: {
          id?: string
          title: string
          subject: string
          grade_level: string
          isbn?: string | null
          cover_image_url?: string | null
          description?: string | null
          publisher?: string | null
          author?: string | null
          total_pages?: number | null
          created_by: string
          created_at?: string
          updated_at?: string
          is_active?: boolean
        }
        Update: {
          id?: string
          title?: string
          subject?: string
          grade_level?: string
          isbn?: string | null
          cover_image_url?: string | null
          description?: string | null
          publisher?: string | null
          author?: string | null
          total_pages?: number | null
          created_by?: string
          created_at?: string
          updated_at?: string
          is_active?: boolean
        }
      }
      scans: {
        Row: {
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
        Insert: {
          id?: string
          user_id: string
          textbook_id?: string | null
          original_image_url: string
          processed_image_url?: string | null
          extracted_text?: string | null
          page_number?: number | null
          scan_quality?: number | null
          processing_status?: 'pending' | 'processing' | 'completed' | 'failed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          textbook_id?: string | null
          original_image_url?: string
          processed_image_url?: string | null
          extracted_text?: string | null
          page_number?: number | null
          scan_quality?: number | null
          processing_status?: 'pending' | 'processing' | 'completed' | 'failed'
          created_at?: string
          updated_at?: string
        }
      }
      ar_content: {
        Row: {
          id: string
          scan_id: string
          title: string
          description: string | null
          story_narrative: Json
          key_terms: Json
          ar_model_url: string | null
          ar_model_type: '3d' | 'animation' | 'interactive'
          audio_narration_url: string | null
          audio_duration: number | null
          thumbnail_url: string | null
          metadata: Json | null
          created_at: string
          updated_at: string
          is_published: boolean
        }
        Insert: {
          id?: string
          scan_id: string
          title: string
          description?: string | null
          story_narrative: Json
          key_terms: Json
          ar_model_url?: string | null
          ar_model_type?: '3d' | 'animation' | 'interactive'
          audio_narration_url?: string | null
          audio_duration?: number | null
          thumbnail_url?: string | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
          is_published?: boolean
        }
        Update: {
          id?: string
          scan_id?: string
          title?: string
          description?: string | null
          story_narrative?: Json
          key_terms?: Json
          ar_model_url?: string | null
          ar_model_type?: '3d' | 'animation' | 'interactive'
          audio_narration_url?: string | null
          audio_duration?: number | null
          thumbnail_url?: string | null
          metadata?: Json | null
          created_at?: string
          updated_at?: string
          is_published?: boolean
        }
      }
      quizzes: {
        Row: {
          id: string
          ar_content_id: string
          title: string
          description: string | null
          questions: Json
          total_questions: number
          passing_score: number
          time_limit: number | null
          created_at: string
          updated_at: string
          is_active: boolean
        }
        Insert: {
          id?: string
          ar_content_id: string
          title: string
          description?: string | null
          questions: Json
          total_questions: number
          passing_score?: number
          time_limit?: number | null
          created_at?: string
          updated_at?: string
          is_active?: boolean
        }
        Update: {
          id?: string
          ar_content_id?: string
          title?: string
          description?: string | null
          questions?: Json
          total_questions?: number
          passing_score?: number
          time_limit?: number | null
          created_at?: string
          updated_at?: string
          is_active?: boolean
        }
      }
      quiz_sessions: {
        Row: {
          id: string
          user_id: string
          quiz_id: string
          answers: Json
          score: number
          total_questions: number
          correct_answers: number
          time_taken: number
          completed_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          quiz_id: string
          answers: Json
          score: number
          total_questions: number
          correct_answers: number
          time_taken: number
          completed_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          quiz_id?: string
          answers?: Json
          score?: number
          total_questions?: number
          correct_answers?: number
          time_taken?: number
          completed_at?: string | null
          created_at?: string
        }
      }
      user_progress: {
        Row: {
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
        Insert: {
          id?: string
          user_id: string
          textbook_id: string
          ar_content_id: string
          progress_percentage?: number
          time_spent?: number
          interactions_count?: number
          last_accessed?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          textbook_id?: string
          ar_content_id?: string
          progress_percentage?: number
          time_spent?: number
          interactions_count?: number
          last_accessed?: string
          created_at?: string
          updated_at?: string
        }
      }
      analytics_events: {
        Row: {
          id: string
          user_id: string | null
          event_type: string
          event_data: Json
          session_id: string | null
          ip_address: string | null
          user_agent: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          event_type: string
          event_data: Json
          session_id?: string | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          event_type?: string
          event_data?: Json
          session_id?: string | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}