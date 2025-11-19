import ffmpeg from 'fluent-ffmpeg';
import { getProgress, updateProgress, setError, setCommand } from './progressTracker.js';

/**
 * Configure FFmpeg path (if needed)
 * Uncomment and set path if FFmpeg is not in system PATH
 */
// ffmpeg.setFfmpegPath('/path/to/ffmpeg');
// ffmpeg.setFfprobePath('/path/to/ffprobe');

/**
 * Convert video to audio
 */
export function convertVideoToAudio(inputPath, outputPath, format, bitrate, jobId) {
  return new Promise((resolve, reject) => {
    const audioCodecMap = {
      'mp3': 'libmp3lame',
      'aac': 'aac',
      'wav': 'pcm_s16le',
      'flac': 'flac',
      'ogg': 'libvorbis'
    };

    const codec = audioCodecMap[format] || 'libmp3lame';
    
    let duration = null;
    let command = ffmpeg(inputPath)
      .audioCodec(codec)
      .audioBitrate(bitrate || 192)
      .noVideo()
      .outputOptions([
        '-threads 0'  // Use all available CPU cores for faster processing
      ])
      .format(format)
      .output(outputPath);

    // Get duration first for accurate progress
    ffmpeg.ffprobe(inputPath, (err, metadata) => {
      if (!err && metadata.format && metadata.format.duration) {
        duration = metadata.format.duration;
      }
    });

    // Store command reference for cancellation
    setCommand(jobId, command);

    // Progress tracking
    command.on('start', (commandLine) => {
      console.log('FFmpeg command:', commandLine);
      updateProgress(jobId, 5, 'Starting conversion...');
    });

    command.on('progress', (progress) => {
      if (progress.timemark) {
        const timeMatch = progress.timemark.match(/(\d+):(\d+):(\d+\.?\d*)/);
        if (timeMatch) {
          const hours = parseInt(timeMatch[1]);
          const minutes = parseInt(timeMatch[2]);
          const seconds = parseFloat(timeMatch[3]);
          const currentSeconds = hours * 3600 + minutes * 60 + seconds;
          
          let progressPercent = 5;
          if (duration && duration > 0) {
            // Calculate accurate progress based on duration
            progressPercent = Math.min(95, 5 + Math.round((currentSeconds / duration) * 90));
          } else {
            // Fallback estimation
            progressPercent = Math.min(95, 5 + Math.round(currentSeconds * 0.1));
          }
          
          updateProgress(jobId, progressPercent, 'Converting audio...');
        }
      }
    });

    command.on('end', () => {
      updateProgress(jobId, 100, 'Conversion completed');
      resolve(outputPath);
    });

    command.on('error', (err) => {
      console.error('FFmpeg error:', err);
      setError(jobId, `Conversion failed: ${err.message}`);
      reject(err);
    });

    command.run();
  });
}

/**
 * Convert audio to audio (transcode)
 */
export function convertAudioToAudio(inputPath, outputPath, format, bitrate, jobId) {
  return new Promise((resolve, reject) => {
    const audioCodecMap = {
      'mp3': 'libmp3lame',
      'aac': 'aac',
      'wav': 'pcm_s16le',
      'flac': 'flac',
      'ogg': 'libvorbis'
    };

    const codec = audioCodecMap[format] || 'libmp3lame';
    
    let command = ffmpeg(inputPath)
      .audioCodec(codec)
      .audioBitrate(bitrate || 192)
      .outputOptions([
        '-threads 0'  // Use all available CPU cores for faster processing
      ])
      .format(format)
      .output(outputPath);

    // Store command reference for cancellation
    setCommand(jobId, command);

    command.on('start', (commandLine) => {
      console.log('FFmpeg command:', commandLine);
      updateProgress(jobId, 5, 'Starting audio conversion...');
    });

    // Get duration first for accurate progress
    let duration = null;
    ffmpeg.ffprobe(inputPath, (err, metadata) => {
      if (!err && metadata.format && metadata.format.duration) {
        duration = metadata.format.duration;
      }
    });

    command.on('progress', (progress) => {
      if (progress.timemark) {
        const timeMatch = progress.timemark.match(/(\d+):(\d+):(\d+\.?\d*)/);
        if (timeMatch) {
          const hours = parseInt(timeMatch[1]);
          const minutes = parseInt(timeMatch[2]);
          const seconds = parseFloat(timeMatch[3]);
          const currentSeconds = hours * 3600 + minutes * 60 + seconds;
          
          let progressPercent = 5;
          if (duration && duration > 0) {
            progressPercent = Math.min(95, 5 + Math.round((currentSeconds / duration) * 90));
          } else {
            progressPercent = Math.min(95, 5 + Math.round(currentSeconds * 0.15));
          }
          
          updateProgress(jobId, progressPercent, 'Converting audio format...');
        }
      }
    });

    command.on('end', () => {
      updateProgress(jobId, 100, 'Audio conversion completed');
      resolve(outputPath);
    });

    command.on('error', (err) => {
      console.error('FFmpeg error:', err);
      setError(jobId, `Audio conversion failed: ${err.message}`);
      reject(err);
    });

    command.run();
  });
}

/**
 * Convert video to video (transcode)
 */
export function convertVideoToVideo(inputPath, outputPath, format, quality, jobId) {
  return new Promise((resolve, reject) => {
    // Map quality (1-100) to CRF (18-28) - lower CRF = higher quality
    // Quality 1-33: CRF 28 (lower quality, smaller file)
    // Quality 34-66: CRF 23 (medium quality)
    // Quality 67-100: CRF 18 (high quality, larger file)
    let crf = 28;
    if (quality > 66) crf = 18;
    else if (quality > 33) crf = 23;
    
    // Map quality to preset for speed
    let preset = 'faster';
    if (quality > 66) preset = 'fast';
    else if (quality <= 33) preset = 'veryfast';
    
    // Get duration first for accurate progress
    let duration = null;
    ffmpeg.ffprobe(inputPath, (err, metadata) => {
      if (!err && metadata.format && metadata.format.duration) {
        duration = metadata.format.duration;
      }
    });
    
    // Format mapping - FFmpeg format names
    const formatMap = {
      'mp4': 'mp4',
      'mkv': 'matroska',  // MKV container format name in FFmpeg
      'avi': 'avi',
      'mov': 'mov',
      'webm': 'webm'
    };
    
    const ffmpegFormat = formatMap[format.toLowerCase()] || 'mp4';
    
    // Format-specific codec and container settings
    const formatSettings = {
      'mp4': {
        videoCodec: 'libx264',
        audioCodec: 'aac',
        extraOptions: ['-movflags +faststart'] // Fast start for web playback
      },
      'mkv': {
        videoCodec: 'libx264',
        audioCodec: 'aac',
        extraOptions: []
      },
      'avi': {
        videoCodec: 'libx264',
        audioCodec: 'aac',
        extraOptions: []
      },
      'mov': {
        videoCodec: 'libx264',
        audioCodec: 'aac',
        extraOptions: ['-movflags +faststart']
      },
      'webm': {
        videoCodec: 'libvpx-vp9', // VP9 for WebM
        audioCodec: 'libopus',     // Opus for WebM
        extraOptions: [
          // VP9 uses different quality scale (0-63, lower is better)
          // Map our quality (1-100) to VP9 quality (63-0)
          `-crf ${Math.round(63 - (quality / 100) * 63)}`
        ],
        useCrf: false // VP9 uses -crf differently, handled in extraOptions
      }
    };
    
    const settings = formatSettings[format.toLowerCase()] || formatSettings['mp4'];
    
    // Build output options
    const outputOptions = [
      `-preset ${preset}`,
      '-threads 0',           // Use all available CPU cores
      '-pix_fmt yuv420p'      // Ensure compatibility
    ];
    
    // Add CRF (quality) - format-specific handling
    if (!settings.useCrf || settings.useCrf === undefined) {
      // For H.264 (MP4, MKV, AVI, MOV)
      outputOptions.push(`-crf ${crf}`);
    }
    // For WebM/VP9, CRF is handled in extraOptions
    
    // Add format-specific options
    if (settings.extraOptions && settings.extraOptions.length > 0) {
      outputOptions.push(...settings.extraOptions);
    }
    
    let command = ffmpeg(inputPath)
      .videoCodec(settings.videoCodec)
      .audioCodec(settings.audioCodec)
      .outputOptions(outputOptions)
      .format(ffmpegFormat)  // Use mapped format name
      .output(outputPath);

    // Store command reference for cancellation
    setCommand(jobId, command);

    command.on('start', (commandLine) => {
      console.log('FFmpeg command:', commandLine);
      updateProgress(jobId, 5, `Starting video conversion to ${format.toUpperCase()}...`);
    });

    command.on('progress', (progress) => {
      if (progress.timemark) {
        const timeMatch = progress.timemark.match(/(\d+):(\d+):(\d+\.?\d*)/);
        if (timeMatch) {
          const hours = parseInt(timeMatch[1]);
          const minutes = parseInt(timeMatch[2]);
          const seconds = parseFloat(timeMatch[3]);
          const currentSeconds = hours * 3600 + minutes * 60 + seconds;
          
          let progressPercent = 5;
          if (duration && duration > 0) {
            progressPercent = Math.min(95, 5 + Math.round((currentSeconds / duration) * 90));
          } else {
            progressPercent = Math.min(95, 5 + Math.round(currentSeconds * 0.1));
          }
          
          updateProgress(jobId, progressPercent, `Converting video to ${format.toUpperCase()}...`);
        }
      }
    });

    command.on('end', () => {
      updateProgress(jobId, 100, 'Video conversion completed');
      resolve(outputPath);
    });

    command.on('error', (err) => {
      console.error('FFmpeg error:', err);
      setError(jobId, `Video conversion failed: ${err.message}`);
      reject(err);
    });

    command.run();
  });
}

/**
 * Compress video with preset
 */
export function compressVideo(inputPath, outputPath, preset, jobId) {
  return new Promise((resolve, reject) => {
    // Preset configurations - optimized for speed
    const presetConfigs = {
      'low': {
        crf: 28,
        preset: 'veryfast',  // Changed from 'fast' to 'veryfast' for speed
        videoBitrate: '500k',
        tune: 'fastdecode'   // Optimize for fast decoding
      },
      'medium': {
        crf: 23,
        preset: 'faster',    // Changed from 'medium' to 'faster' for speed
        videoBitrate: '1000k',
        tune: 'fastdecode'
      },
      'high': {
        crf: 18,
        preset: 'fast',      // Changed from 'slow' to 'fast' for speed
        videoBitrate: '2000k',
        tune: 'fastdecode'
      }
    };

    const config = presetConfigs[preset] || presetConfigs['medium'];
    
    // Get duration first for accurate progress
    let duration = null;
    ffmpeg.ffprobe(inputPath, (err, metadata) => {
      if (!err && metadata.format && metadata.format.duration) {
        duration = metadata.format.duration;
      }
    });
    
    // Build output options with speed optimizations
    const outputOptions = [
      `-crf ${config.crf}`,
      `-preset ${config.preset}`,
      `-b:v ${config.videoBitrate}`,
      `-tune ${config.tune}`,
      '-threads 0',           // Use all available CPU cores
      '-movflags +faststart', // Enable fast start for web playback
      '-pix_fmt yuv420p'      // Ensure compatibility and faster encoding
    ];
    
    let command = ffmpeg(inputPath)
      .videoCodec('libx264')
      .audioCodec('aac')
      .outputOptions(outputOptions)
      .format('mp4')
      .output(outputPath);

    // Store command reference for cancellation
    setCommand(jobId, command);

    command.on('start', (commandLine) => {
      console.log('FFmpeg command:', commandLine);
      updateProgress(jobId, 5, `Starting video compression (${preset} quality)...`);
    });

    command.on('progress', (progress) => {
      if (progress.timemark) {
        const timeMatch = progress.timemark.match(/(\d+):(\d+):(\d+\.?\d*)/);
        if (timeMatch) {
          const hours = parseInt(timeMatch[1]);
          const minutes = parseInt(timeMatch[2]);
          const seconds = parseFloat(timeMatch[3]);
          const currentSeconds = hours * 3600 + minutes * 60 + seconds;
          
          let progressPercent = 5;
          if (duration && duration > 0) {
            progressPercent = Math.min(95, 5 + Math.round((currentSeconds / duration) * 90));
          } else {
            progressPercent = Math.min(95, 5 + Math.round(currentSeconds * 0.1));
          }
          
          updateProgress(jobId, progressPercent, 'Compressing video...');
        }
      }
    });

    command.on('end', () => {
      updateProgress(jobId, 100, 'Video compression completed');
      resolve(outputPath);
    });

    command.on('error', (err) => {
      console.error('FFmpeg error:', err);
      setError(jobId, `Video compression failed: ${err.message}`);
      reject(err);
    });

    command.run();
  });
}

/**
 * Get video/audio duration for better progress tracking
 */
export function getMediaDuration(inputPath) {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(inputPath, (err, metadata) => {
      if (err) {
        reject(err);
      } else {
        const duration = metadata.format.duration;
        resolve(duration);
      }
    });
  });
}

