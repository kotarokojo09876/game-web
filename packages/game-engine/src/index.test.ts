import { describe, expect, it } from 'vitest';
import { TRACKS, getVehicleSpec } from '@edu-racing/shared';
import {
  FIXED_DT,
  advanceCheckpoint,
  buildTrackLayout,
  computeAIInput,
  constrainToTrackBarrier,
  createInitialVehicleState,
  createLapProgress,
  getSpawnPose,
  resolveVehicleCollisions,
  sampleTrackAtPosition,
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

  it('builds valid closed layouts for all 6 tracks and detects off-road & barriers', () => {
    for (const track of TRACKS) {
      const layout = buildTrackLayout(track.id, track.checkpointCount);
      expect(layout.waypoints.length).toBeGreaterThan(50);
      expect(layout.checkpoints.length).toBe(track.checkpointCount);
      const spawn = getSpawnPose(layout, 0);
      const sample = sampleTrackAtPosition(layout, spawn.position.x, spawn.position.z);
      expect(sample.isOffRoad).toBe(false);
    }

    const neon = buildTrackLayout('neon-metropolis', 6);
    const wp = neon.waypoints[0]!;
    const outX = wp.x + wp.nx * 30;
    const outZ = wp.z + wp.nz * 30;
    const sample = sampleTrackAtPosition(neon, outX, outZ);
    expect(sample.isOffRoad).toBe(true);

    const spec = getVehicleSpec('thunder-gt');
    const state = createInitialVehicleState({ x: outX, y: 0, z: outZ }, 0, spec.stats);
    state.speed = 40;
    const constrained = constrainToTrackBarrier(
      state,
      wp.x,
      wp.z,
      wp.nx,
      wp.nz,
      sample.lateralOffset,
      neon.barrierHalfWidth
    );
    expect(constrained.hitBarrier).toBe(true);
    expect(constrained.state.speed).toBeLessThan(40);
  });

  it('resolves vehicle collisions and generates valid AI steering inputs', () => {
    const spec = getVehicleSpec('quantum-zx');
    const layout = buildTrackLayout('tropical-coast', 6);
    const spawn0 = getSpawnPose(layout, 0);
    const a = createInitialVehicleState(spawn0.position, spawn0.heading, spec.stats);
    const b = createInitialVehicleState({ ...spawn0.position, x: spawn0.position.x + 1 }, spawn0.heading, spec.stats);
    a.speed = 30;
    b.speed = 10;

    const impacts = resolveVehicleCollisions([a, b]);
    expect(impacts.length).toBe(1);
    const distAfter = Math.hypot(b.position.x - a.position.x, b.position.z - a.position.z);
    expect(distAfter).toBeGreaterThanOrEqual(3.2);

    const aiInput = computeAIInput(a, layout, 'normal', 0, 1);
    expect(aiInput.throttle).toBeGreaterThan(0);
    expect(aiInput.steer).toBeGreaterThanOrEqual(-1);
    expect(aiInput.steer).toBeLessThanOrEqual(1);
  });
});
