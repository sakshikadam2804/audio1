import { useState, useEffect } from 'react';
import { Brain, Sparkles, History, TrendingUp } from 'lucide-react';
import { AudioRecorder } from './components/AudioRecorder';
import { AudioUploader } from './components/AudioUploader';
import { EmotionChart } from './components/EmotionChart';
import { HistoryView } from './components/HistoryView';
import { EmotionAnalysis } from './lib/supabase';
import {
  analyzeEmotion,
  uploadAudioFile,
  saveAnalysis,
  getAnalyses,
  deleteAnalysis,
} from './lib/emotionApi';

type View = 'analyze' | 'history';

function App() {
  const [currentView, setCurrentView] = useState<View>('analyze');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<EmotionAnalysis | null>(null);
  const [analyses, setAnalyses] = useState<EmotionAnalysis[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const data = await getAnalyses();
      setAnalyses(data);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleAudioAnalysis = async (
    audioBlob: Blob,
    filename: string,
    sourceType: 'recorded' | 'uploaded',
    duration: number
  ) => {
    setIsAnalyzing(true);
    setCurrentAnalysis(null);

    try {
      const [emotionResult, audioUrl] = await Promise.all([
        analyzeEmotion(audioBlob),
        uploadAudioFile(audioBlob, filename),
      ]);

      const analysis = await saveAnalysis({
        audio_url: audioUrl,
        audio_filename: filename,
        source_type: sourceType,
        duration_seconds: duration,
        emotions: emotionResult,
      });

      setCurrentAnalysis(analysis);
      await loadHistory();
    } catch (error) {
      console.error('Error analyzing audio:', error);
      alert('Failed to analyze audio. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRecordingComplete = async (audioBlob: Blob, duration: number) => {
    const filename = `recording-${Date.now()}.webm`;
    await handleAudioAnalysis(audioBlob, filename, 'recorded', duration);
  };

  const handleFileUpload = async (file: File) => {
    const audio = document.createElement('audio');
    audio.src = URL.createObjectURL(file);

    audio.onloadedmetadata = async () => {
      const duration = audio.duration;
      URL.revokeObjectURL(audio.src);
      await handleAudioAnalysis(file, file.name, 'uploaded', duration);
    };

    audio.onerror = () => {
      URL.revokeObjectURL(audio.src);
      alert('Failed to load audio file. Please try a different file.');
    };
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAnalysis(id);
      await loadHistory();
      if (currentAnalysis?.id === id) {
        setCurrentAnalysis(null);
      }
    } catch (error) {
      console.error('Error deleting analysis:', error);
      alert('Failed to delete analysis. Please try again.');
    }
  };

  const handleSelectAnalysis = (analysis: EmotionAnalysis) => {
    setCurrentAnalysis(analysis);
    setCurrentView('analyze');
  };

  const getEmotionStats = () => {
    if (analyses.length === 0) return null;

    const emotionCounts: Record<string, number> = {};
    analyses.forEach((analysis) => {
      const emotion = analysis.emotions.dominant_emotion;
      emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
    });

    const mostFrequent = Object.entries(emotionCounts).sort(
      ([, a], [, b]) => b - a
    )[0];

    return {
      totalAnalyses: analyses.length,
      mostFrequentEmotion: mostFrequent?.[0] || 'none',
      emotionCounts,
    };
  };

  const stats = getEmotionStats();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                  Voice Emotion Analyzer
                </h1>
                <p className="text-gray-600 mt-1">
                  Discover the emotions in your voice with AI
                </p>
              </div>
            </div>

            {stats && (
              <div className="hidden md:flex items-center space-x-4">
                <div className="px-4 py-2 bg-white rounded-xl border border-gray-200 shadow-sm">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-blue-600" />
                    <span className="text-sm text-gray-600">
                      <span className="font-bold text-gray-800">{stats.totalAnalyses}</span> Analyses
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <nav className="flex space-x-2 bg-white rounded-xl p-2 shadow-sm border border-gray-100">
            <button
              onClick={() => setCurrentView('analyze')}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all ${
                currentView === 'analyze'
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Sparkles className="w-5 h-5" />
              <span>Analyze</span>
            </button>
            <button
              onClick={() => setCurrentView('history')}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all ${
                currentView === 'history'
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <History className="w-5 h-5" />
              <span>History</span>
              {analyses.length > 0 && (
                <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">
                  {analyses.length}
                </span>
              )}
            </button>
          </nav>
        </header>

        <main>
          {currentView === 'analyze' ? (
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="space-y-6">
                <AudioRecorder
                  onRecordingComplete={handleRecordingComplete}
                  isAnalyzing={isAnalyzing}
                />

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center">
                    <span className="px-4 bg-gradient-to-br from-blue-50 via-white to-blue-50 text-sm text-gray-500 font-medium">
                      OR
                    </span>
                  </div>
                </div>

                <AudioUploader
                  onFileSelect={handleFileUpload}
                  isAnalyzing={isAnalyzing}
                />
              </div>

              <div>
                {currentAnalysis ? (
                  <EmotionChart
                    emotions={currentAnalysis.emotions.all_emotions}
                    dominantEmotion={currentAnalysis.emotions.dominant_emotion}
                    confidence={currentAnalysis.emotions.confidence}
                  />
                ) : (
                  <div className="bg-white rounded-2xl shadow-lg p-12 border border-gray-100 h-full flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mb-4">
                        <Sparkles className="w-10 h-10 text-blue-600" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-700 mb-2">
                        Ready to Analyze
                      </h3>
                      <p className="text-gray-500 max-w-sm">
                        Record your voice or upload an audio file to see the emotional analysis
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <HistoryView
                analyses={analyses}
                onDelete={handleDelete}
                onSelect={handleSelectAnalysis}
              />
            </div>
          )}
        </main>

        <footer className="mt-12 text-center text-sm text-gray-500">
          <p>
            Powered by advanced emotion detection algorithms
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
