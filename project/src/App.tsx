import { useState, useEffect } from 'react';
import { Brain, Sparkles, History, TrendingUp, BarChart2 } from 'lucide-react';
import { AudioRecorder } from './components/AudioRecorder';
import { AudioUploader } from './components/AudioUploader';
import { EmotionChart } from './components/EmotionChart';
import { HistoryView } from './components/HistoryView';
import { EmotionTrends } from './components/EmotionTrends';
import { EmotionAnalysis } from './lib/supabase';
import {
  analyzeEmotion,
  uploadAudioFile,
  saveAnalysis,
  getAnalyses,
  deleteAnalysis,
} from './lib/emotionApi';

type View = 'analyze' | 'history' | 'trends';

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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-transparent to-transparent"></div>
      <div className="absolute inset-0 opacity-5 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:50px_50px]"></div>

      <div className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6 animate-fade-in">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-gradient-to-br from-cyan-500 via-teal-500 to-emerald-500 rounded-2xl shadow-lg shadow-cyan-500/50 animate-pulse-slow">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 bg-clip-text text-transparent animate-gradient">
                  Voice Emotion Analyzer
                </h1>
                <p className="text-gray-400 mt-1">
                  Discover the emotions in your voice with AI
                </p>
              </div>
            </div>

            {stats && (
              <div className="hidden md:flex items-center space-x-4">
                <div className="px-4 py-2 bg-gray-800/50 backdrop-blur-sm rounded-xl border border-cyan-500/30 shadow-lg">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-cyan-400" />
                    <span className="text-sm text-gray-400">
                      <span className="font-bold text-cyan-300">{stats.totalAnalyses}</span> Analyses
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <nav className="flex space-x-2 bg-gray-800/30 backdrop-blur-md rounded-xl p-2 shadow-lg border border-gray-700/50">
            <button
              onClick={() => setCurrentView('analyze')}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
                currentView === 'analyze'
                  ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-lg shadow-cyan-500/50'
                  : 'text-gray-400 hover:bg-gray-700/50 hover:text-cyan-300'
              }`}
            >
              <Sparkles className="w-5 h-5" />
              <span>Analyze</span>
            </button>
            <button
              onClick={() => setCurrentView('history')}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
                currentView === 'history'
                  ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-lg shadow-cyan-500/50'
                  : 'text-gray-400 hover:bg-gray-700/50 hover:text-cyan-300'
              }`}
            >
              <History className="w-5 h-5" />
              <span>History</span>
              {analyses.length > 0 && (
                <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-300 text-xs font-bold rounded-full border border-cyan-500/30">
                  {analyses.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setCurrentView('trends')}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
                currentView === 'trends'
                  ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-lg shadow-cyan-500/50'
                  : 'text-gray-400 hover:bg-gray-700/50 hover:text-cyan-300'
              }`}
            >
              <BarChart2 className="w-5 h-5" />
              <span>Trends</span>
            </button>
          </nav>
        </header>

        <main>
          {currentView === 'analyze' ? (
            <div className="grid lg:grid-cols-2 gap-6 animate-slide-up">
              <div className="space-y-6">
                <AudioRecorder
                  onRecordingComplete={handleRecordingComplete}
                  isAnalyzing={isAnalyzing}
                />

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-700"></div>
                  </div>
                  <div className="relative flex justify-center">
                    <span className="px-4 bg-gradient-to-br from-gray-900 via-black to-gray-900 text-sm text-gray-500 font-medium">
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
                  <div className="bg-gray-800/30 backdrop-blur-md rounded-2xl shadow-lg border border-gray-700/50 p-12 h-full flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-20 h-20 mx-auto bg-gradient-to-br from-cyan-500/20 to-teal-500/20 rounded-full flex items-center justify-center mb-4 animate-pulse-slow border border-cyan-500/30">
                        <Sparkles className="w-10 h-10 text-cyan-400" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-200 mb-2">
                        Ready to Analyze
                      </h3>
                      <p className="text-gray-400 max-w-sm">
                        Record your voice or upload an audio file to see the emotional analysis
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : currentView === 'history' ? (
            <div className="space-y-6 animate-slide-up">
              <HistoryView
                analyses={analyses}
                onDelete={handleDelete}
                onSelect={handleSelectAnalysis}
              />
            </div>
          ) : (
            <div className="animate-slide-up">
              <EmotionTrends analyses={analyses} />
            </div>
          )}
        </main>

        <footer className="mt-12 text-center text-sm text-gray-600">
          <p>
            Powered by advanced emotion detection algorithms
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
