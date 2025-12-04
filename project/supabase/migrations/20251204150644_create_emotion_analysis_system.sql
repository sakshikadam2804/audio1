/*
  # Emotion Analysis System Database Schema

  ## Overview
  This migration creates the complete database structure for an emotion detection application
  that analyzes human voice/audio to predict emotions.

  ## New Tables
  
  ### `emotion_analyses`
  Stores all emotion analysis results from voice recordings and uploaded audio files.
  
  - `id` (uuid, primary key) - Unique identifier for each analysis
  - `audio_url` (text) - URL/path to the stored audio file in Supabase Storage
  - `audio_filename` (text) - Original filename of the audio
  - `source_type` (text) - Either 'recorded' or 'uploaded' to track origin
  - `duration_seconds` (real) - Length of the audio in seconds
  - `emotions` (jsonb) - Detailed emotion scores and data
    Structure: {
      "dominant_emotion": "joy",
      "confidence": 0.85,
      "all_emotions": {
        "joy": 0.85,
        "sadness": 0.05,
        "anger": 0.02,
        "fear": 0.03,
        "surprise": 0.03,
        "neutral": 0.02
      }
    }
  - `created_at` (timestamptz) - When the analysis was created
  - `updated_at` (timestamptz) - When the record was last updated

  ## Storage
  
  Creates a storage bucket named 'audio-files' for storing voice recordings and uploaded audio files.

  ## Security
  
  - Enable RLS on `emotion_analyses` table
  - Public read/write policies for MVP (can be restricted to authenticated users later)
  - Storage policies for audio file uploads and access

  ## Indexes
  
  - Index on `created_at` for efficient history queries ordered by date
  - Index on `source_type` for filtering by recorded vs uploaded
*/

-- Create emotion_analyses table
CREATE TABLE IF NOT EXISTS emotion_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  audio_url text NOT NULL,
  audio_filename text NOT NULL,
  source_type text NOT NULL CHECK (source_type IN ('recorded', 'uploaded')),
  duration_seconds real DEFAULT 0,
  emotions jsonb NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_emotion_analyses_created_at 
  ON emotion_analyses(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_emotion_analyses_source_type 
  ON emotion_analyses(source_type);

-- Enable RLS
ALTER TABLE emotion_analyses ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (MVP - can be restricted later)
CREATE POLICY "Anyone can view emotion analyses"
  ON emotion_analyses FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Anyone can insert emotion analyses"
  ON emotion_analyses FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Anyone can update emotion analyses"
  ON emotion_analyses FOR UPDATE
  TO public
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can delete emotion analyses"
  ON emotion_analyses FOR DELETE
  TO public
  USING (true);

-- Create storage bucket for audio files
INSERT INTO storage.buckets (id, name, public)
VALUES ('audio-files', 'audio-files', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for audio files
CREATE POLICY "Anyone can upload audio files"
  ON storage.objects FOR INSERT
  TO public
  WITH CHECK (bucket_id = 'audio-files');

CREATE POLICY "Anyone can view audio files"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'audio-files');

CREATE POLICY "Anyone can update audio files"
  ON storage.objects FOR UPDATE
  TO public
  USING (bucket_id = 'audio-files')
  WITH CHECK (bucket_id = 'audio-files');

CREATE POLICY "Anyone can delete audio files"
  ON storage.objects FOR DELETE
  TO public
  USING (bucket_id = 'audio-files');

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
CREATE TRIGGER update_emotion_analyses_updated_at
  BEFORE UPDATE ON emotion_analyses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
