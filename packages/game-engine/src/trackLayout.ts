import type { TrackId } from '@edu-racing/shared';
import type { Vec3 } from './physics.js';

export interface TrackWaypoint {
  x: number;
  y: number;
  z: number;
  tx: number; // unit tangent x
  tz: number; // unit tangent z
  nx: number; // unit right normal x
  nz: number; // unit right normal z
  distance: number; // cumulative arc length from start
}

export interface TrackCheckpoint {
  index: number;
  x: number;
  y: number;
  z: number;
  tx: number;
  tz: number;
  radius: number;
}

export interface TrackLayout {
  id: TrackId;
  roadHalfWidth: number;
  barrierHalfWidth: number;
  totalLength: number;
  waypoints: readonly TrackWaypoint[];
  checkpoints: readonly TrackCheckpoint[];
}

interface ControlPoint {
  x: number;
  z: number;
}

const TRACK_CONTROL_POINTS: Record<TrackId, readonly ControlPoint[]> = {
  'tropical-coast': [
    { x: 0, z: 0 },
    { x: 0, z: 120 },
    { x: 75, z: 210 },
    { x: 185, z: 215 },
    { x: 240, z: 130 },
    { x: 185, z: 35 },
    { x: 225, z: -75 },
    { x: 155, z: -165 },
    { x: 40, z: -155 },
    { x: -10, z: -80 }
  ],
  'desert-velocity': [
    { x: 0, z: 0 },
    { x: 10, z: 135 },
    { x: 110, z: 220 },
    { x: 230, z: 180 },
    { x: 260, z: 60 },
    { x: 170, z: 5 },
    { x: 215, z: -115 },
    { x: 120, z: -195 },
    { x: 15, z: -140 }
  ],
  'neon-metropolis': [
    { x: 0, z: 0 },
    { x: 0, z: 150 },
    { x: 95, z: 240 },
    { x: 220, z: 240 },
    { x: 270, z: 120 },
    { x: 190, z: 20 },
    { x: 240, z: -90 },
    { x: 170, z: -190 },
    { x: 30, z: -190 },
    { x: -5, z: -95 }
  ],
  'alpine-rush': [
    { x: 0, z: 0 },
    { x: -20, z: 130 },
    { x: 65, z: 235 },
    { x: 195, z: 245 },
    { x: 275, z: 145 },
    { x: 210, z: 50 },
    { x: 265, z: -55 },
    { x: 185, z: -170 },
    { x: 55, z: -180 },
    { x: 5, z: -90 }
  ],
  'jungle-expedition': [
    { x: 0, z: 0 },
    { x: 25, z: 120 },
    { x: 115, z: 195 },
    { x: 215, z: 165 },
    { x: 235, z: 65 },
    { x: 155, z: -15 },
    { x: 200, z: -120 },
    { x: 105, z: -185 },
    { x: 10, z: -120 }
  ],
  'space-circuit': [
    { x: 0, z: 0 },
    { x: 0, z: 160 },
    { x: 115, z: 265 },
    { x: 250, z: 245 },
    { x: 300, z: 115 },
    { x: 215, z: 15 },
    { x: 260, z: -115 },
    { x: 170, z: -220 },
    { x: 25, z: -205 },
    { x: -10, z: -105 }
  ]
};

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

const layoutCache = new Map<TrackId, TrackLayout>();

export function buildTrackLayout(trackId: TrackId, checkpointCount = 6): TrackLayout {
  const cached = layoutCache.get(trackId);
  if (cached && cached.checkpoints.length === checkpointCount) {
    return cached;
  }

  const pts = TRACK_CONTROL_POINTS[trackId];
  const n = pts.length;
  const subdivisionsPerSegment = 16;
  const rawPoints: Array<{ x: number; z: number }> = [];

  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n]!;
    const p1 = pts[i]!;
    const p2 = pts[(i + 1) % n]!;
    const p3 = pts[(i + 2) % n]!;
    for (let s = 0; s < subdivisionsPerSegment; s++) {
      const t = s / subdivisionsPerSegment;
      rawPoints.push({
        x: catmullRom(p0.x, p1.x, p2.x, p3.x, t),
        z: catmullRom(p0.z, p1.z, p2.z, p3.z, t)
      });
    }
  }

  const totalSamples = rawPoints.length;
  const waypoints: TrackWaypoint[] = [];
  let cumulativeDist = 0;

  for (let i = 0; i < totalSamples; i++) {
    const curr = rawPoints[i]!;
    const next = rawPoints[(i + 1) % totalSamples]!;
    const prev = rawPoints[(i - 1 + totalSamples) % totalSamples]!;
    if (i > 0) {
      cumulativeDist += Math.hypot(curr.x - prev.x, curr.z - prev.z);
    }
    const dx = next.x - prev.x;
    const dz = next.z - prev.z;
    const len = Math.hypot(dx, dz) || 1;
    const tx = dx / len;
    const tz = dz / len;
    // Right-hand normal matching forward (sin(h), cos(h))
    const nx = tz;
    const nz = -tx;

    waypoints.push({
      x: curr.x,
      y: 0,
      z: curr.z,
      tx,
      tz,
      nx,
      nz,
      distance: cumulativeDist
    });
  }

  const last = rawPoints[totalSamples - 1]!;
  const first = rawPoints[0]!;
  const totalLength = cumulativeDist + Math.hypot(first.x - last.x, first.z - last.z);

  const checkpoints: TrackCheckpoint[] = [];
  const safeCount = Math.max(1, checkpointCount);
  for (let c = 0; c < safeCount; c++) {
    // Distribute checkpoints evenly; final checkpoint sits at start/finish (index 0)
    const wpIdx =
      c === safeCount - 1
        ? 0
        : Math.floor(((c + 1) / safeCount) * totalSamples) % totalSamples;
    const wp = waypoints[wpIdx]!;
    checkpoints.push({
      index: c,
      x: wp.x,
      y: wp.y,
      z: wp.z,
      tx: wp.tx,
      tz: wp.tz,
      radius: 13
    });
  }

  const layout: TrackLayout = {
    id: trackId,
    roadHalfWidth: 9.5,
    barrierHalfWidth: 14.5,
    totalLength,
    waypoints,
    checkpoints
  };

  layoutCache.set(trackId, layout);
  return layout;
}

export interface ClosestTrackSample {
  waypoint: TrackWaypoint;
  waypointIndex: number;
  lateralOffset: number; // signed distance along normal
  absLateralDistance: number;
  isOffRoad: boolean;
  tangentHeading: number;
}

export function sampleTrackAtPosition(layout: TrackLayout, x: number, z: number): ClosestTrackSample {
  let bestIdx = 0;
  let bestDistSq = Infinity;

  for (let i = 0; i < layout.waypoints.length; i++) {
    const wp = layout.waypoints[i]!;
    const dx = x - wp.x;
    const dz = z - wp.z;
    const dSq = dx * dx + dz * dz;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestIdx = i;
    }
  }

  const wp = layout.waypoints[bestIdx]!;
  const dx = x - wp.x;
  const dz = z - wp.z;
  const lateralOffset = dx * wp.nx + dz * wp.nz;
  const absLateralDistance = Math.hypot(dx, dz);

  return {
    waypoint: wp,
    waypointIndex: bestIdx,
    lateralOffset,
    absLateralDistance,
    isOffRoad: absLateralDistance > layout.roadHalfWidth,
    tangentHeading: Math.atan2(wp.tx, wp.tz)
  };
}

export function getSpawnPose(
  layout: TrackLayout,
  gridSlot: number
): { position: Vec3; heading: number } {
  const wpCount = layout.waypoints.length;
  const row = Math.floor(gridSlot / 2);
  const col = gridSlot % 2 === 0 ? -1 : 1;
  const wpIdx = (wpCount - 2 - row * 2 + wpCount) % wpCount;
  const wp = layout.waypoints[wpIdx]!;
  const lateral = col * 3.2;

  return {
    position: {
      x: wp.x + wp.nx * lateral,
      y: 0,
      z: wp.z + wp.nz * lateral
    },
    heading: Math.atan2(wp.tx, wp.tz)
  };
}
