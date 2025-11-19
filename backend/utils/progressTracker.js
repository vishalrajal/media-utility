/**
 * Progress Tracker for conversion jobs
 * Uses Map to store progress for each jobId
 */

const progressStore = new Map();
const commandStore = new Map(); // Store FFmpeg command references for cancellation

/**
 * Initialize progress for a job
 */
export function initProgress(jobId) {
  progressStore.set(jobId, {
    progress: 0,
    message: 'Initializing...',
    status: 'processing',
    startTime: Date.now()
  });
}

/**
 * Update progress for a job
 */
export function updateProgress(jobId, progress, message) {
  const current = progressStore.get(jobId);
  if (current) {
    current.progress = Math.min(100, Math.max(0, progress));
    current.message = message || current.message;
    current.status = progress >= 100 ? 'completed' : 'processing';
    if (progress >= 100) {
      current.endTime = Date.now();
    }
    progressStore.set(jobId, current);
  }
}

/**
 * Get current progress for a job
 */
export function getProgress(jobId) {
  return progressStore.get(jobId) || {
    progress: 0,
    message: 'Job not found',
    status: 'error'
  };
}

/**
 * Set error status for a job
 */
export function setError(jobId, errorMessage) {
  const current = progressStore.get(jobId);
  if (current) {
    current.progress = 0;
    current.message = errorMessage;
    current.status = 'error';
    current.endTime = Date.now();
    progressStore.set(jobId, current);
  } else {
    progressStore.set(jobId, {
      progress: 0,
      message: errorMessage,
      status: 'error',
      endTime: Date.now()
    });
  }
}

/**
 * Complete a job
 */
export function completeJob(jobId, message = 'Conversion completed') {
  updateProgress(jobId, 100, message);
}

/**
 * Clean up old jobs (optional - for memory management)
 */
export function cleanupOldJobs(maxAge = 3600000) { // 1 hour default
  const now = Date.now();
  for (const [jobId, data] of progressStore.entries()) {
    if (data.endTime && (now - data.endTime) > maxAge) {
      progressStore.delete(jobId);
    }
  }
}

/**
 * Delete a job from tracker
 */
export function deleteJob(jobId) {
  progressStore.delete(jobId);
  commandStore.delete(jobId);
}

/**
 * Store FFmpeg command reference for cancellation
 */
export function setCommand(jobId, command) {
  commandStore.set(jobId, command);
}

/**
 * Cancel a conversion job
 */
export function cancelJob(jobId) {
  const command = commandStore.get(jobId);
  if (command) {
    try {
      command.kill('SIGTERM');
      commandStore.delete(jobId);
    } catch (error) {
      console.error(`Error killing command for job ${jobId}:`, error);
    }
  }
  
  const current = progressStore.get(jobId);
  if (current && (current.status === 'processing' || current.status === 'initializing')) {
    current.status = 'cancelled';
    current.message = 'Conversion cancelled by user';
    current.endTime = Date.now();
    progressStore.set(jobId, current);
    return true;
  }
  return false;
}

/**
 * Get command reference for a job
 */
export function getCommand(jobId) {
  return commandStore.get(jobId);
}

