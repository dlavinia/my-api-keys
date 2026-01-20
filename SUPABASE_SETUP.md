# Supabase Setup Guide

## Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in:
   - **Name**: `my-api-keys` (or any name you prefer)
   - **Database Password**: Create a strong password (save it!)
   - **Region**: Choose closest to your location
5. Click "Create new project" and wait for setup to complete (~2 minutes)

## Step 2: Create the Database Table

1. In your Supabase dashboard, go to **SQL Editor** (left sidebar)
2. Click "New Query"
3. Copy and paste the SQL below:

```sql
-- Create api_keys table
CREATE TABLE api_keys (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  key TEXT NOT NULL UNIQUE,
  description TEXT,
  type TEXT NOT NULL DEFAULT 'prod',
  usage INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_api_keys_created_at ON api_keys(created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations (for demo purposes)
-- In production, you should restrict this based on authenticated users
CREATE POLICY "Allow all operations for now" ON api_keys
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Insert a sample API key
INSERT INTO api_keys (name, key, description, type, usage)
VALUES ('default', 'tvly-dev-' || substr(md5(random()::text), 1, 20), 'Default development key', 'dev', 0);
```

4. Click **RUN** to execute the SQL
5. You should see "Success. No rows returned"

## Step 3: Get Your API Credentials

1. Go to **Project Settings** (gear icon in left sidebar)
2. Click **API** in the settings menu
3. Find these two values:
   - **Project URL** (under "Project URL")
   - **anon public** key (under "Project API keys")
4. Copy both values

## Step 4: Update Your .env.local File

1. Open `.env.local` in your project root
2. Replace the placeholder values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-very-long-anon-key-here
```

3. Save the file

## Step 5: Restart Your Development Server

```bash
# Stop the current server (Ctrl+C)
# Then restart it
npm run dev
```

## Step 6: Test It Out!

1. Go to http://localhost:3000
2. Click "Manage API Keys"
3. You should see your sample key from the database
4. Try creating, editing, and deleting keys - they'll all persist in Supabase!

## Verify Data in Supabase

1. Go to **Table Editor** in Supabase dashboard
2. Select **api_keys** table
3. You'll see all your API keys stored there!

## Security Notes

⚠️ **Important for Production:**

1. The current RLS policy allows all operations - this is for demo only
2. For production, implement proper authentication and user-specific policies
3. Never commit `.env.local` to git (it's already in .gitignore)
4. Consider using a service role key for server-side operations

## Troubleshooting

**Issue: "Failed to fetch API keys"**
- Check that your Supabase URL and key are correct in `.env.local`
- Make sure you restarted your dev server after updating env variables
- Verify RLS policies are set correctly

**Issue: "insert or update violates foreign key constraint"**
- Make sure you ran all the SQL commands in Step 2

**Issue: Environment variables not loading**
- Make sure the file is named exactly `.env.local` (not `.env` or `.env.development`)
- Restart your Next.js development server
- Check that there are no extra spaces in the env file
