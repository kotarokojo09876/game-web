import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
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
  stepVehiclePhysics,
  type LapProgressState,
  type VehiclePhysicsState
} from '@edu-racing/game-engine';
import {
  VEHICLES,
  getTrackSpec,
  getVehicleSpec,
  type AIDifficulty,
  type GameMode,
  type PlayerInputFrame,
  type QuestionPayload,
  type QuizMechanism,
  type TrackId,
  type VehicleId
} from '@edu-racing/shared';
import { soundEngine } from '../audio/soundEngine.js';
import { QuestionRenderer } from '../components/QuestionRenderer.js';
import { useSettingsStore } from '../store/useSettingsStore.js';
import { buildTrackScene } from './TrackSceneBuilder.js';
import { TouchControlsOverlay, type ActiveControlsState } from './TouchControlsOverlay.js';
import { buildVehicleMesh, type VehicleVisualRig } from './VehicleMeshFactory.js';

export interface RaceRacerSummary {
  id: string;
  name: string;
  isPlayer: boolean;
  vehicleName: string;
  rank: number;
  lap: number;
  finished: boolean;
  finishTimeMs: number | null;
}

export interface SubmittedSoloAnswer {
  questionId: string;
  answer: unknown;
  responseTimeMs: number;
}

export interface SoloEvaluationSummary {
  academicScore: number;
  raceScore: number;
  championshipScore: number;
  passedMastery: boolean;
  certificateCode: string | null;
}

export interface RacingCanvasProps {
  mode: GameMode;
  trackId: TrackId;
  vehicleId: VehicleId;
  laps: number;
  aiCount: number;
  aiDifficulty: AIDifficulty;
  equalPerformanceMode: boolean;
  questions?: QuestionPayload[];
  quizMechanism?: QuizMechanism;
  gameConfigId?: string;
  assignmentId?: string | null;
  onExit: () => void;
}

interface RacerRuntime {
  id: string;
  name: string;
  isPlayer: boolean;
  vehicleName: string;
  stats: ReturnType<typeof getVehicleSpec>['stats'];
  physics: VehiclePhysicsState;
  progress: LapProgressState;
  rig: VehicleVisualRig;
  laneOffset: number;
  totalProgressScore: number;
}

function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function RacingCanvas({
  mode,
  trackId,
  vehicleId,
  laps,
  aiCount,
  aiDifficulty,
  equalPerformanceMode,
  questions = [],
  quizMechanism = 'checkpoint_challenge',
  gameConfigId,
  assignmentId = null,
  onExit
}: RacingCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const {
    graphicsQuality,
    autoAccelerate,
    assistedSteering,
    customPaintColor,
    customAccentColor,
    buttonScale
  } = useSettingsStore();

  const isAcademicOnly = mode === 'academic_challenge' || quizMechanism === 'academic_only';
  const [webglSupported] = useState(() => isWebGLAvailable());
  const [countdownText, setCountdownText] = useState<string>('3');
  const [paused, setPaused] = useState(false);
  const [finishedResults, setFinishedResults] = useState<RaceRacerSummary[] | null>(null);
  const [evalSummary, setEvalSummary] = useState<SoloEvaluationSummary | null>(null);
  const [restartNonce, setRestartNonce] = useState(0);

  // Active in-race question state
  const [activeQuestionIdx, setActiveQuestionIdx] = useState<number | null>(null);
  const [questionOpenedAt, setQuestionOpenedAt] = useState<number>(0);
  const answersRef = useRef<SubmittedSoloAnswer[]>([]);
  const activeQuestionIdxRef = useRef<number | null>(null);
  activeQuestionIdxRef.current = activeQuestionIdx;

  const [hud, setHud] = useState({
    speedKmh: 0,
    nitroPct: 100,
    lap: 1,
    nextCheckpoint: 1,
    totalCheckpoints: 6,
    rank: 1,
    totalRacers: 1 + aiCount,
    elapsedMs: 0,
    isOffRoad: false,
    playerX: 0,
    playerZ: 0,
    answeredCount: 0
  });

  const keysRef = useRef<Set<string>>(new Set());
  const touchRef = useRef<ActiveControlsState>({
    left: false,
    right: false,
    gas: false,
    brake: false,
    nitro: false
  });
  const resetRequestedRef = useRef(false);
  const nitroRewardRef = useRef(0);
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  const trackSpec = useMemo(() => getTrackSpec(trackId), [trackId]);
  const layout = useMemo(
    () => buildTrackLayout(trackId, trackSpec.checkpointCount),
    [trackId, trackSpec.checkpointCount]
  );

  const minimapPath = useMemo(() => {
    const xs = layout.waypoints.map((w) => w.x);
    const zs = layout.waypoints.map((w) => w.z);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minZ = Math.min(...zs);
    const maxZ = Math.max(...zs);
    const span = Math.max(maxX - minX, maxZ - minZ, 1);
    const project = (x: number, z: number) => ({
      px: 10 + ((x - minX) / span) * 100,
      py: 10 + ((z - minZ) / span) * 100
    });
    const d = layout.waypoints
      .filter((_, idx) => idx % 3 === 0)
      .map((w, idx) => {
        const { px, py } = project(w.x, w.z);
        return `${idx === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`;
      })
      .join(' ');
    return { d: `${d} Z`, project };
  }, [layout]);

  const handleTouchChange = useCallback((state: ActiveControlsState) => {
    touchRef.current = state;
  }, []);

  const triggerReset = useCallback(() => {
    resetRequestedRef.current = true;
  }, []);

  const submitResultsToServer = useCallback(
    async (rank: number | null, totalRacers: number, completionRatio: number) => {
      if (!gameConfigId || answersRef.current.length === 0) return;
      try {
        const res = await fetch('/api/v1/solo/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            gameConfigId,
            assignmentId,
            nickname: 'Pemain Solo',
            finishRank: rank,
            totalRacers,
            completionRatio,
            idempotencyKey: `${gameConfigId}-${restartNonce}-${Date.now()}`,
            answers: answersRef.current
          })
        });
        const json = (await res.json()) as { ok: boolean; data?: SoloEvaluationSummary };
        if (json.ok && json.data) {
          setEvalSummary(json.data);
        }
      } catch {
        // Offline mode: keep race finish display graceful
      }
    },
    [gameConfigId, assignmentId, restartNonce]
  );

  const handleAnswerSubmit = useCallback(
    (answer: unknown) => {
      if (activeQuestionIdx === null) return;
      const q = questions[activeQuestionIdx];
      if (!q) {
        setActiveQuestionIdx(null);
        return;
      }

      const elapsed = Math.max(0, Math.round(performance.now() - questionOpenedAt));
      answersRef.current.push({
        questionId: q.id,
        answer,
        responseTimeMs: elapsed
      });

      // Grant nitro boost when answering (full server verification runs on submit)
      nitroRewardRef.current += 35;
      soundEngine.playCheckpoint();

      // In Academic Only mode, immediately advance to next question until done
      if (isAcademicOnly) {
        if (activeQuestionIdx + 1 < questions.length) {
          setActiveQuestionIdx(activeQuestionIdx + 1);
          setQuestionOpenedAt(performance.now());
        } else {
          setActiveQuestionIdx(null);
          soundEngine.playVictory();
          setFinishedResults([
            {
              id: 'player',
              name: 'You',
              isPlayer: true,
              vehicleName: getVehicleSpec(vehicleId, equalPerformanceMode).name,
              rank: 1,
              lap: 1,
              finished: true,
              finishTimeMs: elapsed
            }
          ]);
          void submitResultsToServer(1, 1, 1);
        }
      } else {
        setActiveQuestionIdx(null);
      }
    },
    [
      activeQuestionIdx,
      questions,
      questionOpenedAt,
      isAcademicOnly,
      vehicleId,
      equalPerformanceMode,
      submitResultsToServer
    ]
  );

  // Start immediately in Academic Only Mode
  useEffect(() => {
    answersRef.current = [];
    setEvalSummary(null);
    if (isAcademicOnly && questions.length > 0) {
      setActiveQuestionIdx(0);
      setQuestionOpenedAt(performance.now());
    } else {
      setActiveQuestionIdx(null);
    }
  }, [isAcademicOnly, questions, restartNonce]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeQuestionIdxRef.current !== null) return;
      if (e.key === 'Escape') {
        setPaused((p) => !p);
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        resetRequestedRef.current = true;
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      keysRef.current.add(e.key.toLowerCase());
    };
    const onKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());
    const clearKeys = () => keysRef.current.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
    };
  }, []);

  useEffect(() => {
    if (!webglSupported || isAcademicOnly) return;
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(trackSpec.skyColor);
    scene.fog = new THREE.FogExp2(trackSpec.skyColor, graphicsQuality === 'low' ? 0.0022 : 0.0014);

    const camera = new THREE.PerspectiveCamera(
      68,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.5,
      900
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: graphicsQuality !== 'low',
      powerPreference: 'high-performance'
    });
    const maxDpr = graphicsQuality === 'low' ? 1 : graphicsQuality === 'medium' ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = graphicsQuality !== 'low';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 1.05);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffffff, 1.45);
    sun.position.set(120, 180, 90);
    if (graphicsQuality !== 'low') {
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
    }
    scene.add(sun);

    const builtTrack = buildTrackScene(trackSpec, layout, graphicsQuality);
    scene.add(builtTrack.group);

    const particleCount = graphicsQuality === 'low' ? 40 : 100;
    const pGeo = new THREE.SphereGeometry(0.32, 6, 6);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.55 });
    const particles: Array<{ mesh: THREE.Mesh; life: number; vx: number; vy: number; vz: number }> = [];
    for (let i = 0; i < particleCount; i++) {
      const m = new THREE.Mesh(pGeo, pMat);
      m.visible = false;
      scene.add(m);
      particles.push({ mesh: m, life: 0, vx: 0, vy: 0, vz: 0 });
    }
    let nextParticleIdx = 0;
    const spawnParticle = (x: number, y: number, z: number, vx: number, vy: number, vz: number) => {
      const p = particles[nextParticleIdx]!;
      nextParticleIdx = (nextParticleIdx + 1) % particleCount;
      p.mesh.position.set(x, y, z);
      p.mesh.scale.setScalar(1);
      p.mesh.visible = true;
      p.life = 0.45;
      p.vx = vx;
      p.vy = vy;
      p.vz = vz;
    };

    const racers: RacerRuntime[] = [];
    const baseSpec = getVehicleSpec(vehicleId, equalPerformanceMode);
    const playerSpec = {
      ...baseSpec,
      primaryColor: customPaintColor ?? baseSpec.primaryColor,
      accentColor: customAccentColor ?? baseSpec.accentColor
    };
    const playerSpawn = getSpawnPose(layout, 0);
    const playerRig = buildVehicleMesh(playerSpec, graphicsQuality !== 'low');
    scene.add(playerRig.root);

    racers.push({
      id: 'player',
      name: 'You',
      isPlayer: true,
      vehicleName: playerSpec.name,
      stats: playerSpec.stats,
      physics: createInitialVehicleState(playerSpawn.position, playerSpawn.heading, playerSpec.stats),
      progress: createLapProgress(laps, layout.checkpoints.length),
      rig: playerRig,
      laneOffset: 0,
      totalProgressScore: 0
    });

    const otherVehicles = VEHICLES.filter((v) => v.id !== vehicleId);
    for (let i = 0; i < aiCount; i++) {
      const aiBase = otherVehicles[i % otherVehicles.length]!;
      const aiSpec = getVehicleSpec(aiBase.id, equalPerformanceMode);
      const spawn = getSpawnPose(layout, i + 1);
      const rig = buildVehicleMesh(aiSpec, graphicsQuality !== 'low');
      scene.add(rig.root);
      racers.push({
        id: `ai-${i + 1}`,
        name: `Bot ${aiSpec.name}`,
        isPlayer: false,
        vehicleName: aiSpec.name,
        stats: aiSpec.stats,
        physics: createInitialVehicleState(spawn.position, spawn.heading, aiSpec.stats),
        progress: createLapProgress(laps, layout.checkpoints.length),
        rig,
        laneOffset: ((i % 3) - 1) * 3.0,
        totalProgressScore: 0
      });
    }

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const camPos = new THREE.Vector3(
      playerSpawn.position.x - Math.sin(playerSpawn.heading) * 11,
      5.2,
      playerSpawn.position.z - Math.cos(playerSpawn.heading) * 11
    );
    camera.position.copy(camPos);

    let lastTime = performance.now();
    let accumulator = 0;
    let countdownSec = 3.2;
    let lastBeepStage = 4;
    let raceElapsedMs = 0;
    let seq = 0;
    let raceCompleted = false;
    let hudTick = 0;
    let rafId = 0;

    setFinishedResults(null);
    setCountdownText('3');

    const stepSimulation = (dt: number) => {
      if (countdownSec > 0) {
        countdownSec -= dt;
        const stage = countdownSec > 2.1 ? 3 : countdownSec > 1.1 ? 2 : countdownSec > 0.1 ? 1 : 0;
        if (stage !== lastBeepStage) {
          lastBeepStage = stage;
          if (stage === 0) {
            setCountdownText('GO!');
            soundEngine.playCountdown(true);
          } else {
            setCountdownText(String(stage));
            soundEngine.playCountdown(false);
          }
        }
        return;
      }
      if (countdownSec > -0.75) {
        countdownSec -= dt;
        if (countdownSec <= -0.75) setCountdownText('');
      }

      raceElapsedMs += dt * 1000;
      seq++;

      const player = racers[0]!;
      player.physics.autopilotSafe = activeQuestionIdxRef.current !== null;

      if (nitroRewardRef.current > 0) {
        player.physics.nitro = Math.min(
          player.stats.nitroCapacity,
          player.physics.nitro + nitroRewardRef.current
        );
        nitroRewardRef.current = 0;
      }

      if (resetRequestedRef.current) {
        resetRequestedRef.current = false;
        const sample = sampleTrackAtPosition(layout, player.physics.position.x, player.physics.position.z);
        player.physics = {
          ...player.physics,
          position: { x: sample.waypoint.x, y: 0, z: sample.waypoint.z },
          heading: sample.tangentHeading,
          speed: 0,
          lateralVelocity: 0
        };
      }

      const keys = keysRef.current;
      const touch = touchRef.current;
      const throttle =
        keys.has('w') || keys.has('arrowup') || touch.gas || autoAccelerate ? 1 : 0;
      const brake = keys.has('s') || keys.has('arrowdown') || touch.brake ? 1 : 0;
      let steer = 0;
      if (keys.has('a') || keys.has('arrowleft') || touch.left) steer += 1;
      if (keys.has('d') || keys.has('arrowright') || touch.right) steer -= 1;

      if (assistedSteering && steer === 0) {
        const s = sampleTrackAtPosition(layout, player.physics.position.x, player.physics.position.z);
        let diff = s.tangentHeading - player.physics.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        steer = Math.max(-0.45, Math.min(0.45, diff * 0.8));
      }

      const playerInput: PlayerInputFrame = {
        seq,
        timestamp: raceElapsedMs,
        throttle,
        brake,
        steer,
        nitro: keys.has(' ') || touch.nitro,
        drift: keys.has('shift') || Math.abs(steer) > 0.8,
        reset: false
      };

      for (let i = 0; i < racers.length; i++) {
        const r = racers[i]!;
        let input = playerInput;
        if (!r.isPlayer) {
          let nearestDistSq: number | null = null;
          for (let j = 0; j < racers.length; j++) {
            if (i === j) continue;
            const other = racers[j]!;
            const dSq =
              (other.physics.position.x - r.physics.position.x) ** 2 +
              (other.physics.position.z - r.physics.position.z) ** 2;
            if (nearestDistSq === null || dSq < nearestDistSq) nearestDistSq = dSq;
          }
          input = computeAIInput(r.physics, layout, aiDifficulty, r.laneOffset, seq, nearestDistSq);
        }

        const preSample = sampleTrackAtPosition(layout, r.physics.position.x, r.physics.position.z);
        const stepped = stepVehiclePhysics(r.physics, input, r.stats, dt, preSample.isOffRoad);
        const postSample = sampleTrackAtPosition(layout, stepped.position.x, stepped.position.z);
        const constrained = constrainToTrackBarrier(
          stepped,
          postSample.waypoint.x,
          postSample.waypoint.z,
          postSample.waypoint.nx,
          postSample.waypoint.nz,
          postSample.lateralOffset,
          layout.barrierHalfWidth
        );
        r.physics = constrained.state;

        const nextCpIdx = r.progress.nextCheckpointIndex;
        const targetCp = layout.checkpoints[nextCpIdx];
        if (targetCp) {
          const dist = Math.hypot(
            r.physics.position.x - targetCp.x,
            r.physics.position.z - targetCp.z
          );
          if (dist <= targetCp.radius) {
            const res = advanceCheckpoint(r.progress, nextCpIdx, Math.round(raceElapsedMs));
            r.progress = res.next;
            if (r.isPlayer && res.accepted && !res.raceFinished) {
              soundEngine.playCheckpoint();
              const nextQIdx = answersRef.current.length;
              if (
                activeQuestionIdxRef.current === null &&
                nextQIdx < questions.length
              ) {
                setActiveQuestionIdx(nextQIdx);
                setQuestionOpenedAt(performance.now());
              }
            }
          }
        }

        r.totalProgressScore = r.progress.finished
          ? 1_000_000 - (r.progress.finishTimeMs ?? raceElapsedMs)
          : (r.progress.currentLap - 1) * layout.totalLength + postSample.waypoint.distance;
      }

      const states = racers.map((r) => r.physics);
      resolveVehicleCollisions(states);
      for (let i = 0; i < racers.length; i++) {
        racers[i]!.physics = states[i]!;
      }

      if (player.physics.isDrifting || (playerInput.nitro && player.physics.nitro > 0)) {
        spawnParticle(
          player.physics.position.x - Math.sin(player.physics.heading) * 2.2,
          0.35,
          player.physics.position.z - Math.cos(player.physics.heading) * 2.2,
          (Math.random() - 0.5) * 2,
          1.2,
          (Math.random() - 0.5) * 2
        );
      }

      if (player.progress.finished && !raceCompleted) {
        raceCompleted = true;
        soundEngine.playVictory();
        const sorted = [...racers].sort((a, b) => b.totalProgressScore - a.totalProgressScore);
        const playerRank = sorted.findIndex((r) => r.isPlayer) + 1;
        setFinishedResults(
          sorted.map((r, idx) => ({
            id: r.id,
            name: r.name,
            isPlayer: r.isPlayer,
            vehicleName: r.vehicleName,
            rank: idx + 1,
            lap: r.progress.currentLap,
            finished: r.progress.finished,
            finishTimeMs: r.progress.finishTimeMs
          }))
        );
        void submitResultsToServer(playerRank, racers.length, 1);
      }
    };

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const frameDt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      if (!pausedRef.current && !raceCompleted) {
        accumulator += frameDt;
        while (accumulator >= FIXED_DT) {
          stepSimulation(FIXED_DT);
          accumulator -= FIXED_DT;
        }
      }

      for (const r of racers) {
        r.rig.root.position.set(r.physics.position.x, r.physics.position.y, r.physics.position.z);
        r.rig.root.rotation.y = r.physics.heading;
        const wheelSpin = r.physics.speed * frameDt * 2.2;
        for (const rw of r.rig.rearWheels) rw.rotation.x += wheelSpin;
        const steerVisual = r.isPlayer
          ? (keysRef.current.has('a') || touchRef.current.left ? 0.35 : 0) +
            (keysRef.current.has('d') || touchRef.current.right ? -0.35 : 0)
          : 0;
        for (const fw of r.rig.frontWheels) {
          fw.rotation.y = steerVisual;
          if (fw.children[0]) fw.children[0].rotation.x += wheelSpin;
        }
        const nitroOn =
          r.isPlayer && (keysRef.current.has(' ') || touchRef.current.nitro) && r.physics.nitro > 1;
        r.rig.nitroFlames[0].visible = nitroOn;
        r.rig.nitroFlames[1].visible = nitroOn;
      }

      for (const p of particles) {
        if (!p.mesh.visible) continue;
        p.life -= frameDt;
        if (p.life <= 0) {
          p.mesh.visible = false;
        } else {
          p.mesh.position.x += p.vx * frameDt;
          p.mesh.position.y += p.vy * frameDt;
          p.mesh.position.z += p.vz * frameDt;
          p.mesh.scale.addScalar(frameDt * 2.2);
        }
      }

      const player = racers[0]!;
      for (let c = 0; c < builtTrack.checkpointRings.length; c++) {
        const ring = builtTrack.checkpointRings[c]!;
        const mat = ring.material as THREE.MeshBasicMaterial;
        mat.color.setHex(c === player.progress.nextCheckpointIndex ? 0x22d3ee : 0x475569);
      }

      const backDist = 10.5;
      const targetCamX = player.physics.position.x - Math.sin(player.physics.heading) * backDist;
      const targetCamZ = player.physics.position.z - Math.cos(player.physics.heading) * backDist;
      camPos.lerp(new THREE.Vector3(targetCamX, 4.9, targetCamZ), Math.min(1, frameDt * 8));
      camera.position.copy(camPos);
      camera.lookAt(
        player.physics.position.x + Math.sin(player.physics.heading) * 6,
        1.4,
        player.physics.position.z + Math.cos(player.physics.heading) * 6
      );

      const targetFov = 66 + Math.min(18, Math.abs(player.physics.speed) * 0.28);
      if (Math.abs(camera.fov - targetFov) > 0.2) {
        camera.fov += (targetFov - camera.fov) * Math.min(1, frameDt * 5);
        camera.updateProjectionMatrix();
      }

      renderer.render(scene, camera);

      hudTick += frameDt;
      if (hudTick >= 0.066) {
        hudTick = 0;
        const sorted = [...racers].sort((a, b) => b.totalProgressScore - a.totalProgressScore);
        const rank = sorted.findIndex((r) => r.isPlayer) + 1;
        setHud({
          speedKmh: Math.round(Math.abs(player.physics.speed) * 3.6),
          nitroPct: Math.round((player.physics.nitro / player.stats.nitroCapacity) * 100),
          lap: player.progress.currentLap,
          nextCheckpoint: player.progress.nextCheckpointIndex + 1,
          totalCheckpoints: layout.checkpoints.length,
          rank,
          totalRacers: racers.length,
          elapsedMs: Math.round(raceElapsedMs),
          isOffRoad: player.physics.isOffRoad,
          playerX: player.physics.position.x,
          playerZ: player.physics.position.z,
          answeredCount: answersRef.current.length
        });
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      builtTrack.dispose();
      pGeo.dispose();
      pMat.dispose();
      renderer.dispose();
    };
  }, [
    webglSupported,
    isAcademicOnly,
    trackSpec,
    layout,
    vehicleId,
    customPaintColor,
    customAccentColor,
    laps,
    aiCount,
    aiDifficulty,
    equalPerformanceMode,
    graphicsQuality,
    autoAccelerate,
    assistedSteering,
    questions.length,
    restartNonce,
    submitResultsToServer
  ]);

  const activeQuestion = activeQuestionIdx !== null ? questions[activeQuestionIdx] : undefined;

  if (!webglSupported && !isAcademicOnly) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-amber-500/40 bg-[#111827] p-6 space-y-3">
          <h2 className="text-xl font-bold text-amber-300">WebGL Tidak Didukung Perangkat</h2>
          <p className="text-sm text-slate-300">
            Browser atau GPU Anda tidak mendukung WebGL 3D. Gunakan Academic Challenge Mode atau perangkat lain.
          </p>
          <button
            type="button"
            onClick={onExit}
            className="px-4 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-semibold cursor-pointer"
          >
            Kembali ke Menu
          </button>
        </div>
      </div>
    );
  }

  const playerDot = minimapPath.project(hud.playerX, hud.playerZ);

  return (
    <div className="relative w-full h-[calc(100vh-3.5rem)] overflow-hidden bg-[#0B1021] select-none">
      {!isAcademicOnly && <div ref={containerRef} className="w-full h-full" />}

      {/* Top HUD */}
      {!isAcademicOnly && (
        <div className="pointer-events-none fixed top-16 inset-x-0 z-20 px-4 flex items-start justify-between gap-4">
          <div className="rounded-2xl border border-cyan-500/30 bg-[#0B1021]/80 backdrop-blur px-4 py-2.5 flex flex-wrap items-center gap-4 text-xs sm:text-sm">
            <div>
              <div className="text-[10px] uppercase text-slate-400">Position</div>
              <div className="font-black text-amber-400 text-lg">
                {hud.rank}/{hud.totalRacers}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-slate-400">Lap</div>
              <div className="font-black text-white text-lg">
                {hud.lap}/{laps}
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase text-slate-400">Checkpoint</div>
              <div className="font-mono font-bold text-cyan-300">
                {hud.nextCheckpoint}/{hud.totalCheckpoints}
              </div>
            </div>
            {questions.length > 0 && (
              <div>
                <div className="text-[10px] uppercase text-slate-400">Quiz</div>
                <div className="font-mono font-bold text-purple-300">
                  {hud.answeredCount}/{questions.length}
                </div>
              </div>
            )}
            <div>
              <div className="text-[10px] uppercase text-slate-400">Time</div>
              <div className="font-mono font-bold text-white">
                {(hud.elapsedMs / 1000).toFixed(1)}s
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-700/70 bg-[#0B1021]/80 backdrop-blur p-2 hidden sm:block">
            <svg width="120" height="120" viewBox="0 0 120 120">
              <path d={minimapPath.d} fill="none" stroke="#334155" strokeWidth="6" />
              <path d={minimapPath.d} fill="none" stroke="#06B6D4" strokeWidth="2" />
              <circle cx={playerDot.px} cy={playerDot.py} r="4.5" fill="#F59E0B" />
            </svg>
          </div>
        </div>
      )}

      {/* Speedometer */}
      {!isAcademicOnly && (
        <div className="pointer-events-none fixed bottom-24 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5">
          {hud.isOffRoad && (
            <span className="px-2.5 py-0.5 rounded bg-amber-500/90 text-slate-950 text-[11px] font-black uppercase">
              OFF-ROAD SLOWDOWN
            </span>
          )}
          <div className="rounded-2xl border border-white/15 bg-[#0B1021]/85 backdrop-blur px-5 py-2 flex items-center gap-4">
            <div className="text-center">
              <span className="text-2xl sm:text-3xl font-black font-mono text-white">{hud.speedKmh}</span>
              <span className="text-[10px] text-cyan-300 ml-1 font-bold">KM/H</span>
            </div>
            <div className="w-28">
              <div className="flex justify-between text-[10px] text-purple-300 font-bold mb-0.5">
                <span>NITRO</span>
                <span>{hud.nitroPct}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all"
                  style={{ width: `${hud.nitroPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Countdown */}
      {!isAcademicOnly && countdownText && (
        <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center">
          <div className="text-6xl sm:text-8xl font-black text-amber-400 drop-shadow-[0_0_30px_rgba(245,158,11,0.7)]">
            {countdownText}
          </div>
        </div>
      )}

      {/* Touch Controls */}
      {!isAcademicOnly && !paused && !finishedResults && !activeQuestion && (
        <TouchControlsOverlay
          onControlsChange={handleTouchChange}
          onReset={triggerReset}
          onPause={() => setPaused(true)}
          autoAccelerate={autoAccelerate}
          buttonScale={buttonScale}
        />
      )}

      {/* In-Race Checkpoint Quiz Overlay */}
      {activeQuestion && !finishedResults && (
        <div className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-xl w-full rounded-3xl border border-cyan-400/50 bg-[#111827] p-6 space-y-4 my-auto shadow-2xl">
            <div className="flex items-center justify-between text-xs font-mono text-cyan-300">
              <span>
                {isAcademicOnly ? 'ACADEMIC CHALLENGE' : 'CHECKPOINT QUIZ — AUTOPILOT SAFE'}
              </span>
              <span>
                Soal {(activeQuestionIdx ?? 0) + 1} / {questions.length}
              </span>
            </div>
            <QuestionRenderer question={activeQuestion} onSubmit={handleAnswerSubmit} />
          </div>
        </div>
      )}

      {/* Pause Modal */}
      {paused && !finishedResults && (
        <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-sm w-full rounded-2xl border border-cyan-500/40 bg-[#111827] p-6 space-y-4">
            <h2 className="text-xl font-black text-white">Race Paused</h2>
            <p className="text-xs text-slate-400">
              Mode: {mode} • Track: {trackSpec.name}
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-500 font-bold text-sm cursor-pointer"
              >
                Resume Race
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaused(false);
                  setRestartNonce((n) => n + 1);
                }}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold text-sm cursor-pointer"
              >
                Restart Race
              </button>
              <button
                type="button"
                onClick={onExit}
                className="w-full py-2.5 rounded-xl bg-red-600/80 hover:bg-red-500 font-bold text-sm cursor-pointer"
              >
                Exit Race
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Finish Podium & Academic Assessment Results */}
      {finishedResults && (
        <div className="fixed inset-0 z-40 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-lg w-full rounded-3xl border border-amber-400/40 bg-[#111827] p-6 space-y-5 my-auto">
            <div className="text-center space-y-1">
              <span className="text-xs font-mono uppercase text-cyan-300">Finish Line Crossed</span>
              <h2 className="text-2xl font-black text-white">Race &amp; Learning Results</h2>
            </div>

            {evalSummary && (
              <div className="grid grid-cols-3 gap-2 rounded-2xl border border-cyan-500/30 bg-slate-900/90 p-3 text-center">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">Academic</div>
                  <div className="text-xl font-black text-cyan-300">{evalSummary.academicScore}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">Race</div>
                  <div className="text-xl font-black text-purple-300">{evalSummary.raceScore}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 uppercase">Championship</div>
                  <div className="text-xl font-black text-amber-400">{evalSummary.championshipScore}</div>
                </div>
                {evalSummary.certificateCode && (
                  <div className="col-span-3 pt-2 border-t border-slate-800 text-xs text-emerald-300 font-mono">
                    🏆 Sertifikat Terbit: <strong>{evalSummary.certificateCode}</strong>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2 max-h-52 overflow-y-auto">
              {finishedResults.map((r) => (
                <div
                  key={r.id}
                  className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm ${
                    r.isPlayer ? 'bg-cyan-950/60 border border-cyan-400/50' : 'bg-slate-900/70'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-black text-amber-400 w-6">#{r.rank}</span>
                    <div>
                      <div className="font-bold text-white">{r.name}</div>
                      <div className="text-[11px] text-slate-400">{r.vehicleName}</div>
                    </div>
                  </div>
                  <div className="font-mono text-xs text-slate-200">
                    {r.finishTimeMs !== null ? `${(r.finishTimeMs / 1000).toFixed(2)}s` : `Lap ${r.lap}`}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setRestartNonce((n) => n + 1)}
                className="flex-1 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-500 font-bold text-sm cursor-pointer"
              >
                Race Again
              </button>
              <button
                type="button"
                onClick={onExit}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold text-sm cursor-pointer"
              >
                Back to Setup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
