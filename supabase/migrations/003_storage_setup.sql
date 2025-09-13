-- Create storage buckets for file uploads
-- Run this after the main migrations are applied

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) VALUES 
('textbook-scans', 'textbook-scans', false, 52428800, ARRAY['image/jpeg', 'image/png', 'image/webp']),
('ar-models', 'ar-models', true, 104857600, ARRAY['model/gltf-binary', 'model/gltf+json', 'application/octet-stream']),
('audio-narrations', 'audio-narrations', true, 52428800, ARRAY['audio/mpeg', 'audio/mp4', 'audio/wav']),
('user-avatars', 'user-avatars', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']);

-- Storage policies for textbook scans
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

-- Storage policies for deleting files
CREATE POLICY "Users can delete their own scans" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'textbook-scans' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Users can delete their own avatars" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'user-avatars' AND 
        auth.uid()::text = (storage.foldername(name))[1]
    );

CREATE POLICY "Teachers and admins can delete AR models" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'ar-models' AND 
        public.is_teacher_or_admin(auth.uid())
    );

CREATE POLICY "Teachers and admins can delete audio narrations" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'audio-narrations' AND 
        public.is_teacher_or_admin(auth.uid())
    );