# Database Setup Instructions

## Option 1: Using Supabase (Recommended for Development)

1. **Create a Supabase Project**
   - Go to [https://supabase.com](https://supabase.com)
   - Create a new project
   - Wait for the database to be provisioned

2. **Get Your Credentials**
   - Go to Project Settings > API
   - Copy:
     - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
     - anon/public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - service_role key → `SUPABASE_SERVICE_ROLE_KEY`

3. **Run the Schema**
   - Go to the SQL Editor in Supabase Dashboard
   - Copy the contents of `schema.sql`
   - Paste and run it

4. **Create Storage Buckets**
   - Go to Storage in Supabase Dashboard
   - Create three public buckets:
     - `voice-recordings`
     - `avatars`
     - `therapist-photos`

5. **Update `.env.local`**
   - Replace the placeholder values with your Supabase credentials

## Option 2: Local PostgreSQL

1. **Install PostgreSQL**
   - Download from [https://www.postgresql.org/download/](https://www.postgresql.org/download/)
   - Install PostgreSQL 14 or higher

2. **Create Database**
   ```bash
   psql -U postgres
   CREATE DATABASE nesyai;
   \q
   ```

3. **Run Schema**
   ```bash
   psql -U postgres -d nesyai -f database/schema.sql
   ```

4. **Update `.env.local`**
   ```
   DATABASE_URL=postgresql://postgres:your_password@localhost:5432/nesyai
   DIRECT_URL=postgresql://postgres:your_password@localhost:5432/nesyai
   ```

## Verification

After setup, verify the tables exist:

```sql
-- Run in Supabase SQL Editor or psql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```

You should see:
- users
- wellness_scores
- score_corrections
- ai_tasks
- todos
- diary_entries
- therapists
- therapist_availability
- sessions
- therapist_messages
- conversations
- conversation_messages
- crisis_flags

## Seed Data (Optional)

For testing, you can add sample therapists:

```sql
INSERT INTO therapists (email, full_name, bio, specialties, hourly_rate, is_available, rating)
VALUES 
  ('therapist1@example.com', 'Dr. Sarah Johnson', 'Specializing in anxiety and stress management with 10+ years experience.', ARRAY['anxiety', 'stress', 'work-life-balance'], 120.00, true, 4.8),
  ('therapist2@example.com', 'Dr. Michael Chen', 'Expert in depression and mood disorders. Compassionate, evidence-based approach.', ARRAY['depression', 'mood-disorders', 'burnout'], 150.00, true, 4.9),
  ('therapist3@example.com', 'Dr. Emily Rodriguez', 'Student mental health specialist. Understanding and relatable counseling style.', ARRAY['student-stress', 'academic-pressure', 'social-anxiety'], 100.00, true, 4.7);
```

## Next Steps

After database setup:
1. Verify your `.env.local` file has all credentials
2. Run `npm run dev` to start the development server
3. The app will connect to your database automatically
