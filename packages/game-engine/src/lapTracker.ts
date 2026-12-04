export interface LapProgressState {
  currentLap: number;
  totalLaps: number;
  nextCheckpointIndex: number;
  checkpointCount: number;
  finished: boolean;
  finishTimeMs: number | null;
}

export function createLapProgress(totalLaps: number, checkpointCount: number): LapProgressState {
  return {
    currentLap: 1,
    totalLaps: Math.max(1, totalLaps),
    nextCheckpointIndex: 0,
    checkpointCount: Math.max(1, checkpointCount),
    finished: false,
    finishTimeMs: null
  };
}

/**
 * Validates sequential checkpoint traversal before counting a lap or finish.
 * Prevents lap-skipping exploits on both client and server.
 */
export function advanceCheckpoint(
  progress: LapProgressState,
  checkpointIndex: number,
  elapsedMs: number
): { next: LapProgressState; lapCompleted: boolean; raceFinished: boolean; accepted: boolean } {
  if (progress.finished) {
    return { next: progress, lapCompleted: false, raceFinished: false, accepted: false };
  }

  if (checkpointIndex !== progress.nextCheckpointIndex) {
    return { next: progress, lapCompleted: false, raceFinished: false, accepted: false };
  }

  const nextCp = progress.nextCheckpointIndex + 1;
  if (nextCp < progress.checkpointCount) {
    return {
      next: { ...progress, nextCheckpointIndex: nextCp },
      lapCompleted: false,
      raceFinished: false,
      accepted: true
    };
  }

  // Completed all checkpoints on this lap
  if (progress.currentLap >= progress.totalLaps) {
    return {
      next: {
        ...progress,
        nextCheckpointIndex: 0,
        finished: true,
        finishTimeMs: elapsedMs
      },
      lapCompleted: true,
      raceFinished: true,
      accepted: true
    };
  }

  return {
    next: {
      ...progress,
      currentLap: progress.currentLap + 1,
      nextCheckpointIndex: 0
    },
    lapCompleted: true,
    raceFinished: false,
    accepted: true
  };
}
