import { useState, useRef, useEffect } from 'react';
import { Play, Pause, Trash2, Clock, Mic, Upload as UploadIcon } from 'lucide-react';
import { EmotionAnalysis } from '../lib/supabase';

interface HistoryViewProps {
  analyses: EmotionAnalysis[];
  onDelete: (id: string) => void;
  onSelect: (analysis: EmotionAnalysis) => void;
}

const emotionEmojis: Record<string, string> = {
  joy: '😊',
  sadness: '😢',
  anger: '😠',
  fear: '😨',
  surprise: '😲',
  disgust: '🤢',
  neutral: '😐',
  excitement: '🤩',
};

export function HistoryView({ analyses, onDelete, onSelect }: HistoryViewProps) {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const togglePlayback = async (analysis: EmotionAnalysis) => {
    if (playingId === analysis.id) {
      audioRef.current?.pause();
      setPlayingId(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }

    const audio = new Audio(analysis.audio_url);
    audioRef.current = audio;

    audio.onended = () => {
      setPlayingId(null);
    };

    audio.onerror = () => {
      console.error('Error playing audio');
      setPlayingId(null);
      alert('Error playing audio file');
    };

    try {
      await audio.play();
      setPlayingId(analysis.id);
    } catch (error) {
      console.error('Playback error:', error);
      setPlayingId(null);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (analyses.length === 0) {
    return (
      <div className="bg-gray-800/30 backdrop-blur-md rounded-2xl shadow-xl p-12 border border-gray-700/50">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto bg-gray-700/50 rounded-full flex items-center justify-center mb-4">
            <Clock className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-200 mb-2">No History Yet</h3>
          <p className="text-gray-400">
            Record or upload audio to start analyzing emotions
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800/30 backdrop-blur-md rounded-2xl shadow-xl border border-gray-700/50">
      <div className="p-6 border-b border-gray-700/50">
        <h2 className="text-2xl font-bold text-gray-200">Analysis History</h2>
        <p className="text-sm text-gray-400 mt-1">{analyses.length} total analyses</p>
      </div>

      <div className="divide-y divide-gray-700/50 max-h-96 overflow-y-auto">
        {analyses.map((analysis, index) => {
          const emotion = analysis.emotions.dominant_emotion;
          return (
            <div
              key={analysis.id}
              className="p-4 hover:bg-gray-700/30 transition-all duration-300 cursor-pointer animate-slide-in"
              style={{ animationDelay: `${index * 50}ms` }}
              onClick={() => onSelect(analysis)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 flex-1">
                  <div className="text-4xl">{emotionEmojis[emotion]}</div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="text-lg font-semibold text-gray-200 capitalize">
                        {emotion}
                      </h3>
                      <span className="px-2 py-1 bg-cyan-500/20 text-cyan-300 text-xs font-medium rounded-full border border-cyan-500/30">
                        {(analysis.emotions.confidence * 100).toFixed(0)}%
                      </span>
                    </div>

                    <div className="flex items-center space-x-3 text-xs text-gray-400">
                      <div className="flex items-center space-x-1">
                        {analysis.source_type === 'recorded' ? (
                          <Mic className="w-3 h-3" />
                        ) : (
                          <UploadIcon className="w-3 h-3" />
                        )}
                        <span className="capitalize">{analysis.source_type}</span>
                      </div>
                      <span>•</span>
                      <span>{formatDuration(analysis.duration_seconds)}</span>
                      <span>•</span>
                      <span>{formatDate(analysis.created_at)}</span>
                    </div>

                    <p className="text-xs text-gray-500 mt-1 truncate">
                      {analysis.audio_filename}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => togglePlayback(analysis)}
                    className="p-2 hover:bg-cyan-500/20 rounded-lg transition-all duration-300 group"
                  >
                    {playingId === analysis.id ? (
                      <Pause className="w-5 h-5 text-cyan-400" />
                    ) : (
                      <Play className="w-5 h-5 text-gray-400 group-hover:text-cyan-400" />
                    )}
                  </button>

                  <button
                    onClick={() => {
                      if (confirm('Delete this analysis?')) {
                        onDelete(analysis.id);
                      }
                    }}
                    className="p-2 hover:bg-red-500/20 rounded-lg transition-all duration-300 group"
                  >
                    <Trash2 className="w-5 h-5 text-gray-500 group-hover:text-red-400" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
