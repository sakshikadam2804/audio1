# Voice Emotion Analyzer

A sophisticated web application that analyzes emotions in human voice using advanced audio processing and AI. Record your voice or upload audio files to get detailed emotional analysis with beautiful visualizations.

## Features

- **Voice Recording**: Record audio directly in the browser with live waveform visualization
- **Audio Upload**: Upload existing audio files (MP3, WAV, WebM, OGG)
- **Emotion Detection**: AI-powered analysis detecting 8 different emotions:
  - Joy 😊
  - Sadness 😢
  - Anger 😠
  - Fear 😨
  - Surprise 😲
  - Disgust 🤢
  - Neutral 😐
  - Excitement 🤩
- **Beautiful Visualizations**: View results in interactive bar charts or pie charts
- **History Tracking**: Keep track of all your analyses with playback functionality
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Storage**: Supabase Storage for audio files
- **Icons**: Lucide React

## Setup Instructions

### 1. Environment Variables

Create a `.env` file in the root directory with your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Setup

The database schema has already been created with the following:
- `emotion_analyses` table for storing analysis results
- `audio-files` storage bucket for audio files
- Row Level Security (RLS) policies for data access

### 4. Deploy Edge Function (Optional)

For production use, you can integrate a real emotion detection API like:
- Hume AI
- AssemblyAI
- Azure Cognitive Services
- IBM Watson Tone Analyzer

The edge function code is located in `supabase/functions/analyze-emotion/index.ts`

### 5. Run Development Server

```bash
npm run dev
```

### 6. Build for Production

```bash
npm run build
```

## How It Works

1. **Record or Upload**: Click the microphone button to record your voice, or drag and drop an audio file
2. **Analysis**: The audio is sent to the emotion detection engine which analyzes various features like:
   - Energy levels
   - Peak density
   - Zero-crossing rate
   - Frequency patterns
3. **Results**: View detailed emotion breakdowns with confidence scores
4. **History**: All analyses are saved and can be reviewed or replayed anytime

## Key Features Explained

### Audio Recording
- Real-time waveform visualization during recording
- Audio level meters
- One-click recording start/stop
- Automatic duration tracking

### Emotion Analysis
- Sophisticated algorithm analyzing audio characteristics
- Multiple emotion detection with confidence scores
- Dominant emotion identification
- Detailed breakdowns of all detected emotions

### Visualizations
- **Bar Chart**: Clear comparison of all emotion scores
- **Pie Chart**: Visual representation of emotion distribution
- Color-coded emotions for easy identification
- Smooth animations and transitions

### History Management
- Complete record of all analyses
- Playback functionality for recorded/uploaded audio
- Filter by recording type (recorded vs uploaded)
- Delete functionality with confirmation
- Timestamps and duration tracking

## Architecture

### Components
- `AudioRecorder`: Handles voice recording with waveform visualization
- `AudioUploader`: Manages audio file uploads with drag-and-drop
- `EmotionChart`: Displays emotion analysis in bar or pie chart format
- `HistoryView`: Shows past analyses with playback and management features

### Data Flow
1. Audio capture (recording or upload)
2. Audio file upload to Supabase Storage
3. Emotion analysis via edge function
4. Results saved to database
5. Real-time UI updates

## Customization

### Adding New Emotions
To add more emotions, update:
1. Edge function analysis logic
2. `emotionColors` and `emotionEmojis` objects in components
3. TypeScript interfaces in `src/lib/supabase.ts`

### Styling
The app uses Tailwind CSS for styling. Customize colors, spacing, and layout in:
- `tailwind.config.js` for theme customization
- Component files for specific styling

## Browser Support

- Chrome/Edge (recommended)
- Firefox
- Safari
- Any modern browser with Web Audio API support

## Security

- Row Level Security (RLS) enabled on all database tables
- Secure audio file storage with Supabase Storage
- No sensitive data exposed in client code
- CORS properly configured for edge functions

## Performance

- Optimized audio processing
- Efficient database queries
- Lazy loading of history items
- Smooth animations with GPU acceleration

## Future Enhancements

- User authentication and private analyses
- Emotion trend analysis over time
- Comparison of multiple recordings
- Export functionality (PDF reports, CSV data)
- Real-time emotion detection during recording
- Integration with external emotion detection APIs
- Multi-language support
- Voice pattern recognition
- Sentiment analysis reports

## License

MIT

## Support

For issues or questions, please open an issue on the repository.
