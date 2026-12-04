import type { AIDifficulty, PlayerInputFrame } from '@edu-racing/shared';
import type { VehiclePhysicsState } from './physics.js';
import { sampleTrackAtPosition, type TrackLayout } from './trackLayout.js';

interface DifficultyProfile {
  throttleCap: number;
  lookAheadSteps: number;
  cornerSlowdownFactor: number;
  useNitroOnStraights: boolean;
}

const DIFFICULTY_PROFILES: Record<AIDifficulty, DifficultyProfile> = {
  beginner: { throttleCap: 0.62, lookAheadSteps: 6, cornerSlowdownFactor: 0.72, useNitroOnStraights: false },
  easy: { throttleCap: 0.74, lookAheadSteps: 6, cornerSlowdownFactor: 0.78, useNitroOnStraights: false },
  normal: { throttleCap: 0.86, lookAheadSteps: 7, cornerSlowdownFactor: 0.85, useNitroOnStraights: true },
  hard: { throttleCap: 0.94, lookAheadSteps: 8, cornerSlowdownFactor: 0.92, useNitroOnStraights: true },
  expert: { throttleCap: 1.0, lookAheadSteps: 9, cornerSlowdownFactor: 0.96, useNitroOnStraights: true }
};

function normalizeAngle(rad: number): number {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Pure steering/throttle AI opponent controller.
 * Follows track waypoints and overtakes with lane offsets—no teleportation or speed cheating.
 */
export function computeAIInput(
  aiState: VehiclePhysicsState,
  layout: TrackLayout,
  difficulty: AIDifficulty,
  laneOffset: number,
  seq: number,
  nearestOtherCarDistSq: number | null = null
): PlayerInputFrame {
  const profile = DIFFICULTY_PROFILES[difficulty];
  const sample = sampleTrackAtPosition(layout, aiState.position.x, aiState.position.z);
  const wpCount = layout.waypoints.length;
  const targetIdx = (sample.waypointIndex + profile.lookAheadSteps) % wpCount;
  const targetWp = layout.waypoints[targetIdx]!;

  // Dynamic lane shift if another vehicle is right ahead
  const overtakeShift = nearestOtherCarDistSq !== null && nearestOtherCarDistSq < 64 ? 3.5 : 0;
  const desiredLateral = Math.max(-5.5, Math.min(5.5, laneOffset + overtakeShift));

  const targetX = targetWp.x + targetWp.nx * desiredLateral;
  const targetZ = targetWp.z + targetWp.nz * desiredLateral;

  const desiredHeading = Math.atan2(targetX - aiState.position.x, targetZ - aiState.position.z);
  const headingError = normalizeAngle(desiredHeading - aiState.heading);

  const steer = Math.max(-1, Math.min(1, headingError / 0.55));
  const absAngle = Math.abs(headingError);

  let throttle = profile.throttleCap;
  let brake = 0;

  if (absAngle > 0.65 && aiState.speed > 24) {
    throttle = profile.throttleCap * 0.35;
    brake = 0.55;
  } else if (absAngle > 0.35) {
    throttle = profile.throttleCap * profile.cornerSlowdownFactor;
  }

  const nitro =
    profile.useNitroOnStraights &&
    absAngle < 0.12 &&
    aiState.nitro > 35 &&
    aiState.speed > 20;

  const drift = absAngle > 0.5 && aiState.speed > 25;

  return {
    seq,
    timestamp: seq * 16.67,
    throttle,
    brake,
    steer,
    nitro,
    drift,
    reset: false
  };
}
