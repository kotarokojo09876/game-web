import { z } from 'zod';
import { PlayerInputFrameSchema, TrackIdSchema, VehicleIdSchema } from './racing.js';

export const ApiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.unknown().optional()
});
export type ApiError = z.infer<typeof ApiErrorSchema>;

export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: ApiError;
  timestamp: string;
}

export const RoomCreatePayloadSchema = z.object({
  gameConfigId: z.string().uuid().optional(),
  trackId: TrackIdSchema.default('neon-metropolis'),
  maxPlayers: z.number().int().min(2).max(60).default(40),
  laps: z.number().int().min(1).max(10).default(3),
  isPublic: z.boolean().default(false),
  classroomId: z.string().uuid().optional(),
  mode: z.enum(['multiplayer', 'classroom_championship', 'team_championship']).default('multiplayer')
});
export type RoomCreatePayload = z.infer<typeof RoomCreatePayloadSchema>;

export const RoomJoinPayloadSchema = z.object({
  roomCode: z.string().trim().min(4).max(12).toUpperCase(),
  nickname: z.string().trim().min(2).max(32),
  vehicleId: VehicleIdSchema.default('thunder-gt')
});
export type RoomJoinPayload = z.infer<typeof RoomJoinPayloadSchema>;

export const RoomReadyPayloadSchema = z.object({
  roomCode: z.string().trim().min(4).max(12).toUpperCase(),
  ready: z.boolean()
});

export const SocketInputPayloadSchema = z.object({
  roomCode: z.string().trim().min(4).max(12).toUpperCase(),
  input: PlayerInputFrameSchema
});

export const QuestionAnswerSubmitSchema = z.object({
  roomCode: z.string().trim().min(4).max(12).toUpperCase(),
  questionId: z.string().uuid(),
  answer: z.unknown(),
  responseTimeMs: z.number().int().nonnegative()
});
