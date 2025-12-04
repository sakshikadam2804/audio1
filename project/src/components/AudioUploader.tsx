import { useRef, useState } from 'react';
import { Upload, X, FileAudio, Loader2 } from 'lucide-react';

interface AudioUploaderProps {
  onFileSelect: (file: File) => void;
  isAnalyzing: boolean;
}

export function AudioUploader({ onFileSelect, isAnalyzing }: AudioUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (file: File | null) => {
    if (!file) return;

    const validTypes = ['audio/mpeg', 'audio/wav', 'audio/webm', 'audio/ogg', 'audio/mp3', 'audio/mp4'];
    if (!validTypes.some(type => file.type.includes(type.split('/')[1]))) {
      alert('Please upload a valid audio file (MP3, WAV, WebM, OGG)');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB');
      return;
    }

    setSelectedFile(file);
    onFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    handleFileChange(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const clearFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-gray-800/30 backdrop-blur-md rounded-2xl shadow-xl p-8 border border-gray-700/50">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
        className="hidden"
        disabled={isAnalyzing}
      />

      {!selectedFile ? (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !isAnalyzing && fileInputRef.current?.click()}
          className={`border-3 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-300 ${
            isDragging
              ? 'border-cyan-500 bg-cyan-500/10 scale-105 shadow-lg shadow-cyan-500/20'
              : 'border-gray-600 hover:border-cyan-500/50 hover:bg-gray-700/30'
          } ${isAnalyzing ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <div className="flex flex-col items-center space-y-4">
            <div className={`p-4 rounded-full transition-all duration-300 ${
              isDragging ? 'bg-cyan-500/20 scale-110' : 'bg-gray-700/50'
            }`}>
              <Upload className={`w-12 h-12 transition-colors ${
                isDragging ? 'text-cyan-400' : 'text-gray-400'
              }`} />
            </div>

            <div>
              <p className="text-lg font-semibold text-gray-200">
                Drop your audio file here
              </p>
              <p className="text-sm text-gray-400 mt-1">
                or click to browse
              </p>
            </div>

            <div className="text-xs text-gray-500">
              Supports MP3, WAV, WebM, OGG (Max 10MB)
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-cyan-500/10 to-teal-500/10 rounded-xl border border-cyan-500/30 backdrop-blur-sm">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-br from-cyan-500 to-teal-500 rounded-lg shadow-lg shadow-cyan-500/50">
                <FileAudio className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-200 truncate">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-gray-400">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>

            {!isAnalyzing && (
              <button
                onClick={clearFile}
                className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-red-400" />
              </button>
            )}
          </div>

          {isAnalyzing && (
            <div className="flex items-center justify-center space-x-2 text-cyan-400">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-sm font-medium">Analyzing audio...</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
