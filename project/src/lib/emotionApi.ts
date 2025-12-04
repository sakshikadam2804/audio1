import { supabase } from './supabase';

interface EmotionResult {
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
}

export async function analyzeEmotion(audioBlob: Blob): Promise<EmotionResult> {
  const formData = new FormData();
  formData.append('audio', audioBlob);

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const response = await fetch(`${supabaseUrl}/functions/v1/analyze-emotion`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to analyze emotion');
  }

  const result = await response.json();
  return result;
}

export async function uploadAudioFile(
  file: Blob,
  filename: string
): Promise<string> {
  const path = `${Date.now()}-${filename}`;

  const { error: uploadError } = await supabase.storage
    .from('audio-files')
    .upload(path, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Failed to upload audio: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from('audio-files').getPublicUrl(path);

  return data.publicUrl;
}

export async function saveAnalysis(data: {
  audio_url: string;
  audio_filename: string;
  source_type: 'recorded' | 'uploaded';
  duration_seconds: number;
  emotions: EmotionResult;
}) {
  const { data: analysis, error } = await supabase
    .from('emotion_analyses')
    .insert([data])
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to save analysis: ${error.message}`);
  }

  return analysis;
}

export async function getAnalyses() {
  const { data, error } = await supabase
    .from('emotion_analyses')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch analyses: ${error.message}`);
  }

  return data;
}

export async function deleteAnalysis(id: string) {
  const { data: analysis, error: fetchError } = await supabase
    .from('emotion_analyses')
    .select('audio_url')
    .eq('id', id)
    .maybeSingle();

  if (fetchError) {
    throw new Error(`Failed to fetch analysis: ${fetchError.message}`);
  }

  if (analysis?.audio_url) {
    const path = analysis.audio_url.split('/').pop();
    if (path) {
      await supabase.storage.from('audio-files').remove([path]);
    }
  }

  const { error: deleteError } = await supabase
    .from('emotion_analyses')
    .delete()
    .eq('id', id);

  if (deleteError) {
    throw new Error(`Failed to delete analysis: ${deleteError.message}`);
  }
}
