import { z } from 'zod';

export const GraphicsQualitySchema = z.enum([
  'low',
  'medium',
  'high',
  'ultra',
  'auto'
]);
export type GraphicsQuality = z.infer<typeof GraphicsQualitySchema>;

export const VehicleIdSchema = z.enum([
  'thunder-gt',
  'neon-falcon',
  'crimson-racer',
  'shadow-x',
  'velocity-rs',
  'arctic-storm',
  'golden-vortex',
  'quantum-zx'
]);
export type VehicleId = z.infer<typeof VehicleIdSchema>;

export const TrackIdSchema = z.enum([
  'tropical-coast',
  'desert-velocity',
  'neon-metropolis',
  'alpine-rush',
  'jungle-expedition',
  'space-circuit'
]);
export type TrackId = z.infer<typeof TrackIdSchema>;

export const GameModeSchema = z.enum([
  'quick_race',
  'practice_race',
  'learning_race',
  'time_trial',
  'academic_challenge',
  'championship_series',
  'multiplayer',
  'classroom_championship',
  'team_championship',
  'inter_class_championship',
  'homework'
]);
export type GameMode = z.infer<typeof GameModeSchema>;

export const AIDifficultySchema = z.enum([
  'beginner',
  'easy',
  'normal',
  'hard',
  'expert'
]);
export type AIDifficulty = z.infer<typeof AIDifficultySchema>;

export interface VehicleStats {
  topSpeed: number;     // m/s
  acceleration: number; // m/s^2
  handling: number;     // rad/s turn rate factor (1..10 normalized)
  braking: number;      // m/s^2
  nitroCapacity: number;// 0..100
  weight: number;       // kg
}

export interface VehicleSpec {
  id: VehicleId;
  name: string;
  tagline: string;
  primaryColor: string;
  accentColor: string;
  stats: VehicleStats;
}

export interface TrackSpec {
  id: TrackId;
  name: string;
  biome: string;
  description: string;
  defaultLaps: number;
  lengthMeters: number;
  checkpointCount: number;
  skyColor: string;
  roadColor: string;
  accentColor: string;
}

export const PlayerInputFrameSchema = z.object({
  seq: z.number().int().nonnegative(),
  timestamp: z.number().nonnegative(),
  throttle: z.number().min(0).max(1),
  brake: z.number().min(0).max(1),
  steer: z.number().min(-1).max(1),
  nitro: z.boolean(),
  drift: z.boolean(),
  reset: z.boolean()
});

export type PlayerInputFrame = z.infer<typeof PlayerInputFrameSchema>;
