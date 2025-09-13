-- Enable Row Level Security on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.textbooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ar_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = user_id AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user is teacher
CREATE OR REPLACE FUNCTION public.is_teacher_or_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = user_id AND role IN ('teacher', 'admin')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Policies for users table
CREATE POLICY "Users can view their own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all users" ON public.users
    FOR SELECT USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update all users" ON public.users
    FOR UPDATE USING (public.is_admin(auth.uid()));

-- Policies for textbooks table
CREATE POLICY "Anyone can view active textbooks" ON public.textbooks
    FOR SELECT USING (is_active = true);

CREATE POLICY "Teachers and admins can create textbooks" ON public.textbooks
    FOR INSERT WITH CHECK (public.is_teacher_or_admin(auth.uid()));

CREATE POLICY "Creators and admins can update textbooks" ON public.textbooks
    FOR UPDATE USING (
        created_by = auth.uid() OR public.is_admin(auth.uid())
    );

CREATE POLICY "Admins can delete textbooks" ON public.textbooks
    FOR DELETE USING (public.is_admin(auth.uid()));

-- Policies for scans table
CREATE POLICY "Users can view their own scans" ON public.scans
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create their own scans" ON public.scans
    FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own scans" ON public.scans
    FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Admins can view all scans" ON public.scans
    FOR SELECT USING (public.is_admin(auth.uid()));

-- Policies for ar_content table
CREATE POLICY "Anyone can view published AR content" ON public.ar_content
    FOR SELECT USING (is_published = true);

CREATE POLICY "Users can view AR content from their scans" ON public.ar_content
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.scans 
            WHERE scans.id = ar_content.scan_id 
            AND scans.user_id = auth.uid()
        )
    );

CREATE POLICY "Teachers and admins can create AR content" ON public.ar_content
    FOR INSERT WITH CHECK (public.is_teacher_or_admin(auth.uid()));

CREATE POLICY "Teachers and admins can update AR content" ON public.ar_content
    FOR UPDATE USING (public.is_teacher_or_admin(auth.uid()));

-- Policies for quizzes table
CREATE POLICY "Anyone can view active quizzes" ON public.quizzes
    FOR SELECT USING (is_active = true);

CREATE POLICY "Teachers and admins can create quizzes" ON public.quizzes
    FOR INSERT WITH CHECK (public.is_teacher_or_admin(auth.uid()));

CREATE POLICY "Teachers and admins can update quizzes" ON public.quizzes
    FOR UPDATE USING (public.is_teacher_or_admin(auth.uid()));

-- Policies for quiz_sessions table
CREATE POLICY "Users can view their own quiz sessions" ON public.quiz_sessions
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create their own quiz sessions" ON public.quiz_sessions
    FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Teachers and admins can view all quiz sessions" ON public.quiz_sessions
    FOR SELECT USING (public.is_teacher_or_admin(auth.uid()));

-- Policies for user_progress table
CREATE POLICY "Users can view their own progress" ON public.user_progress
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can update their own progress" ON public.user_progress
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Teachers and admins can view all progress" ON public.user_progress
    FOR SELECT USING (public.is_teacher_or_admin(auth.uid()));

-- Policies for analytics_events table
CREATE POLICY "Users can create analytics events" ON public.analytics_events
    FOR INSERT WITH CHECK (
        user_id = auth.uid() OR user_id IS NULL
    );

CREATE POLICY "Admins can view all analytics events" ON public.analytics_events
    FOR SELECT USING (public.is_admin(auth.uid()));

-- Storage policies for file uploads
-- Note: Create buckets first in Supabase Dashboard or via SQL:
-- INSERT INTO storage.buckets (id, name, public) VALUES 
-- ('textbook-scans', 'textbook-scans', false),
-- ('ar-models', 'ar-models', true),
-- ('audio-narrations', 'audio-narrations', true),
-- ('user-avatars', 'user-avatars', true);

-- Storage policies for textbook scans (uncomment after creating buckets)
/*
CREATE POLICY "Users can upload their own scans" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'textbook-scans' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can view their own scans" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'textbook-scans' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

-- Storage policies for AR models (public read)
CREATE POLICY "Anyone can view AR models" ON storage.objects
    FOR SELECT USING (bucket_id = 'ar-models');

CREATE POLICY "Teachers and admins can upload AR models" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'ar-models' AND 
        public.is_teacher_or_admin(auth.uid())
    );

-- Storage policies for audio narrations (public read)
CREATE POLICY "Anyone can view audio narrations" ON storage.objects
    FOR SELECT USING (bucket_id = 'audio-narrations');

CREATE POLICY "Teachers and admins can upload audio narrations" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'audio-narrations' AND 
        public.is_teacher_or_admin(auth.uid())
    );

-- Storage policies for user avatars
CREATE POLICY "Users can upload their own avatar" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'user-avatars' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Anyone can view avatars" ON storage.objects
    FOR SELECT USING (bucket_id = 'user-avatars');
*/