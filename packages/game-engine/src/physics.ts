import type { PlayerInputFrame, VehicleStats } from '@edu-racing/shared';

export const FIXED_DT = 1 / 60;
export const NITRO_SPEED_MULTIPLIER = 1.32;
export const NITRO_ACCEL_MULTIPLIER = 1.45;
export const NITRO_DRAIN_PER_SEC = 28;
export const NITRO_REGEN_PER_SEC = 4;
export const OFF_ROAD_SPEED_CAP_RATIO = 0.55;
export const REVERSE_MAX_SPEED = 14;

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface VehiclePhysicsState {
  position: Vec3;
  heading: number; // radians, 0 = +Z forward
  speed: number;   // signed m/s along heading
  lateralVelocity: number;
  nitro: number;   // 0..nitroCapacity
  isDrifting: boolean;
  isOffRoad: boolean;
  autopilotSafe: boolean; // true while answering a question safely
}

export function createInitialVehicleState(
  spawn: Vec3,
  heading: number,
  stats: VehicleStats
): VehiclePhysicsState {
  return {
    position: { ...spawn },
    heading,
    speed: 0,
    lateralVelocity: 0,
    nitro: stats.nitroCapacity,
    isDrifting: false,
    isOffRoad: false,
    autopilotSafe: false
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Deterministic fixed-timestep vehicle physics step.
 * Shared between client prediction and server-authoritative validation.
 */
export function stepVehiclePhysics(
  state: VehiclePhysicsState,
  input: PlayerInputFrame,
  stats: VehicleStats,
  dt: number = FIXED_DT,
  isOffRoad = false
): VehiclePhysicsState {
  const safeDt = clamp(dt, 0, 0.1);
  let speed = state.speed;
  let heading = state.heading;
  let nitro = state.nitro;
  let lateralVelocity = state.lateralVelocity;

  // Safe mode during quiz overlay smoothly slows vehicle without erratic drifting
  const throttle = state.autopilotSafe ? 0 : clamp(input.throttle, 0, 1);
  const brake = state.autopilotSafe ? 0.35 : clamp(input.brake, 0, 1);
  const steer = state.autopilotSafe ? 0 : clamp(input.steer, -1, 1);

  const nitroActive = !state.autopilotSafe && input.nitro && nitro > 0 && throttle > 0.1;
  if (nitroActive) {
    nitro = Math.max(0, nitro - NITRO_DRAIN_PER_SEC * safeDt);
  } else {
    nitro = Math.min(stats.nitroCapacity, nitro + NITRO_REGEN_PER_SEC * safeDt);
  }

  const maxForwardSpeed =
    stats.topSpeed *
    (nitroActive ? NITRO_SPEED_MULTIPLIER : 1) *
    (isOffRoad ? OFF_ROAD_SPEED_CAP_RATIO : 1);

  const effectiveAccel = stats.acceleration * (nitroActive ? NITRO_ACCEL_MULTIPLIER : 1);

  if (throttle > 0) {
    speed += throttle * effectiveAccel * safeDt;
  }

  if (brake > 0) {
    if (speed > 0.5) {
      speed -= brake * stats.braking * safeDt;
    } else {
      // Reverse gear
      speed -= brake * (stats.acceleration * 0.65) * safeDt;
    }
  }

  // Rolling resistance & aerodynamic drag
  if (throttle === 0 && brake === 0) {
    const drag = 4.5 + Math.abs(speed) * 0.12;
    if (Math.abs(speed) <= drag * safeDt) {
      speed = 0;
    } else {
      speed -= Math.sign(speed) * drag * safeDt;
    }
  }

  speed = clamp(speed, -REVERSE_MAX_SPEED, maxForwardSpeed);

  const speedFactor = clamp(Math.abs(speed) / 8, 0, 1);
  const isDrifting = !state.autopilotSafe && input.drift && Math.abs(speed) > 15 && Math.abs(steer) > 0.2;
  const turnRateBase = (stats.handling / 7.5) * 2.1;
  const turnDirection = speed >= -0.1 ? 1 : -1;
  const driftMultiplier = isDrifting ? 1.28 : 1.0;

  heading += steer * turnRateBase * speedFactor * turnDirection * driftMultiplier * safeDt;

  // Lateral slip modeling for drift feel
  const targetLateral = isDrifting ? steer * Math.abs(speed) * 0.18 : 0;
  lateralVelocity += (targetLateral - lateralVelocity) * Math.min(1, safeDt * (isDrifting ? 5 : 10));

  const forwardX = Math.sin(heading);
  const forwardZ = Math.cos(heading);
  const rightX = Math.cos(heading);
  const rightZ = -Math.sin(heading);

  const nextX = state.position.x + (forwardX * speed + rightX * lateralVelocity) * safeDt;
  const nextZ = state.position.z + (forwardZ * speed + rightZ * lateralVelocity) * safeDt;

  return {
    position: { x: nextX, y: state.position.y, z: nextZ },
    heading,
    speed,
    lateralVelocity,
    nitro,
    isDrifting,
    isOffRoad,
    autopilotSafe: state.autopilotSafe
  };
}

export interface BarrierConstraintResult {
  state: VehiclePhysicsState;
  hitBarrier: boolean;
}

/**
 * Keeps a vehicle inside the track barrier corridor and applies bounce/speed loss on impact.
 */
export function constrainToTrackBarrier(
  state: VehiclePhysicsState,
  centerX: number,
  centerZ: number,
  nx: number,
  nz: number,
  lateralOffset: number,
  barrierHalfWidth: number
): BarrierConstraintResult {
  const maxOffset = Math.max(1, barrierHalfWidth - 1.2);
  if (Math.abs(lateralOffset) <= maxOffset) {
    return { state, hitBarrier: false };
  }

  const clampedOffset = Math.sign(lateralOffset) * maxOffset;
  return {
    hitBarrier: true,
    state: {
      ...state,
      position: {
        x: centerX + nx * clampedOffset,
        y: state.position.y,
        z: centerZ + nz * clampedOffset
      },
      speed: state.speed * 0.65,
      lateralVelocity: -state.lateralVelocity * 0.35
    }
  };
}

/**
 * Resolves pairwise vehicle-to-vehicle circle collisions (radius ~1.6m) without tunneling.
 */
export function resolveVehicleCollisions(
  states: VehiclePhysicsState[],
  collisionRadius = 1.65
): Array<{ indexA: number; indexB: number }> {
  const impacts: Array<{ indexA: number; indexB: number }> = [];
  const minDist = collisionRadius * 2;
  const minDistSq = minDist * minDist;

  for (let i = 0; i < states.length; i++) {
    for (let j = i + 1; j < states.length; j++) {
      const a = states[i]!;
      const b = states[j]!;
      const dx = b.position.x - a.position.x;
      const dz = b.position.z - a.position.z;
      const distSq = dx * dx + dz * dz;

      if (distSq < minDistSq) {
        const dist = Math.sqrt(distSq) || 0.01;
        const overlap = (minDist - dist) * 0.5;
        const nx = dx / dist;
        const nz = dz / dist;

        a.position.x -= nx * overlap;
        a.position.z -= nz * overlap;
        b.position.x += nx * overlap;
        b.position.z += nz * overlap;

        // Slight momentum exchange
        const avgSpeed = (a.speed + b.speed) * 0.5;
        a.speed = a.speed * 0.7 + avgSpeed * 0.25;
        b.speed = b.speed * 0.7 + avgSpeed * 0.25;
        impacts.push({ indexA: i, indexB: j });
      }
    }
  }

  return impacts;
}
