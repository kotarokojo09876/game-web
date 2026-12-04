import { describe, expect, it } from 'vitest';
import {
  AssessmentRulesSchema,
  EQUAL_PERFORMANCE_STATS,
  TRACKS,
  VEHICLES,
  getTrackSpec,
  getVehicleSpec
} from './index.js';

describe('@edu-racing/shared contracts', () => {
  it('defines at least 8 original vehicles and 6 original tracks', () => {
    expect(VEHICLES.length).toBeGreaterThanOrEqual(8);
    expect(TRACKS.length).toBeGreaterThanOrEqual(6);
  });

  it('enforces Equal Performance Mode stats uniformly across all vehicles', () => {
    for (const vehicle of VEHICLES) {
      const equalized = getVehicleSpec(vehicle.id, true);
      expect(equalized.stats).toEqual(EQUAL_PERFORMANCE_STATS);
    }
  });

  it('resolves tracks cleanly', () => {
    const track = getTrackSpec('space-circuit');
    expect(track.name).toBe('Space Circuit');
    expect(track.checkpointCount).toBe(8);
  });

  it('validates AssessmentRules weight sum = 100%', () => {
    const valid = AssessmentRulesSchema.safeParse({
      academicWeight: 70,
      raceWeight: 30
    });
    expect(valid.success).toBe(true);

    const invalid = AssessmentRulesSchema.safeParse({
      academicWeight: 80,
      raceWeight: 30
    });
    expect(invalid.success).toBe(false);

    const academicOnly = AssessmentRulesSchema.safeParse({
      academicWeight: 100,
      raceWeight: 0,
      academicOnlyMode: true
    });
    expect(academicOnly.success).toBe(true);
  });
});
