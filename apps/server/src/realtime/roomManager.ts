import { randomBytes, randomUUID } from 'node:crypto';
import type { Server, Socket } from 'socket.io';
import {
  advanceCheckpoint,
  buildTrackLayout,
  constrainToTrackBarrier,
  createInitialVehicleState,
  createLapProgress,
  getSpawnPose,
  resolveVehicleCollisions,
  sampleTrackAtPosition,
  stepVehiclePhysics,
  type LapProgressState,
  type TrackLayout,
  type VehiclePhysicsState
} from '@edu-racing/game-engine';
import {
  calculateAcademicScore,
  calculateChampionshipScore,
  evaluateAnswer,
  normalizeRaceScore,
  sanitizeQuestionForPlayer,
  type AnswerEvaluationResult
} from '@edu-racing/question-engine';
import {
  getTrackSpec,
  getVehicleSpec,
  PlayerInputFrameSchema,
  QuestionAnswerSubmitSchema,
  RoomCreatePayloadSchema,
  RoomJoinPayloadSchema,
  RoomReadyPayloadSchema,
  SocketInputPayloadSchema,
  type AssessmentRules,
  type PlayerInputFrame,
  type QuestionPayload,
  type TrackId,
  type VehicleId
} from '@edu-racing/shared';
import type { PersistentStore } from '../store/persistentStore.js';

export interface RoomPlayerState {
  playerId: string;
  socketId: string;
  reconnectToken: string;
  userId: string | null;
  nickname: string;
  vehicleId: VehicleId;
  teamId: string | null;
  isHost: boolean;
  ready: boolean;
  connected: boolean;
  disconnectedAt: number | null;
  physics: VehiclePhysicsState;
  progress: LapProgressState;
  lastInput: PlayerInputFrame;
  lastInputSeq: number;
  lastInputAt: number;
  answers: Map<string, AnswerEvaluationResult & { responseTimeMs: number; submittedOptionId?: string }>;
  totalProgressScore: number;
  rank: number;
  academicScore: number;
  raceScore: number;
  championshipScore: number;
}

export interface MultiplayerRoomState {
  roomCode: string;
  hostSocketId: string;
  hostUserId: string | null;
  gameConfigId: string;
  classroomId: string | null;
  mode: 'multiplayer' | 'classroom_championship' | 'team_championship';
  trackId: TrackId;
  layout: TrackLayout;
  laps: number;
  maxPlayers: number;
  isPublic: boolean;
  isLocked: boolean;
  status: 'lobby' | 'countdown' | 'racing' | 'paused' | 'finished';
  assessmentRules: AssessmentRules;
  questionSnapshot: QuestionPayload[];
  players: Map<string, RoomPlayerState>; // keyed by playerId
  socketToPlayer: Map<string, string>;   // socketId -> playerId
  startedAt: number | null;
  elapsedMs: number;
  tickTimer: ReturnType<typeof setInterval> | null;
  sessionId: string;
  resultsPersisted: boolean;
}

const DEFAULT_RULES: AssessmentRules = {
  academicWeight: 70,
  raceWeight: 30,
  masteryThreshold: 75,
  randomizeQuestions: true,
  randomizeAnswers: true,
  showFeedback: true,
  showExplanation: true,
  equalPerformanceMode: true,
  academicOnlyMode: false
};

const IDLE_INPUT: PlayerInputFrame = {
  seq: 0,
  timestamp: 0,
  throttle: 0,
  brake: 0,
  steer: 0,
  nitro: false,
  drift: false,
  reset: false
};

export class RoomManager {
  private readonly rooms = new Map<string, MultiplayerRoomState>();

  constructor(
    private readonly io: Server,
    private readonly store: PersistentStore
  ) {}

  private generateRoomCode(): string {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += alphabet[randomBytes(1)[0]! % alphabet.length]!;
    }
    return this.rooms.has(code) ? this.generateRoomCode() : code;
  }

  getRoomCount(): number {
    return this.rooms.size;
  }

  getPublicRooms(): Array<{
    roomCode: string;
    mode: string;
    trackId: TrackId;
    playerCount: number;
    maxPlayers: number;
    status: string;
  }> {
    return Array.from(this.rooms.values())
      .filter((r) => r.isPublic && r.status === 'lobby' && !r.isLocked)
      .map((r) => ({
        roomCode: r.roomCode,
        mode: r.mode,
        trackId: r.trackId,
        playerCount: r.players.size,
        maxPlayers: r.maxPlayers,
        status: r.status
      }));
  }

  private emitRoomLobbyUpdate(room: MultiplayerRoomState): void {
    const players = Array.from(room.players.values()).map((p) => ({
      playerId: p.playerId,
      nickname: p.nickname,
      vehicleId: p.vehicleId,
      teamId: p.teamId,
      isHost: p.isHost,
      ready: p.ready,
      connected: p.connected,
      rank: p.rank,
      lap: p.progress.currentLap,
      academicScore: p.academicScore
    }));
    this.io.to(room.roomCode).emit('room:update', {
      roomCode: room.roomCode,
      status: room.status,
      mode: room.mode,
      trackId: room.trackId,
      laps: room.laps,
      maxPlayers: room.maxPlayers,
      isLocked: room.isLocked,
      isPublic: room.isPublic,
      players
    });
  }

  private buildSnapshot(room: MultiplayerRoomState) {
    const players = Array.from(room.players.values()).map((p) => ({
      id: p.playerId,
      n: p.nickname,
      v: p.vehicleId,
      x: Math.round(p.physics.position.x * 100) / 100,
      z: Math.round(p.physics.position.z * 100) / 100,
      h: Math.round(p.physics.heading * 1000) / 1000,
      s: Math.round(p.physics.speed * 100) / 100,
      ni: Math.round(p.physics.nitro),
      lap: p.progress.currentLap,
      cp: p.progress.nextCheckpointIndex,
      r: p.rank,
      fin: p.progress.finished,
      acad: p.academicScore
    }));
    return {
      roomCode: room.roomCode,
      elapsedMs: Math.round(room.elapsedMs),
      status: room.status,
      players
    };
  }

  private startSimulationLoop(room: MultiplayerRoomState): void {
    if (room.tickTimer) clearInterval(room.tickTimer);
    const TICK_MS = 50; // 20 Hz server-authoritative tick
    const SUB_STEPS = 3;
    const SUB_DT = TICK_MS / 1000 / SUB_STEPS; // 1/60s

    room.tickTimer = setInterval(() => {
      if (room.status !== 'racing') return;

      room.elapsedMs += TICK_MS;
      const racers = Array.from(room.players.values());

      for (let step = 0; step < SUB_STEPS; step++) {
        for (const p of racers) {
          const spec = getVehicleSpec(p.vehicleId, room.assessmentRules.equalPerformanceMode);
          const preSample = sampleTrackAtPosition(room.layout, p.physics.position.x, p.physics.position.z);
          const stepped = stepVehiclePhysics(p.physics, p.lastInput, spec.stats, SUB_DT, preSample.isOffRoad);
          const postSample = sampleTrackAtPosition(room.layout, stepped.position.x, stepped.position.z);
          const constrained = constrainToTrackBarrier(
            stepped,
            postSample.waypoint.x,
            postSample.waypoint.z,
            postSample.waypoint.nx,
            postSample.waypoint.nz,
            postSample.lateralOffset,
            room.layout.barrierHalfWidth
          );
          p.physics = constrained.state;

          const nextCp = p.progress.nextCheckpointIndex;
          const cp = room.layout.checkpoints[nextCp];
          if (cp) {
            const dist = Math.hypot(p.physics.position.x - cp.x, p.physics.position.z - cp.z);
            if (dist <= cp.radius) {
              const res = advanceCheckpoint(p.progress, nextCp, Math.round(room.elapsedMs));
              p.progress = res.next;
              if (res.accepted) {
                this.io.to(p.socketId).emit('player:checkpoint', {
                  checkpointIndex: nextCp,
                  lap: p.progress.currentLap,
                  lapCompleted: res.lapCompleted,
                  raceFinished: res.raceFinished
                });
                // Trigger next unsent question on checkpoint
                const nextQ = room.questionSnapshot[p.answers.size];
                if (nextQ && !p.progress.finished) {
                  this.io.to(p.socketId).emit('question:deliver', {
                    question: sanitizeQuestionForPlayer(nextQ),
                    index: p.answers.size + 1,
                    total: room.questionSnapshot.length
                  });
                }
              }
            }
          }

          p.totalProgressScore = p.progress.finished
            ? 1_000_000 - (p.progress.finishTimeMs ?? room.elapsedMs)
            : (p.progress.currentLap - 1) * room.layout.totalLength + postSample.waypoint.distance;
        }

        const states = racers.map((r) => r.physics);
        resolveVehicleCollisions(states);
        for (let i = 0; i < racers.length; i++) {
          racers[i]!.physics = states[i]!;
        }
      }

      // Compute rankings
      const sorted = [...racers].sort((a, b) => b.totalProgressScore - a.totalProgressScore);
      const totalAssignedWeight = room.questionSnapshot.reduce((s, q) => s + q.weight, 0);
      sorted.forEach((p, idx) => {
        p.rank = idx + 1;
        p.academicScore = calculateAcademicScore(Array.from(p.answers.values()), totalAssignedWeight);
        const completionRatio = Math.min(
          1,
          p.totalProgressScore / Math.max(1, room.laps * room.layout.totalLength)
        );
        p.raceScore = normalizeRaceScore(
          p.progress.finished ? p.rank : null,
          racers.length,
          completionRatio
        );
        p.championshipScore = calculateChampionshipScore(
          p.academicScore,
          p.raceScore,
          room.assessmentRules
        );
      });

      this.io.to(room.roomCode).emit('match:snapshot', this.buildSnapshot(room));

      // Auto-finish if every connected racer finished or race time exceeds 10 mins
      const connected = racers.filter((r) => r.connected);
      if (
        connected.length > 0 &&
        (connected.every((r) => r.progress.finished) || room.elapsedMs >= 600_000)
      ) {
        this.finalizeMatch(room);
      }
    }, TICK_MS);
  }

  private finalizeMatch(room: MultiplayerRoomState): void {
    if (room.status === 'finished') return;
    room.status = 'finished';
    if (room.tickTimer) {
      clearInterval(room.tickTimer);
      room.tickTimer = null;
    }

    const racers = Array.from(room.players.values()).sort(
      (a, b) => b.championshipScore - a.championshipScore
    );

    if (!room.resultsPersisted) {
      room.resultsPersisted = true;
      for (const p of racers) {
        const passed = p.academicScore >= room.assessmentRules.masteryThreshold;
        this.store.state.matchResults.push({
          id: randomUUID(),
          sessionId: room.sessionId,
          assignmentId: null,
          gameConfigId: room.gameConfigId,
          classroomId: room.classroomId,
          userId: p.userId,
          nickname: p.nickname,
          teamId: p.teamId,
          academicScore: p.academicScore,
          raceScore: p.raceScore,
          championshipScore: p.championshipScore,
          finishRank: p.rank,
          passedMastery: passed,
          answers: Array.from(p.answers.values()).map((a) => ({
            questionId: a.questionId,
            isCorrect: a.isCorrect,
            creditRatio: a.creditRatio,
            earnedWeight: a.earnedWeight,
            maxWeight: a.maxWeight,
            responseTimeMs: a.responseTimeMs,
            submittedOptionId: a.submittedOptionId
          })),
          recordedAt: new Date().toISOString()
        });
      }
      this.store.save();
    }

    // Team Championship fair average calculation
    const teamMap = new Map<string, { sum: number; count: number }>();
    for (const p of racers) {
      if (p.teamId) {
        const curr = teamMap.get(p.teamId) ?? { sum: 0, count: 0 };
        curr.sum += p.championshipScore;
        curr.count++;
        teamMap.set(p.teamId, curr);
      }
    }
    const teamStandings = Array.from(teamMap.entries())
      .map(([teamId, s]) => ({
        teamId,
        averageScore: Math.round((s.sum / Math.max(1, s.count)) * 100) / 100,
        memberCount: s.count
      }))
      .sort((a, b) => b.averageScore - a.averageScore);

    this.io.to(room.roomCode).emit('match:results', {
      roomCode: room.roomCode,
      sessionId: room.sessionId,
      teamStandings,
      results: racers.map((p, idx) => ({
        championshipRank: idx + 1,
        playerId: p.playerId,
        nickname: p.nickname,
        vehicleId: p.vehicleId,
        teamId: p.teamId,
        raceRank: p.rank,
        finishTimeMs: p.progress.finishTimeMs,
        academicScore: p.academicScore,
        raceScore: p.raceScore,
        championshipScore: p.championshipScore,
        passedMastery: p.academicScore >= room.assessmentRules.masteryThreshold
      }))
    });
  }

  attachHandlers(socket: Socket): void {
    socket.on('room:create', (rawPayload: unknown, ack?: (res: unknown) => void) => {
      const parsed = RoomCreatePayloadSchema.safeParse(rawPayload);
      if (!parsed.success) {
        ack?.({ ok: false, error: 'Invalid room creation payload.' });
        return;
      }

      const cfg =
        this.store.state.gameConfigs.find((g) => g.id === parsed.data.gameConfigId) ??
        this.store.state.gameConfigs[0];

      const trackId = parsed.data.trackId ?? cfg?.trackId ?? 'neon-metropolis';
      const trackSpec = getTrackSpec(trackId);
      const layout = buildTrackLayout(trackId, trackSpec.checkpointCount);
      const bank = this.store.state.questionBanks.find((b) => b.id === cfg?.questionBankId);
      const snapshot = (bank?.questions ?? []).slice(0, cfg?.questionCount ?? 10);
      const roomCode = this.generateRoomCode();

      const room: MultiplayerRoomState = {
        roomCode,
        hostSocketId: socket.id,
        hostUserId: null,
        gameConfigId: cfg?.id ?? 'default',
        classroomId: parsed.data.classroomId ?? null,
        mode: parsed.data.mode,
        trackId,
        layout,
        laps: parsed.data.laps ?? cfg?.laps ?? 2,
        maxPlayers: parsed.data.maxPlayers,
        isPublic: parsed.data.isPublic,
        isLocked: false,
        status: 'lobby',
        assessmentRules: cfg?.assessmentRules ?? DEFAULT_RULES,
        questionSnapshot: snapshot,
        players: new Map(),
        socketToPlayer: new Map(),
        startedAt: null,
        elapsedMs: 0,
        tickTimer: null,
        sessionId: randomUUID(),
        resultsPersisted: false
      };

      this.rooms.set(roomCode, room);
      socket.join(roomCode);
      ack?.({ ok: true, roomCode, trackId, laps: room.laps, mode: room.mode });
      this.emitRoomLobbyUpdate(room);
    });

    socket.on('room:join', (rawPayload: unknown, ack?: (res: unknown) => void) => {
      const parsed = RoomJoinPayloadSchema.safeParse(rawPayload);
      if (!parsed.success) {
        ack?.({ ok: false, error: 'Invalid room join data.' });
        return;
      }

      const room = this.rooms.get(parsed.data.roomCode);
      if (!room) {
        ack?.({ ok: false, error: 'Room tidak ditemukan.' });
        return;
      }
      if (room.isLocked) {
        ack?.({ ok: false, error: 'Room dikunci oleh host/guru.' });
        return;
      }
      if (room.status !== 'lobby') {
        ack?.({ ok: false, error: 'Pertandingan telah dimulai.' });
        return;
      }
      if (room.players.size >= room.maxPlayers) {
        ack?.({ ok: false, error: 'Room sudah penuh.' });
        return;
      }

      const gridSlot = room.players.size;
      const spawn = getSpawnPose(room.layout, gridSlot);
      const spec = getVehicleSpec(parsed.data.vehicleId, room.assessmentRules.equalPerformanceMode);
      const playerId = randomUUID();
      const reconnectToken = randomBytes(16).toString('hex');
      const isHost = room.players.size === 0 || room.hostSocketId === socket.id;

      const player: RoomPlayerState = {
        playerId,
        socketId: socket.id,
        reconnectToken,
        userId: null,
        nickname: parsed.data.nickname,
        vehicleId: parsed.data.vehicleId,
        teamId: null,
        isHost,
        ready: isHost,
        connected: true,
        disconnectedAt: null,
        physics: createInitialVehicleState(spawn.position, spawn.heading, spec.stats),
        progress: createLapProgress(room.laps, room.layout.checkpoints.length),
        lastInput: { ...IDLE_INPUT },
        lastInputSeq: -1,
        lastInputAt: 0,
        answers: new Map(),
        totalProgressScore: 0,
        rank: gridSlot + 1,
        academicScore: 0,
        raceScore: 0,
        championshipScore: 0
      };

      room.players.set(playerId, player);
      room.socketToPlayer.set(socket.id, playerId);
      socket.join(room.roomCode);

      ack?.({
        ok: true,
        roomCode: room.roomCode,
        playerId,
        reconnectToken,
        trackId: room.trackId,
        laps: room.laps,
        questionCount: room.questionSnapshot.length
      });
      this.emitRoomLobbyUpdate(room);
    });

    socket.on('room:ready', (rawPayload: unknown) => {
      const parsed = RoomReadyPayloadSchema.safeParse(rawPayload);
      if (!parsed.success) return;
      const room = this.rooms.get(parsed.data.roomCode);
      if (!room) return;
      const playerId = room.socketToPlayer.get(socket.id);
      if (!playerId) return;
      const player = room.players.get(playerId);
      if (!player) return;
      player.ready = parsed.data.ready;
      this.emitRoomLobbyUpdate(room);
    });

    socket.on('room:host_control', (rawPayload: unknown) => {
      if (typeof rawPayload !== 'object' || rawPayload === null) return;
      const payload = rawPayload as { roomCode?: string; action?: string; targetPlayerId?: string };
      const room = payload.roomCode ? this.rooms.get(payload.roomCode.toUpperCase()) : undefined;
      if (!room || room.hostSocketId !== socket.id) return;

      if (payload.action === 'lock') {
        room.isLocked = !room.isLocked;
        this.emitRoomLobbyUpdate(room);
      } else if (payload.action === 'kick' && payload.targetPlayerId) {
        const target = room.players.get(payload.targetPlayerId);
        if (target && !target.isHost) {
          room.players.delete(payload.targetPlayerId);
          room.socketToPlayer.delete(target.socketId);
          this.io.to(target.socketId).emit('room:kicked', { reason: 'Removed by host.' });
          this.emitRoomLobbyUpdate(room);
        }
      } else if (payload.action === 'pause' && room.status === 'racing') {
        room.status = 'paused';
        this.emitRoomLobbyUpdate(room);
      } else if (payload.action === 'resume' && room.status === 'paused') {
        room.status = 'racing';
        this.emitRoomLobbyUpdate(room);
      } else if (payload.action === 'end') {
        this.finalizeMatch(room);
      }
    });

    socket.on('match:start', (rawPayload: unknown, ack?: (res: unknown) => void) => {
      if (typeof rawPayload !== 'object' || rawPayload === null) return;
      const { roomCode } = rawPayload as { roomCode?: string };
      const room = roomCode ? this.rooms.get(roomCode.toUpperCase()) : undefined;
      if (!room) {
        ack?.({ ok: false, error: 'Room not found.' });
        return;
      }
      if (room.hostSocketId !== socket.id) {
        ack?.({ ok: false, error: 'Only the host can start the match.' });
        return;
      }
      if (room.status !== 'lobby') {
        ack?.({ ok: false, error: 'Match already started.' });
        return;
      }

      room.status = 'countdown';
      this.io.to(room.roomCode).emit('match:countdown', { seconds: 3, trackId: room.trackId, laps: room.laps });
      ack?.({ ok: true });

      setTimeout(() => {
        if (!this.rooms.has(room.roomCode)) return;
        room.status = 'racing';
        room.startedAt = Date.now();
        this.io.to(room.roomCode).emit('match:start', {
          roomCode: room.roomCode,
          trackId: room.trackId,
          laps: room.laps
        });
        // Deliver initial question for Checkpoint 1
        const firstQ = room.questionSnapshot[0];
        if (firstQ) {
          this.io.to(room.roomCode).emit('question:deliver', {
            question: sanitizeQuestionForPlayer(firstQ),
            index: 1,
            total: room.questionSnapshot.length
          });
        }
        this.startSimulationLoop(room);
      }, 3000);
    });

    socket.on('player:input', (rawPayload: unknown) => {
      const parsed = SocketInputPayloadSchema.safeParse(rawPayload);
      if (!parsed.success) return;
      const room = this.rooms.get(parsed.data.roomCode);
      if (!room || room.status !== 'racing') return;
      const playerId = room.socketToPlayer.get(socket.id);
      if (!playerId) return;
      const player = room.players.get(playerId);
      if (!player) return;

      const inputCheck = PlayerInputFrameSchema.safeParse(parsed.data.input);
      if (!inputCheck.success) return;
      // Sequence & rate-limit protection (reject out-of-order replay)
      if (inputCheck.data.seq <= player.lastInputSeq) return;
      player.lastInputSeq = inputCheck.data.seq;
      player.lastInputAt = Date.now();
      player.lastInput = inputCheck.data;

      if (inputCheck.data.reset) {
        const sample = sampleTrackAtPosition(room.layout, player.physics.position.x, player.physics.position.z);
        player.physics = {
          ...player.physics,
          position: { x: sample.waypoint.x, y: 0, z: sample.waypoint.z },
          heading: sample.tangentHeading,
          speed: 0,
          lateralVelocity: 0
        };
      }
    });

    socket.on('question:answer', (rawPayload: unknown, ack?: (res: unknown) => void) => {
      const parsed = QuestionAnswerSubmitSchema.safeParse(rawPayload);
      if (!parsed.success) {
        ack?.({ ok: false, error: 'Invalid answer payload.' });
        return;
      }
      const room = this.rooms.get(parsed.data.roomCode);
      if (!room) return;
      const playerId = room.socketToPlayer.get(socket.id);
      if (!playerId) return;
      const player = room.players.get(playerId);
      if (!player) return;

      // Prevent duplicate answers for the same question
      if (player.answers.has(parsed.data.questionId)) {
        ack?.({ ok: false, error: 'Question already answered.' });
        return;
      }

      const q = room.questionSnapshot.find((item) => item.id === parsed.data.questionId);
      if (!q) {
        ack?.({ ok: false, error: 'Question not found in match snapshot.' });
        return;
      }

      const evalRes = evaluateAnswer(q, parsed.data.answer);
      player.answers.set(q.id, {
        ...evalRes,
        responseTimeMs: parsed.data.responseTimeMs,
        submittedOptionId: typeof parsed.data.answer === 'string' ? parsed.data.answer : undefined
      });

      // Nitro reward on correct answer (does NOT alter academic score)
      if (evalRes.isCorrect) {
        const spec = getVehicleSpec(player.vehicleId, room.assessmentRules.equalPerformanceMode);
        player.physics.nitro = Math.min(spec.stats.nitroCapacity, player.physics.nitro + 30);
      }

      const feedback = {
        questionId: q.id,
        isCorrect: evalRes.isCorrect,
        creditRatio: evalRes.creditRatio,
        explanation: room.assessmentRules.showExplanation ? q.explanation : undefined,
        nitroBonus: evalRes.isCorrect ? 30 : 0
      };
      socket.emit('question:feedback', feedback);
      ack?.({ ok: true, ...feedback });
    });

    socket.on('player:reconnect', (rawPayload: unknown, ack?: (res: unknown) => void) => {
      if (typeof rawPayload !== 'object' || rawPayload === null) return;
      const { roomCode, playerId, reconnectToken } = rawPayload as {
        roomCode?: string;
        playerId?: string;
        reconnectToken?: string;
      };
      const room = roomCode ? this.rooms.get(roomCode.toUpperCase()) : undefined;
      if (!room || !playerId || !reconnectToken) {
        ack?.({ ok: false, error: 'Match session cannot be recovered.' });
        return;
      }
      const player = room.players.get(playerId);
      if (!player || player.reconnectToken !== reconnectToken) {
        ack?.({ ok: false, error: 'Invalid session recovery token.' });
        return;
      }

      room.socketToPlayer.delete(player.socketId);
      player.socketId = socket.id;
      player.connected = true;
      player.disconnectedAt = null;
      room.socketToPlayer.set(socket.id, player.playerId);
      socket.join(room.roomCode);

      ack?.({
        ok: true,
        roomCode: room.roomCode,
        status: room.status,
        trackId: room.trackId,
        laps: room.laps,
        academicScore: player.academicScore
      });
      this.emitRoomLobbyUpdate(room);
    });

    socket.on('disconnect', () => {
      for (const room of this.rooms.values()) {
        const playerId = room.socketToPlayer.get(socket.id);
        if (!playerId) continue;
        const player = room.players.get(playerId);
        if (player) {
          player.connected = false;
          player.disconnectedAt = Date.now();
          player.lastInput = { ...IDLE_INPUT };
          this.emitRoomLobbyUpdate(room);
        }
      }
    });
  }
}
