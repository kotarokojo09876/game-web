import { describe, expect, it } from 'vitest';
import { getVehicleSpec } from '@edu-racing/shared';
import {
  FIXED_DT,
  advanceCheckpoint,
  createInitialVehicleState,
  createLapProgress,
  stepVehiclePhysics
} from './index.js';

describe('@edu-racing/game-engine physics & lap validation', () => {
  it('accelerates deterministically and respects top speed cap', () => {
    const spec = getVehicleSpec('thunder-gt', false);
    let state = createInitialVehicleState({ x: 0, y: 0, z: 0 }, 0, spec.stats);

    for (let i = 0; i < 600; i++) {
      state = stepVehiclePhysics(
        state,
        { seq: i, timestamp: i * 16.67, throttle: 1, brake: 0, steer: 0, nitro: false, drift: false, reset: false },
        spec.stats,
        FIXED_DT
      );
    }

    expect(state.speed).toBeCloseTo(spec.stats.topSpeed, 2);
    expect(state.position.z).toBeGreaterThan(0);
  });

  it('applies off-road slowdown cap and nitro drain', () => {
    const spec = getVehicleSpec('neon-falcon', false);
    let state = createInitialVehicleState({ x: 0, y: 0, z: 0 }, 0, spec.stats);

    for (let i = 0; i < 180; i++) {
      state = stepVehiclePhysics(
        state,
        { seq: i, timestamp: i * 16.67, throttle: 1, brake: 0, steer: 0, nitro: true, drift: false, reset: false },
        spec.stats,
        FIXED_DT,
        true
      );
    }

    expect(state.nitro).toBeLessThan(spec.stats.nitroCapacity);
    expect(state.speed).toBeLessThanOrEqual(spec.stats.topSpeed * 0.55 * 1.32 + 0.01);
  });

  it('rejects out-of-order checkpoints and completes race on sequential laps', () => {
    let progress = createLapProgress(2, 3);

    // Skipping checkpoint 0 should be rejected
    const skipped = advanceCheckpoint(progress, 1, 1000);
    expect(skipped.accepted).toBe(false);

    // Lap 1: CP 0, 1, 2
    for (let cp = 0; cp < 3; cp++) {
      const res = advanceCheckpoint(progress, cp, (cp + 1) * 1000);
      expect(res.accepted).toBe(true);
      progress = res.next;
    }
    expect(progress.currentLap).toBe(2);
    expect(progress.finished).toBe(false);

    // Lap 2: CP 0, 1, 2 -> Finish
    for (let cp = 0; cp < 3; cp++) {
      const res = advanceCheckpoint(progress, cp, 5000 + cp * 1000);
      progress = res.next;
      if (cp === 2) {
        expect(res.raceFinished).toBe(true);
        expect(progress.finished).toBe(true);
        expect(progress.finishTimeMs).toBe(7000);
      }
    }
  });
});
