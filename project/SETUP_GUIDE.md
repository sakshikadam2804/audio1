# Voice Emotion Analyzer - Setup Guide

This guide will walk you through setting up the Voice Emotion Analyzer application from scratch.

## Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works great)
- A modern web browser

## Step 1: Supabase Project Setup

### 1.1 Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Fill in your project details:
   - Project name: "voice-emotion-analyzer" (or your choice)
   - Database password: Create a strong password
   - Region: Choose closest to your users
4. Wait for the project to be created (takes ~2 minutes)

### 1.2 Get Your Project Credentials

1. In your Supabase dashboard, go to **Settings** > **API**
2. Copy the following values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **Anon/Public Key** (starts with `eyJh...`)

### 1.3 Configure Environment Variables

Create a `.env` file in the root of the project:

```bash
VITE_SUPABASE_URL=your_project_url_here
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

Replace `your_project_url_here` and `your_anon_key_here` with the values you copied.

## Step 2: Database Setup

The database schema has already been applied to your Supabase project. It includes:

### Tables Created:
- **emotion_analyses**: Stores all emotion analysis results
  - `id`: Unique identifier
  - `audio_url`: URL to the audio file in storage
  - `audio_filename`: Original filename
  - `source_type`: Either 'recorded' or 'uploaded'
  - `duration_seconds`: Length of audio
  - `emotions`: JSON with emotion analysis results
  - `created_at`, `updated_at`: Timestamps

### Storage Created:
- **audio-files**: Bucket for storing audio files

### Security:
- Row Level Security (RLS) enabled on all tables
- Public access policies configured (can be restricted later for authenticated users)

## Step 3: Install Dependencies

```bash
npm install
```

This will install all required packages including:
- React & React DOM
- Supabase client
- Tailwind CSS
- Lucide icons
- TypeScript & Vite

## Step 4: Run the Development Server

```bash
npm run dev
```

The application will start at `http://localhost:5173`

## Step 5: Test the Application

### Test Recording:
1. Click the microphone button
2. Allow microphone access when prompted
3. Speak for a few seconds
4. Click the stop button (red square)
5. Wait for the analysis to complete
6. View the emotion breakdown in the chart

### Test Upload:
1. Drag and drop an audio file, or click to browse
2. Select a valid audio file (MP3, WAV, WebM, OGG)
3. Wait for the analysis to complete
4. View the results

### Test History:
1. Click the "History" tab
2. See all your past analyses
3. Click play button to replay audio
4. Click on an analysis to view it again
5. Delete analyses you no longer need

## Step 6: Deploy Edge Function (Production)

The emotion analysis currently uses a sophisticated mock algorithm. For production use with real AI-powered emotion detection, you can integrate services like:

### Option 1: Hume AI (Recommended)
```bash
# Install Hume AI SDK in your edge function
npm install hume
```

Update `supabase/functions/analyze-emotion/index.ts` to call Hume AI's API.

### Option 2: AssemblyAI
- Sign up at [AssemblyAI](https://www.assemblyai.com/)
- Use their sentiment analysis API
- Update the edge function to call their API

### Option 3: Azure Cognitive Services
- Create an Azure account
- Set up Speech Services
- Use their emotion recognition features

## Step 7: Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` folder.

## Deployment Options

### Deploy to Vercel (Recommended)

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
vercel
```

3. Add environment variables in Vercel dashboard

### Deploy to Netlify

1. Install Netlify CLI:
```bash
npm install -g netlify-cli
```

2. Deploy:
```bash
netlify deploy --prod
```

3. Add environment variables in Netlify dashboard

## Troubleshooting

### Microphone Not Working
- Check browser permissions (usually in address bar)
- Ensure you're using HTTPS (required for microphone access)
- Try a different browser (Chrome/Edge recommended)

### Database Connection Errors
- Verify your `.env` file has correct credentials
- Check that the Supabase project is active
- Ensure RLS policies are properly configured

### Audio Upload Failing
- Check file size (max 10MB)
- Verify file format (MP3, WAV, WebM, OGG)
- Check Supabase storage quota

### Analysis Not Working
- Open browser console (F12) to see errors
- Verify edge function is deployed
- Check network tab for failed requests

## Advanced Configuration

### Restricting to Authenticated Users

If you want to add user authentication:

1. Enable Supabase Auth in your project
2. Update RLS policies to check `auth.uid()`
3. Add login/signup components
4. Wrap app with authentication context

### Custom Emotion Categories

To add/modify emotions:

1. Update the `EmotionScores` interface in edge function
2. Add new colors in `emotionColors` object
3. Add new emojis in `emotionEmojis` object
4. Update chart components to display new emotions

### Performance Optimization

For high traffic:
- Enable Supabase database connection pooling
- Add caching for frequently accessed analyses
- Consider CDN for audio files
- Implement pagination for history view

## Support

If you encounter any issues:

1. Check the browser console for errors
2. Review the Supabase logs
3. Verify all environment variables are set
4. Ensure all dependencies are installed

## Next Steps

- Add user authentication
- Implement real emotion detection API
- Add emotion trend analysis
- Create shareable analysis reports
- Add more visualization options
- Implement real-time emotion detection

Enjoy analyzing emotions!
