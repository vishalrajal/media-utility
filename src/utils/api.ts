// Use localhost for both web and Electron (backend runs locally)
const API_BASE_URL = 'http://localhost:5000';

/**
 * Check if backend is available
 */
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(3000), // 3 second timeout
    });
    return response.ok;
  } catch (error) {
    console.error('Backend health check failed:', error);
    return false;
  }
}

export interface ConversionResponse {
  success: boolean;
  jobId: string;
  downloadUrl: string;
  message: string;
  error?: string;
}

export interface ProgressData {
  progress: number;
  message: string;
  status: 'processing' | 'completed' | 'error' | 'cancelled';
}

/**
 * Convert video to audio
 */
export async function convertVideoToAudio(
  file: File,
  format: string,
  bitrate: number
): Promise<ConversionResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('format', format);
  formData.append('bitrate', bitrate.toString());

  try {
    const response = await fetch(`${API_BASE_URL}/convert/video-to-audio`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      let errorMessage = 'Conversion failed';
      try {
        const error = await response.json();
        errorMessage = error.error || errorMessage;
      } catch {
        errorMessage = `Server error: ${response.status} ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }

    return response.json();
  } catch (error) {
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new Error('Cannot connect to backend server. Please ensure the backend is running on http://localhost:5000');
    }
    throw error;
  }
}

/**
 * Convert video to video
 */
export async function convertVideoToVideo(
  file: File,
  format: string,
  quality: number
): Promise<ConversionResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('format', format);
  formData.append('quality', quality.toString());

  try {
    const response = await fetch(`${API_BASE_URL}/convert/video-to-video`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      let errorMessage = 'Conversion failed';
      try {
        const error = await response.json();
        errorMessage = error.error || errorMessage;
      } catch {
        errorMessage = `Server error: ${response.status} ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }

    return response.json();
  } catch (error) {
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new Error('Cannot connect to backend server. Please ensure the backend is running on http://localhost:5000');
    }
    throw error;
  }
}

/**
 * Convert audio to audio
 */
export async function convertAudioToAudio(
  file: File,
  format: string,
  bitrate: number
): Promise<ConversionResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('format', format);
  formData.append('bitrate', bitrate.toString());

  try {
    const response = await fetch(`${API_BASE_URL}/convert/audio-to-audio`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      let errorMessage = 'Conversion failed';
      try {
        const error = await response.json();
        errorMessage = error.error || errorMessage;
      } catch {
        errorMessage = `Server error: ${response.status} ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }

    return response.json();
  } catch (error) {
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new Error('Cannot connect to backend server. Please ensure the backend is running on http://localhost:5000');
    }
    throw error;
  }
}

/**
 * Compress video
 */
export async function compressVideo(
  file: File,
  preset: 'low' | 'medium' | 'high'
): Promise<ConversionResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('preset', preset);

  try {
    const response = await fetch(`${API_BASE_URL}/compress/video`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      let errorMessage = 'Compression failed';
      try {
        const error = await response.json();
        errorMessage = error.error || errorMessage;
      } catch {
        errorMessage = `Server error: ${response.status} ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }

    return response.json();
  } catch (error) {
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new Error('Cannot connect to backend server. Please ensure the backend is running on http://localhost:5000');
    }
    throw error;
  }
}

/**
 * Compress image
 */
export async function compressImage(
  file: File,
  quality: number
): Promise<ConversionResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('quality', quality.toString());

  try {
    const response = await fetch(`${API_BASE_URL}/compress/image`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      let errorMessage = 'Compression failed';
      try {
        const error = await response.json();
        errorMessage = error.error || errorMessage;
      } catch {
        errorMessage = `Server error: ${response.status} ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }

    return response.json();
  } catch (error) {
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      throw new Error('Cannot connect to backend server. Please ensure the backend is running on http://localhost:5000');
    }
    throw error;
  }
}

/**
 * Track progress using Server-Sent Events
 */
export function trackProgress(
  jobId: string,
  onProgress: (data: ProgressData) => void,
  onError?: (error: Error) => void,
  onComplete?: () => void
): () => void {
  const eventSource = new EventSource(`${API_BASE_URL}/progress/${jobId}`);

  eventSource.onmessage = (event) => {
    try {
      const data: ProgressData = JSON.parse(event.data);
      onProgress(data);

      if (data.status === 'completed') {
        eventSource.close();
        onComplete?.();
      } else if (data.status === 'error' || data.status === 'cancelled') {
        eventSource.close();
        if (data.status === 'cancelled') {
          // Don't treat cancellation as an error
          onComplete?.();
        } else {
          onError?.(new Error(data.message));
        }
      }
    } catch (error) {
      eventSource.close();
      onError?.(error as Error);
    }
  };

  eventSource.onerror = (error) => {
    eventSource.close();
    onError?.(new Error('Progress tracking connection failed'));
  };

  // Return cleanup function
  return () => {
    eventSource.close();
  };
}

/**
 * Download file from server
 */
export function downloadFile(downloadUrl: string, filename?: string) {
  const url = `${API_BASE_URL}${downloadUrl}`;
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || downloadUrl.split('/').pop() || 'download';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Cancel a conversion job
 */
export async function cancelConversion(jobId: string): Promise<{ success: boolean; message?: string; error?: string }> {
  const response = await fetch(`${API_BASE_URL}/cancel/${jobId}`, {
    method: 'POST',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to cancel conversion');
  }

  return response.json();
}

