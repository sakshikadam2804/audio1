import { useState } from 'react';
import { BarChart3, PieChart } from 'lucide-react';

interface EmotionData {
  joy: number;
  sadness: number;
  anger: number;
  fear: number;
  surprise: number;
  disgust: number;
  neutral: number;
  excitement: number;
}

interface EmotionChartProps {
  emotions: EmotionData;
  dominantEmotion: string;
  confidence: number;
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

export function EmotionChart({ emotions, dominantEmotion, confidence }: EmotionChartProps) {
  const [chartType, setChartType] = useState<'bar' | 'pie'>('bar');

  const emotionEntries = Object.entries(emotions).sort(([, a], [, b]) => b - a);
  const total = emotionEntries.reduce((sum, [, value]) => sum + value, 0);

  return (
    <div className="bg-gray-800/30 backdrop-blur-md rounded-2xl shadow-xl p-8 border border-gray-700/50 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-200">Emotion Analysis</h2>
        <div className="flex space-x-2">
          <button
            onClick={() => setChartType('bar')}
            className={`p-2 rounded-lg transition-all duration-300 ${
              chartType === 'bar'
                ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-lg shadow-cyan-500/50'
                : 'bg-gray-700/50 text-gray-400 hover:bg-gray-700 hover:text-cyan-300'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
          </button>
          <button
            onClick={() => setChartType('pie')}
            className={`p-2 rounded-lg transition-all duration-300 ${
              chartType === 'pie'
                ? 'bg-gradient-to-r from-cyan-500 to-teal-500 text-white shadow-lg shadow-cyan-500/50'
                : 'bg-gray-700/50 text-gray-400 hover:bg-gray-700 hover:text-cyan-300'
            }`}
          >
            <PieChart className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="mb-8 p-6 bg-gradient-to-br from-cyan-500/10 to-teal-500/10 rounded-xl border border-cyan-500/30 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-400 mb-1">Dominant Emotion</p>
            <div className="flex items-center space-x-2">
              <span className="text-4xl animate-bounce-slow">{emotionEmojis[dominantEmotion]}</span>
              <span className="text-3xl font-bold text-gray-200 capitalize">
                {dominantEmotion}
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-gray-400 mb-1">Confidence</p>
            <p className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-teal-400 bg-clip-text text-transparent">
              {(confidence * 100).toFixed(1)}%
            </p>
          </div>
        </div>
      </div>

      {chartType === 'bar' ? (
        <div className="space-y-4">
          {emotionEntries.map(([emotion, value], index) => (
            <div key={emotion} className="space-y-2 animate-slide-in" style={{ animationDelay: `${index * 50}ms` }}>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2">
                  <span className="text-xl">{emotionEmojis[emotion]}</span>
                  <span className="font-medium text-gray-300 capitalize">
                    {emotion}
                  </span>
                </div>
                <span className="font-semibold text-gray-200">
                  {(value * 100).toFixed(1)}%
                </span>
              </div>
              <div className="relative h-8 bg-gray-700/50 rounded-full overflow-hidden backdrop-blur-sm">
                <div
                  className="absolute inset-y-0 left-0 rounded-full transition-all duration-1000 ease-out flex items-center justify-end px-3 shadow-lg"
                  style={{
                    width: `${(value / total) * 100}%`,
                    backgroundColor: emotionColors[emotion],
                    boxShadow: `0 0 20px ${emotionColors[emotion]}40`,
                  }}
                >
                  {value > 0.1 && (
                    <span className="text-xs font-bold text-gray-900">
                      {(value * 100).toFixed(1)}%
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center">
          <div className="relative w-64 h-64">
            <svg viewBox="0 0 200 200" className="transform -rotate-90">
              {(() => {
                let currentAngle = 0;
                return emotionEntries.map(([emotion, value]) => {
                  const percentage = value / total;
                  const angle = percentage * 360;
                  const startAngle = currentAngle;
                  currentAngle += angle;

                  const startRad = (startAngle * Math.PI) / 180;
                  const endRad = (currentAngle * Math.PI) / 180;

                  const x1 = 100 + 80 * Math.cos(startRad);
                  const y1 = 100 + 80 * Math.sin(startRad);
                  const x2 = 100 + 80 * Math.cos(endRad);
                  const y2 = 100 + 80 * Math.sin(endRad);

                  const largeArc = angle > 180 ? 1 : 0;

                  return (
                    <path
                      key={emotion}
                      d={`M 100 100 L ${x1} ${y1} A 80 80 0 ${largeArc} 1 ${x2} ${y2} Z`}
                      fill={emotionColors[emotion]}
                      className="transition-all duration-1000 hover:opacity-80 cursor-pointer"
                      style={{
                        filter: `drop-shadow(0 0 8px ${emotionColors[emotion]}60)`,
                      }}
                    />
                  );
                });
              })()}
              <circle cx="100" cy="100" r="50" fill="#1f2937" />
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6 w-full">
            {emotionEntries.map(([emotion, value]) => (
              <div
                key={emotion}
                className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-700/30 transition-colors"
              >
                <div
                  className="w-4 h-4 rounded-full flex-shrink-0 shadow-sm"
                  style={{ backgroundColor: emotionColors[emotion] }}
                />
                <span className="text-lg">{emotionEmojis[emotion]}</span>
                <span className="text-sm font-medium text-gray-300 capitalize flex-1">
                  {emotion}
                </span>
                <span className="text-sm font-semibold text-gray-200">
                  {(value * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
