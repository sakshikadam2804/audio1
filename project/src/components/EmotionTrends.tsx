import { TrendingUp, Activity, Brain, Calendar } from 'lucide-react';
import { EmotionAnalysis } from '../lib/supabase';

interface EmotionTrendsProps {
  analyses: EmotionAnalysis[];
}

const emotionColors: Record<string, string> = {
  joy: '#FCD34D',
  sadness: '#60A5FA',
  anger: '#F87171',
  fear: '#A78BFA',
  surprise: '#FB923C',
  disgust: '#34D399',
  neutral: '#9CA3AF',
  excitement: '#F472B6',
};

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

export function EmotionTrends({ analyses }: EmotionTrendsProps) {
  if (analyses.length === 0) {
    return (
      <div className="bg-gray-800/30 backdrop-blur-md rounded-2xl shadow-xl p-12 border border-gray-700/50">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto bg-gray-700/50 rounded-full flex items-center justify-center mb-4">
            <Activity className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-200 mb-2">No Data Yet</h3>
          <p className="text-gray-400">
            Analyze some audio to see emotion trends and statistics
          </p>
        </div>
      </div>
    );
  }

  const emotionCounts: Record<string, number> = {};
  const emotionScores: Record<string, number[]> = {};

  analyses.forEach((analysis) => {
    const emotion = analysis.emotions.dominant_emotion;
    emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;

    Object.entries(analysis.emotions.all_emotions).forEach(([key, value]) => {
      if (!emotionScores[key]) emotionScores[key] = [];
      emotionScores[key].push(value);
    });
  });

  const totalAnalyses = analyses.length;
  const emotionPercentages = Object.entries(emotionCounts)
    .map(([emotion, count]) => ({
      emotion,
      count,
      percentage: (count / totalAnalyses) * 100,
    }))
    .sort((a, b) => b.count - a.count);

  const avgEmotionScores = Object.entries(emotionScores)
    .map(([emotion, scores]) => ({
      emotion,
      avg: scores.reduce((a, b) => a + b, 0) / scores.length,
    }))
    .sort((a, b) => b.avg - a.avg);

  const recordedCount = analyses.filter(a => a.source_type === 'recorded').length;
  const uploadedCount = analyses.filter(a => a.source_type === 'uploaded').length;
  const totalDuration = analyses.reduce((sum, a) => sum + a.duration_seconds, 0);

  const avgConfidence =
    analyses.reduce((sum, a) => sum + a.emotions.confidence, 0) / totalAnalyses;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gray-800/30 backdrop-blur-md rounded-xl shadow-lg p-6 border border-gray-700/50 animate-slide-in">
          <div className="flex items-center justify-between mb-2">
            <Brain className="w-8 h-8 text-cyan-400" />
            <TrendingUp className="w-5 h-5 text-emerald-400" />
          </div>
          <h3 className="text-sm font-medium text-gray-400">Total Analyses</h3>
          <p className="text-3xl font-bold text-gray-200 mt-1">{totalAnalyses}</p>
        </div>

        <div className="bg-gray-800/30 backdrop-blur-md rounded-xl shadow-lg p-6 border border-gray-700/50 animate-slide-in" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center justify-between mb-2">
            <Activity className="w-8 h-8 text-teal-400" />
          </div>
          <h3 className="text-sm font-medium text-gray-400">Avg Confidence</h3>
          <p className="text-3xl font-bold text-gray-200 mt-1">
            {(avgConfidence * 100).toFixed(1)}%
          </p>
        </div>

        <div className="bg-gray-800/30 backdrop-blur-md rounded-xl shadow-lg p-6 border border-gray-700/50 animate-slide-in" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center justify-between mb-2">
            <Calendar className="w-8 h-8 text-emerald-400" />
          </div>
          <h3 className="text-sm font-medium text-gray-400">Total Duration</h3>
          <p className="text-3xl font-bold text-gray-200 mt-1">
            {Math.floor(totalDuration / 60)}m
          </p>
        </div>

        <div className="bg-gray-800/30 backdrop-blur-md rounded-xl shadow-lg p-6 border border-gray-700/50 animate-slide-in" style={{ animationDelay: '300ms' }}>
          <div className="flex items-center justify-between mb-2">
            <div className="text-2xl">{emotionEmojis[emotionPercentages[0].emotion]}</div>
          </div>
          <h3 className="text-sm font-medium text-gray-400">Most Frequent</h3>
          <p className="text-2xl font-bold text-gray-200 mt-1 capitalize">
            {emotionPercentages[0].emotion}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800/30 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-gray-700/50 animate-slide-up">
          <h3 className="text-xl font-bold text-gray-200 mb-4 flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
            <span>Dominant Emotion Distribution</span>
          </h3>
          <div className="space-y-4">
            {emotionPercentages.map((item, index) => (
              <div key={item.emotion} className="space-y-2 animate-slide-in" style={{ animationDelay: `${index * 75}ms` }}>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">{emotionEmojis[item.emotion]}</span>
                    <span className="font-medium text-gray-300 capitalize">
                      {item.emotion}
                    </span>
                  </div>
                  <span className="font-semibold text-gray-200">
                    {item.count} ({item.percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="relative h-6 bg-gray-700/50 rounded-full overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ease-out shadow-lg"
                    style={{
                      width: `${item.percentage}%`,
                      backgroundColor: emotionColors[item.emotion],
                      boxShadow: `0 0 15px ${emotionColors[item.emotion]}40`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-800/30 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-gray-700/50 animate-slide-up" style={{ animationDelay: '100ms' }}>
          <h3 className="text-xl font-bold text-gray-200 mb-4 flex items-center space-x-2">
            <Activity className="w-5 h-5 text-teal-400" />
            <span>Average Emotion Intensity</span>
          </h3>
          <div className="space-y-4">
            {avgEmotionScores.map((item, index) => (
              <div key={item.emotion} className="space-y-2 animate-slide-in" style={{ animationDelay: `${index * 75}ms` }}>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">{emotionEmojis[item.emotion]}</span>
                    <span className="font-medium text-gray-300 capitalize">
                      {item.emotion}
                    </span>
                  </div>
                  <span className="font-semibold text-gray-200">
                    {(item.avg * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="relative h-6 bg-gray-700/50 rounded-full overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ease-out shadow-lg"
                    style={{
                      width: `${item.avg * 100}%`,
                      backgroundColor: emotionColors[item.emotion],
                      boxShadow: `0 0 15px ${emotionColors[item.emotion]}40`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-gray-800/30 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-gray-700/50 animate-slide-up" style={{ animationDelay: '200ms' }}>
        <h3 className="text-xl font-bold text-gray-200 mb-4">Source Breakdown</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-cyan-500/10 to-teal-500/10 rounded-xl p-6 border border-cyan-500/30">
            <div className="text-4xl font-bold text-cyan-300 mb-2">{recordedCount}</div>
            <div className="text-sm text-gray-400">Recorded</div>
            <div className="mt-2 text-xs text-gray-500">
              {((recordedCount / totalAnalyses) * 100).toFixed(1)}% of total
            </div>
          </div>
          <div className="bg-gradient-to-br from-teal-500/10 to-emerald-500/10 rounded-xl p-6 border border-teal-500/30">
            <div className="text-4xl font-bold text-teal-300 mb-2">{uploadedCount}</div>
            <div className="text-sm text-gray-400">Uploaded</div>
            <div className="mt-2 text-xs text-gray-500">
              {((uploadedCount / totalAnalyses) * 100).toFixed(1)}% of total
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
