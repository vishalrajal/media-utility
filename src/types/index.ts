export type ConversionMode =
  | 'video-to-audio'
  | 'video-to-video'
  | 'audio-to-audio'
  | 'compress-video'
  | 'compress-image';

export interface ConversionSettings {
  inputFile: File | null;
  outputFormat: string;
  quality: number;
  outputPath: string;
}

export interface ConversionProgress {
  isConverting: boolean;
  progress: number;
  status: string;
}
