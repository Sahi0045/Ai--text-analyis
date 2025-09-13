# Supabase Database Setup Guide

This guide will help you set up the database for the AR Textbook application.

## Prerequisites

1. **Supabase Account**: Sign up at [supabase.com](https://supabase.com)
2. **New Project**: Create a new Supabase project

## Step-by-Step Setup

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Choose your organization
4. Enter project details:
   - **Name**: AR Textbook App
   - **Database Password**: Use a strong password
   - **Region**: Choose closest to your users
5. Wait for project creation (2-3 minutes)

### 2. Get Project Credentials

1. Go to **Settings** > **API**
2. Copy the following values:
   - **Project URL**
   - **Project API keys** (anon/public key)
   - **Service role key** (keep secret!)

### 3. Update Environment Variables

Update your `.env.local` file:

```env
# Replace with your actual values
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
```

### 4. Apply Database Migrations

Run the SQL migrations in order using the Supabase SQL Editor:

#### Step 4.1: Initial Schema
1. Go to **SQL Editor** in your Supabase dashboard
2. Copy and paste the contents of `001_initial_schema.sql`
3. Click **Run** to execute

#### Step 4.2: Row Level Security Policies
1. Copy and paste the contents of `002_rls_policies.sql`
2. Click **Run** to execute

#### Step 4.3: Storage Setup
1. Copy and paste the contents of `003_storage_setup.sql`
2. Click **Run** to execute

### 5. Verify Setup

Check that the following were created:

#### Tables (should see 8 tables):
- `users`
- `textbooks`
- `scans`
- `ar_content`
- `quizzes`
- `quiz_sessions`
- `user_progress`
- `analytics_events`

#### Storage Buckets (go to Storage):
- `textbook-scans` (private)
- `ar-models` (public)
- `audio-narrations` (public)
- `user-avatars` (public)

### 6. Seed Database (Optional)

To add sample data for testing:

```bash
# In your project root
npm run db:seed
```

This creates:
- Admin user: `admin@localhost` / `admin123`
- Teacher user: `teacher@example.com` / `teacher123`
- Student user: `student@example.com` / `student123`
- Sample textbooks and content

## Troubleshooting

### Common Issues

1. **Syntax Error at ")"**
   - Make sure you're running the corrected SQL files
   - The `ALTER DATABASE` line was removed from the migration

2. **Storage Policies Fail**
   - Make sure storage buckets are created first (step 4.3)
   - Check that RLS is enabled on tables

3. **Permission Denied**
   - Verify you're using the service role key for admin operations
   - Check that Row Level Security policies are correctly applied

4. **Function Not Found**
   - Make sure all helper functions are created before policies
   - Run migrations in the correct order

### Verification Queries

Run these in SQL Editor to verify setup:

```sql
-- Check tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';

-- Check storage buckets
SELECT * FROM storage.buckets;

-- Check RLS is enabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND rowsecurity = true;

-- Test user creation
SELECT * FROM auth.users LIMIT 5;
```

## Next Steps

After successful setup:

1. **Start Development Server**:
   ```bash
   npm run dev
   ```

2. **Test Authentication**:
   - Try creating a new account
   - Test login/logout functionality

3. **Test File Upload**:
   - Upload a sample textbook scan
   - Verify it appears in storage

4. **Review Logs**:
   - Check **Logs** tab in Supabase for any errors

## Support

If you encounter issues:

1. Check the **Logs** tab in your Supabase dashboard
2. Verify all environment variables are correct
3. Ensure you're running the latest migration files
4. Check the main README.md for additional troubleshooting

## Security Notes

- **Never commit** your service role key to version control
- Use environment variables for all sensitive data
- The service role key bypasses RLS - use carefully
- Regularly rotate your API keys in production