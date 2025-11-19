import { motion } from 'framer-motion';
import { CheckCircle2, Loader2, Download, X } from 'lucide-react';

interface ProgressBarProps {
  progress: number;
  isConverting: boolean;
  isComplete: boolean;
  downloadUrl?: string | null;
  onDownload?: () => void;
  onCancel?: () => void;
}

export default function ProgressBar({ 
  progress, 
  isConverting, 
  isComplete,
  downloadUrl,
  onDownload,
  onCancel
}: ProgressBarProps) {
  if (!isConverting && !isComplete) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-6"
    >
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {isComplete ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <span className="text-sm font-medium text-green-500">Conversion Complete!</span>
              </>
            ) : (
              <>
                <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                <span className="text-sm font-medium text-blue-500">Converting...</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-white">{progress}%</span>
            {isConverting && onCancel && (
              <button
                onClick={onCancel}
                className="flex items-center gap-2 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
            )}
            {isComplete && downloadUrl && (
              <button
                onClick={onDownload}
                className="flex items-center gap-2 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" />
                Download
              </button>
            )}
          </div>
        </div>

        <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
            className={`h-full rounded-full ${
              isComplete ? 'bg-green-500' : 'bg-blue-500'
            }`}
          />
        </div>
      </div>
    </motion.div>
  );
}
