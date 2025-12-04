import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface EmotionAnalysis {
  id: string;
  audio_url: string;
  audio_filename: string;
  source_type: 'recorded' | 'uploaded';
  duration_seconds: number;
  emotions: {
    dominant_emotion: string;
    confidence: number;
    all_emotions: {
      joy: number;
      sadness: number;
      anger: number;
      fear: number;
      surprise: number;
      disgust: number;
      neutral: number;
      excitement: number;
    };
  };
  created_at: string;
  updated_at: string;
}
