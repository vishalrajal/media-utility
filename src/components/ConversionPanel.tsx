import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';
import { ConversionMode } from '../types';
import FileDropzone from './FileDropzone';
import FormatSelector from './FormatSelector';
import QualitySlider from './QualitySlider';
import OutputPathSelector from './OutputPathSelector';
import ProgressBar from './ProgressBar';

interface ConversionPanelProps {
  mode: ConversionMode;
  onConvert: (settings: ConversionSettings) => void;
  isConverting: boolean;
  progress: number;
  isComplete: boolean;
  downloadUrl?: string | null;
  onDownload?: () => void;
  onCancel?: () => void;
  onConversionComplete?: () => void;
  backendConnected?: boolean | null;
}

interface ConversionSettings {
  inputFile: File | null;
  outputFormat: string;
  quality: number;
  outputPath: string;
}

interface ModeConfig {
  title: string;
  description: string;
  acceptedFormats: string;
  outputFormats: string[];
  qualityLabel: string;
  qualityUnit?: string;
}

const modeConfigs: Record<ConversionMode, ModeConfig> = {
  'video-to-audio': {
    title: 'Video to Audio Conversion',
    description: 'Extract audio from video files',
    acceptedFormats: 'video/*',
    outputFormats: ['mp3', 'wav', 'aac', 'flac', 'ogg'],
    qualityLabel: 'Audio Bitrate',
  },
  'video-to-video': {
    title: 'Video Format Conversion',
    description: 'Convert video files to different formats',
    acceptedFormats: 'video/*',
    outputFormats: ['mp4', 'mkv', 'avi', 'mov', 'webm'],
    qualityLabel: 'Video Quality',
  },
  'audio-to-audio': {
    title: 'Audio Format Conversion',
    description: 'Convert audio files between formats',
    acceptedFormats: 'audio/*',
    outputFormats: ['mp3', 'wav', 'aac', 'flac', 'ogg', 'm4a'],
    qualityLabel: 'Audio Bitrate',
  },
  'compress-video': {
    title: 'Video Compression',
    description: 'Reduce video file size while maintaining quality',
    acceptedFormats: 'video/*',
    outputFormats: ['mp4', 'mkv', 'webm'],
    qualityLabel: 'Compression Level',
  },
  'compress-image': {
    title: 'Image Compression',
    description: 'Optimize image file size',
    acceptedFormats: 'image/*',
    outputFormats: ['jpg', 'png', 'webp', 'avif'],
    qualityLabel: 'Image Quality',
  },
};

export default function ConversionPanel({
  mode,
  onConvert,
  isConverting,
  progress,
  isComplete,
  downloadUrl,
  onDownload,
  onCancel,
  onConversionComplete,
  backendConnected,
}: ConversionPanelProps) {
  const config = modeConfigs[mode];
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [outputFormat, setOutputFormat] = useState(config.outputFormats[0]);
  const [quality, setQuality] = useState(75);
  const [outputPath, setOutputPath] = useState('');
  const convertedFileRef = useRef<File | null>(null);

  // Track when a new file is selected and reset completion state
  useEffect(() => {
    if (selectedFile && selectedFile !== convertedFileRef.current) {
      // New file selected, reset completion state by calling onConversionComplete
      // This allows the parent to reset isComplete if needed
      if (convertedFileRef.current !== null) {
        onConversionComplete?.();
      }
    } else if (!selectedFile) {
      // File was cleared, reset the converted file reference
      convertedFileRef.current = null;
    }
  }, [selectedFile, onConversionComplete]);

  // Clear file when conversion completes, but only if it's the same file that was converted
  useEffect(() => {
    if (isComplete && selectedFile && selectedFile === convertedFileRef.current) {
      // Small delay to allow download to complete
      const timer = setTimeout(() => {
        // Double-check that the file hasn't changed before clearing
        if (selectedFile === convertedFileRef.current) {
          setSelectedFile(null);
          convertedFileRef.current = null;
          onConversionComplete?.();
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isComplete, selectedFile, onConversionComplete]);

  const handleConvert = () => {
    if (!selectedFile) return;

    // Track the file being converted
    convertedFileRef.current = selectedFile;

    onConvert({
      inputFile: selectedFile,
      outputFormat,
      quality,
      outputPath,
    });
  };

  return (
    <motion.div
      key={mode}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.2 }}
      className="h-full flex flex-col"
    >
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">{config.title}</h2>
        <p className="text-gray-400">{config.description}</p>
      </div>

      <div className="flex-1 space-y-6">
        <FileDropzone
          selectedFile={selectedFile}
          onFileSelect={setSelectedFile}
          acceptedFormats={config.acceptedFormats}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormatSelector
            label="Output Format"
            formats={config.outputFormats}
            selectedFormat={outputFormat}
            onFormatChange={setOutputFormat}
          />

          <QualitySlider
            label={config.qualityLabel}
            value={quality}
            min={1}
            max={100}
            onChange={setQuality}
            unit={config.qualityUnit}
          />
        </div>

        <OutputPathSelector path={outputPath} onPathChange={setOutputPath} />

        {backendConnected === false && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 text-center">
            <p className="text-red-400 text-sm font-medium">
              ⚠️ Backend server not connected
            </p>
            <p className="text-red-300 text-xs mt-1">
              Please start the backend server: <code className="bg-gray-800 px-2 py-1 rounded">cd backend && npm start</code>
            </p>
          </div>
        )}
        <button
          onClick={handleConvert}
          disabled={!selectedFile || isConverting || backendConnected === false}
          className={`w-full py-4 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all duration-200 ${
            !selectedFile || isConverting || backendConnected === false
              ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50'
          }`}
          title={backendConnected === false ? 'Backend server not connected' : ''}
        >
          <Play className="w-5 h-5" />
          {isConverting ? 'Converting...' : backendConnected === false ? 'Backend Not Connected' : 'Start Conversion'}
        </button>

        <ProgressBar
          progress={progress}
          isConverting={isConverting}
          isComplete={isComplete}
          downloadUrl={downloadUrl}
          onDownload={onDownload}
          onCancel={onCancel}
        />
      </div>
    </motion.div>
  );
}
