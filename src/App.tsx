import { useState, useRef, useEffect } from 'react';
import { ConversionMode, ConversionProgress } from './types';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ConversionPanel from './components/ConversionPanel';
import Footer from './components/Footer';
import {
  convertVideoToAudio,
  convertVideoToVideo,
  convertAudioToAudio,
  compressVideo,
  compressImage,
  trackProgress,
  downloadFile,
  cancelConversion,
  checkBackendHealth,
} from './utils/api';

interface ConversionSettings {
  inputFile: File | null;
  outputFormat: string;
  quality: number;
  outputPath: string;
}

function App() {
  const [selectedMode, setSelectedMode] = useState<ConversionMode>('video-to-audio');
  const [conversionProgress, setConversionProgress] = useState<ConversionProgress>({
    isConverting: false,
    progress: 0,
    status: 'Ready to convert',
  });
  const [isComplete, setIsComplete] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [currentJobId, setCurrentJobId] = useState<string | null>(null);
  const [backendConnected, setBackendConnected] = useState<boolean | null>(null);
  const progressCleanupRef = useRef<(() => void) | null>(null);

  // Check backend connection on mount
  useEffect(() => {
    const checkConnection = async () => {
      const isConnected = await checkBackendHealth();
      setBackendConnected(isConnected);
      
      if (!isConnected) {
        setConversionProgress({
          isConverting: false,
          progress: 0,
          status: '⚠️ Backend server not connected. Please start the backend server on http://localhost:5000',
        });
      }
    };

    checkConnection();
    // Check every 5 seconds
    const interval = setInterval(checkConnection, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleDownload = () => {
    if (downloadUrl) {
      downloadFile(downloadUrl);
    }
  };

  const handleCancel = async () => {
    if (!currentJobId) return;

    try {
      await cancelConversion(currentJobId);
      
      // Clean up progress tracker
      if (progressCleanupRef.current) {
        progressCleanupRef.current();
        progressCleanupRef.current = null;
      }

      setConversionProgress({
        isConverting: false,
        progress: 0,
        status: 'Conversion cancelled',
      });
      setIsComplete(false);
      setDownloadUrl(null);
      setCurrentJobId(null);
    } catch (error) {
      console.error('Cancel error:', error);
      setConversionProgress({
        isConverting: false,
        progress: 0,
        status: `Error: ${error instanceof Error ? error.message : 'Failed to cancel'}`,
      });
    }
  };

  const handleConversionComplete = () => {
    // Reset state after conversion completes and file is cleared
    setCurrentJobId(null);
    setDownloadUrl(null);
    setIsComplete(false);
  };

  const handleConvert = async (settings: ConversionSettings) => {
    if (!settings.inputFile) {
      setConversionProgress({
        isConverting: false,
        progress: 0,
        status: 'Error: No file selected',
      });
      return;
    }

    setIsComplete(false);
    setDownloadUrl(null);
    setConversionProgress({
      isConverting: true,
      progress: 0,
      status: `Uploading ${settings.inputFile.name}...`,
    });

    try {
      let response;
      const qualityNum = settings.quality;

      // Call appropriate API based on mode
      switch (selectedMode) {
        case 'video-to-audio':
          // Map quality (1-100) to bitrate (32-320)
          const bitrate = Math.round(32 + (qualityNum / 100) * (320 - 32));
          response = await convertVideoToAudio(
            settings.inputFile,
            settings.outputFormat,
            bitrate
          );
          break;

        case 'video-to-video':
          response = await convertVideoToVideo(
            settings.inputFile,
            settings.outputFormat,
            qualityNum
          );
          break;

        case 'audio-to-audio':
          const audioBitrate = Math.round(32 + (qualityNum / 100) * (320 - 32));
          response = await convertAudioToAudio(
            settings.inputFile,
            settings.outputFormat,
            audioBitrate
          );
          break;

        case 'compress-video':
          // Map quality (1-100) to preset (low, medium, high)
          let preset: 'low' | 'medium' | 'high' = 'medium';
          if (qualityNum <= 33) preset = 'low';
          else if (qualityNum <= 66) preset = 'medium';
          else preset = 'high';
          response = await compressVideo(settings.inputFile, preset);
          break;

        case 'compress-image':
          response = await compressImage(settings.inputFile, qualityNum);
          break;

        default:
          throw new Error('Unsupported conversion mode');
      }

      if (!response.success) {
        throw new Error(response.error || 'Conversion failed');
      }

      // Store download URL and job ID
      setDownloadUrl(response.downloadUrl);
      setCurrentJobId(response.jobId);

      // Start tracking progress
      setConversionProgress({
        isConverting: true,
        progress: 0,
        status: 'Conversion started...',
      });

      // Clean up any existing progress tracker
      if (progressCleanupRef.current) {
        progressCleanupRef.current();
      }

      // Track progress using SSE
      progressCleanupRef.current = trackProgress(
        response.jobId,
        (data) => {
          setConversionProgress({
            isConverting: data.status === 'processing',
            progress: data.progress,
            status: data.message,
          });

          if (data.status === 'completed') {
            setIsComplete(true);
            setCurrentJobId(null);
            // Automatically trigger download
            if (response.downloadUrl) {
              setTimeout(() => {
                downloadFile(response.downloadUrl);
              }, 500);
            }
          } else if (data.status === 'cancelled') {
            setIsComplete(false);
            setCurrentJobId(null);
            setDownloadUrl(null);
          }
        },
        (error) => {
          setConversionProgress({
            isConverting: false,
            progress: 0,
            status: `Error: ${error.message}`,
          });
          setIsComplete(false);
          setCurrentJobId(null);
        },
        () => {
          // On complete callback
          setIsComplete(true);
        }
      );
    } catch (error) {
      console.error('Conversion error:', error);
      setConversionProgress({
        isConverting: false,
        progress: 0,
        status: `Error: ${error instanceof Error ? error.message : 'Conversion failed'}`,
      });
      setIsComplete(false);
    }
  };

  return (
    <div className="h-screen bg-gray-950 flex flex-col overflow-hidden">
      <Header />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar selectedMode={selectedMode} onModeChange={setSelectedMode} />

        <main className="flex-1 p-8 overflow-y-auto">
          <ConversionPanel
            mode={selectedMode}
            onConvert={handleConvert}
            isConverting={conversionProgress.isConverting}
            progress={conversionProgress.progress}
            isComplete={isComplete}
            downloadUrl={downloadUrl}
            onDownload={handleDownload}
            onCancel={handleCancel}
            onConversionComplete={handleConversionComplete}
            backendConnected={backendConnected}
          />
        </main>
      </div>

      <Footer status={conversionProgress.status} />
    </div>
  );
}

export default App;
