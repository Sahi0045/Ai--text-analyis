import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { Database } from '@/types/supabase'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Create the main client with proper typing
export const supabase: SupabaseClient<Database> = createClient<Database>(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
    },
  }
)

// For server-side operations that require elevated permissions
export const supabaseAdmin: SupabaseClient<Database> = createClient<Database>(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
)

// Type helpers for better type inference
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T]
export type InsertDto<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type UpdateDto<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']

// Create typed clients for specific operations
export const createTypedSupabaseClient = () => {
  return createClient<Database>(supabaseUrl, supabaseAnonKey)
}

// Helper to create proper update objects with type safety
export const createUpdateObject = <T extends keyof Database['public']['Tables']>(
  table: T,
  updates: Partial<Database['public']['Tables'][T]['Update']>
): Database['public']['Tables'][T]['Update'] => {
  return updates as Database['public']['Tables'][T]['Update']
}

// Client-side auth helpers
export const getUser = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export const signIn = async (email: string, password: string) => {
  return await supabase.auth.signInWithPassword({
    email,
    password,
  })
}

export const signUp = async (email: string, password: string, userData?: Record<string, unknown>) => {
  return await supabase.auth.signUp({
    email,
    password,
    options: {
      data: userData,
    },
  })
}

export const signOut = async () => {
  return await supabase.auth.signOut()
}

// File upload helper
export const uploadFile = async (
  bucket: string,
  path: string,
  file: File | Buffer,
  options?: Record<string, unknown>
) => {
  return await supabase.storage.from(bucket).upload(path, file, options)
}

// Get public URL for uploaded files
export const getPublicUrl = (bucket: string, path: string) => {
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}