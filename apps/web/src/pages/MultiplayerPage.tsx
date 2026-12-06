import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { io, type Socket } from 'socket.io-client';
import * as THREE from 'three';
import { buildTrackLayout } from '@edu-racing/game-engine';
import {
  TRACKS,
  VEHICLES,
  getTrackSpec,
  getVehicleSpec,
  type QuestionPayload,
  type TrackId,
  type VehicleId
} from '@edu-racing/shared';
import { soundEngine } from '../audio/soundEngine.js';
import { QrCodeCard } from '../components/QrCodeCard.js';
import { QuestionRenderer } from '../components/QuestionRenderer.js';
import { TouchControlsOverlay, type ActiveControlsState } from '../game/TouchControlsOverlay.js';
import { buildTrackScene } from '../game/TrackSceneBuilder.js';
import { buildVehicleMesh, type VehicleVisualRig } from '../game/VehicleMeshFactory.js';
import { useSettingsStore } from '../store/useSettingsStore.js';

interface LobbyPlayer {
  playerId: string;
  nickname: string;
  vehicleId: VehicleId;
  teamId: string | null;
  isHost: boolean;
  ready: boolean;
  connected: boolean;
  rank: number;
  lap: number;
  academicScore: number;
}

interface SnapshotPlayer {
  id: string;
  n: string;
  v: VehicleId;
  x: number;
  z: number;
  h: number;
  s: number;
  ni: number;
  lap: number;
  cp: number;
  r: number;
  fin: boolean;
  acad: number;
}

interface MatchResultRow {
  championshipRank: number;
  playerId: string;
  nickname: string;
  vehicleId: VehicleId;
  raceRank: number;
  finishTimeMs: number | null;
  academicScore: number;
  raceScore: number;
  championshipScore: number;
  passedMastery: boolean;
}

interface GameSummary {
  id: string;
  title: string;
  trackId: TrackId;
  laps: number;
}

interface MultiplayerPageProps {
  defaultTab: 'create' | 'join';
  defaultMode?: 'multiplayer' | 'classroom_championship' | 'team_championship';
}

export function MultiplayerPage({
  defaultTab,
  defaultMode = 'multiplayer'
}: MultiplayerPageProps) {
  const [searchParams] = useSearchParams();
  const initialRoomParam = searchParams.get('room')?.toUpperCase() ?? '';
  const initialGameParam = searchParams.get('gameId') ?? '';

  const { graphicsQuality, autoAccelerate, buttonScale } = useSettingsStore();
  const [tab, setTab] = useState<'create' | 'join'>(initialRoomParam ? 'join' : defaultTab);
  const [games, setGames] = useState<GameSummary[]>([]);
  const [selectedGameId, setSelectedGameId] = useState(initialGameParam);
  const [mode, setMode] = useState<'multiplayer' | 'classroom_championship' | 'team_championship'>(defaultMode);
  const [trackId, setTrackId] = useState<TrackId>('neon-metropolis');
  const [laps, setLaps] = useState(2);
  const [maxPlayers, setMaxPlayers] = useState(defaultMode === 'multiplayer' ? 10 : 40);
  const [isPublic, setIsPublic] = useState(true);
  const [spectatorMode, setSpectatorMode] = useState(false);

  const [joinCode, setJoinCode] = useState(initialRoomParam);
  const [nickname, setNickname] = useState('');
  const [vehicleId, setVehicleId] = useState<VehicleId>('thunder-gt');

  const [connectedSocket, setConnectedSocket] = useState(false);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [roomStatus, setRoomStatus] = useState<'lobby' | 'countdown' | 'racing' | 'paused' | 'finished'>('lobby');
  const [isLocked, setIsLocked] = useState(false);
  const [players, setPlayers] = useState<LobbyPlayer[]>([]);
  const [activeQuestion, setActiveQuestion] = useState<{ question: QuestionPayload; index: number; total: number } | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const [finalResults, setFinalResults] = useState<MatchResultRow[] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hud, setHud] = useState({ speedKmh: 0, nitro: 100, rank: 1, lap: 1, acad: 0 });

  const socketRef = useRef<Socket | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const snapshotRef = useRef<{ players: SnapshotPlayer[] }>({ players: [] });
  const keysRef = useRef<Set<string>>(new Set());
  const touchRef = useRef<ActiveControlsState>({
    left: false,
    right: false,
    gas: false,
    brake: false,
    nitro: false
  });
  const resetFlagRef = useRef(false);
  const questionStartRef = useRef(0);

  useEffect(() => {
    fetch('/api/v1/games')
      .then((r) => r.json())
      .then((json: { ok: boolean; data?: GameSummary[] }) => {
        if (json.ok && json.data) {
          setGames(json.data);
          if (!selectedGameId && json.data[0]) {
            setSelectedGameId(json.data[0].id);
            setTrackId(json.data[0].trackId);
          }
        }
      })
      .catch(() => {});
  }, [selectedGameId]);

  useEffect(() => {
    const wsUrl = (import.meta.env.VITE_WS_URL as string | undefined) || undefined;
    const socket = wsUrl ? io(wsUrl, { transports: ['websocket', 'polling'] }) : io({ transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnectedSocket(true);
      const savedToken = sessionStorage.getItem('erc-mp-reconnect');
      if (savedToken) {
        try {
          const parsed = JSON.parse(savedToken) as { roomCode: string; playerId: string; reconnectToken: string };
          socket.emit('player:reconnect', parsed, (res: { ok: boolean; status?: typeof roomStatus; trackId?: TrackId; laps?: number }) => {
            if (res?.ok && res.status) {
              setRoomCode(parsed.roomCode);
              setPlayerId(parsed.playerId);
              setRoomStatus(res.status);
              if (res.trackId) setTrackId(res.trackId);
              if (res.laps) setLaps(res.laps);
            }
          });
        } catch {
          // ignore invalid saved session
        }
      }
    });

    socket.on('disconnect', () => setConnectedSocket(false));

    socket.on(
      'room:update',
      (data: {
        roomCode: string;
        status: typeof roomStatus;
        trackId: TrackId;
        laps: number;
        isLocked: boolean;
        players: LobbyPlayer[];
      }) => {
        setRoomCode(data.roomCode);
        setRoomStatus(data.status);
        setTrackId(data.trackId);
        setLaps(data.laps);
        setIsLocked(data.isLocked);
        setPlayers(data.players);
      }
    );

    socket.on('match:countdown', (data: { seconds: number; trackId: TrackId; laps: number }) => {
      setRoomStatus('countdown');
      setTrackId(data.trackId);
      setLaps(data.laps);
      soundEngine.playCountdown(false);
    });

    socket.on('match:start', (data: { trackId: TrackId; laps: number }) => {
      setTrackId(data.trackId);
      setLaps(data.laps);
      setRoomStatus('racing');
      soundEngine.playCountdown(true);
    });

    socket.on('match:snapshot', (snap: { players: SnapshotPlayer[] }) => {
      snapshotRef.current = snap;
    });

    socket.on('question:deliver', (payload: { question: QuestionPayload; index: number; total: number }) => {
      setActiveQuestion(payload);
      questionStartRef.current = performance.now();
    });

    socket.on('question:feedback', (fb: { isCorrect: boolean; explanation?: string; nitroBonus: number }) => {
      if (fb.isCorrect) soundEngine.playCorrect();
      else soundEngine.playIncorrect();
      setFeedbackBanner(
        fb.isCorrect
          ? `Benar! +${fb.nitroBonus} Nitro`
          : `Kurang tepat.${fb.explanation ? ` ${fb.explanation}` : ''}`
      );
      setTimeout(() => setFeedbackBanner(null), 3500);
    });

    socket.on('match:results', (payload: { results: MatchResultRow[] }) => {
      setRoomStatus('finished');
      setActiveQuestion(null);
      setFinalResults(payload.results);
      soundEngine.playVictory();
      sessionStorage.removeItem('erc-mp-reconnect');
    });

    socket.on('room:kicked', () => {
      setRoomCode(null);
      setPlayerId(null);
      setErrorMsg('Anda dikeluarkan dari room oleh host.');
      sessionStorage.removeItem('erc-mp-reconnect');
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Keyboard listeners for multiplayer racing
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') resetFlagRef.current = true;
      keysRef.current.add(e.key.toLowerCase());
    };
    const onUp = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());
    const clear = () => keysRef.current.clear();
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', clear);
    };
  }, []);

  // Input emitter + Three.js Multiplayer Renderer
  useEffect(() => {
    if (roomStatus !== 'racing' || !roomCode) return;

    let seq = 0;
    const inputTimer = setInterval(() => {
      if (spectatorMode || activeQuestion) return;
      const keys = keysRef.current;
      const touch = touchRef.current;
      const throttle = keys.has('w') || keys.has('arrowup') || touch.gas || autoAccelerate ? 1 : 0;
      const brake = keys.has('s') || keys.has('arrowdown') || touch.brake ? 1 : 0;
      let steer = 0;
      if (keys.has('a') || keys.has('arrowleft') || touch.left) steer += 1;
      if (keys.has('d') || keys.has('arrowright') || touch.right) steer -= 1;

      socketRef.current?.emit('player:input', {
        roomCode,
        input: {
          seq: ++seq,
          timestamp: Date.now(),
          throttle,
          brake,
          steer,
          nitro: keys.has(' ') || touch.nitro,
          drift: keys.has('shift') || Math.abs(steer) > 0.8,
          reset: resetFlagRef.current
        }
      });
      resetFlagRef.current = false;
    }, 50);

    const container = canvasHostRef.current;
    if (!container) return () => clearInterval(inputTimer);

    const trackSpec = getTrackSpec(trackId);
    const layout = buildTrackLayout(trackId, trackSpec.checkpointCount);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(trackSpec.skyColor);
    scene.fog = new THREE.FogExp2(trackSpec.skyColor, 0.0015);

    const camera = new THREE.PerspectiveCamera(
      68,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.5,
      900
    );
    const renderer = new THREE.WebGLRenderer({ antialias: graphicsQuality !== 'low' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 1.1));
    const dir = new THREE.DirectionalLight(0xffffff, 1.4);
    dir.position.set(100, 160, 80);
    scene.add(dir);

    const builtTrack = buildTrackScene(trackSpec, layout, graphicsQuality);
    scene.add(builtTrack.group);

    const rigs = new Map<string, { rig: VehicleVisualRig; pos: THREE.Vector3; heading: number }>();
    const camPos = new THREE.Vector3(0, 6, -12);
    let rafId = 0;
    let last = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;

      const snapPlayers = snapshotRef.current.players;
      for (const sp of snapPlayers) {
        let entry = rigs.get(sp.id);
        if (!entry) {
          const rig = buildVehicleMesh(getVehicleSpec(sp.v), false);
          scene.add(rig.root);
          entry = { rig, pos: new THREE.Vector3(sp.x, 0, sp.z), heading: sp.h };
          rigs.set(sp.id, entry);
        }
        entry.pos.lerp(new THREE.Vector3(sp.x, 0, sp.z), Math.min(1, dt * 14));
        entry.heading = sp.h;
        entry.rig.root.position.copy(entry.pos);
        entry.rig.root.rotation.y = entry.heading;

        if (sp.id === playerId) {
          setHud({
            speedKmh: Math.round(Math.abs(sp.s) * 3.6),
            nitro: sp.ni,
            rank: sp.r,
            lap: sp.lap,
            acad: sp.acad
          });
        }
      }

      const focusTarget =
        (playerId && rigs.get(playerId)) || rigs.values().next().value;
      if (focusTarget) {
        const tx = focusTarget.pos.x - Math.sin(focusTarget.heading) * 11;
        const tz = focusTarget.pos.z - Math.cos(focusTarget.heading) * 11;
        camPos.lerp(new THREE.Vector3(tx, 5.2, tz), Math.min(1, dt * 8));
        camera.position.copy(camPos);
        camera.lookAt(
          focusTarget.pos.x + Math.sin(focusTarget.heading) * 6,
          1.4,
          focusTarget.pos.z + Math.cos(focusTarget.heading) * 6
        );
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      clearInterval(inputTimer);
      cancelAnimationFrame(rafId);
      builtTrack.dispose();
      renderer.dispose();
    };
  }, [roomStatus, roomCode, trackId, playerId, graphicsQuality, autoAccelerate, spectatorMode, activeQuestion]);

  const handleCreateRoom = () => {
    setErrorMsg(null);
    socketRef.current?.emit(
      'room:create',
      { gameConfigId: selectedGameId || undefined, trackId, maxPlayers, laps, isPublic, mode },
      (res: { ok: boolean; roomCode?: string; error?: string }) => {
        if (!res.ok || !res.roomCode) {
          setErrorMsg(res.error ?? 'Gagal membuat room.');
          return;
        }
        setRoomCode(res.roomCode);
        setIsHost(true);
        // Host auto-joins unless switching to projector spectator mode
        if (!spectatorMode) {
          socketRef.current?.emit(
            'room:join',
            { roomCode: res.roomCode, nickname: nickname.trim() || 'Host Guru', vehicleId },
            (joinRes: { ok: boolean; playerId?: string; reconnectToken?: string }) => {
              if (joinRes.ok && joinRes.playerId && joinRes.reconnectToken) {
                setPlayerId(joinRes.playerId);
                sessionStorage.setItem(
                  'erc-mp-reconnect',
                  JSON.stringify({
                    roomCode: res.roomCode,
                    playerId: joinRes.playerId,
                    reconnectToken: joinRes.reconnectToken
                  })
                );
              }
            }
          );
        }
      }
    );
  };

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    socketRef.current?.emit(
      'room:join',
      { roomCode: joinCode.trim().toUpperCase(), nickname: nickname.trim() || 'Pemain', vehicleId },
      (res: { ok: boolean; roomCode?: string; playerId?: string; reconnectToken?: string; error?: string }) => {
        if (!res.ok || !res.roomCode || !res.playerId) {
          setErrorMsg(res.error ?? 'Gagal bergabung ke room.');
          return;
        }
        setRoomCode(res.roomCode);
        setPlayerId(res.playerId);
        setIsHost(false);
        if (res.reconnectToken) {
          sessionStorage.setItem(
            'erc-mp-reconnect',
            JSON.stringify({
              roomCode: res.roomCode,
              playerId: res.playerId,
              reconnectToken: res.reconnectToken
            })
          );
        }
      }
    );
  };

  const handleTouchChange = useCallback((state: ActiveControlsState) => {
    touchRef.current = state;
  }, []);

  const submitMpAnswer = (answer: unknown) => {
    if (!activeQuestion || !roomCode) return;
    socketRef.current?.emit(
      'question:answer',
      {
        roomCode,
        questionId: activeQuestion.question.id,
        answer,
        responseTimeMs: Math.round(performance.now() - questionStartRef.current)
      },
      () => {
        setActiveQuestion(null);
      }
    );
  };

  // Active Multiplayer Racing View
  if (roomCode && (roomStatus === 'racing' || roomStatus === 'paused' || roomStatus === 'countdown')) {
    return (
      <div className="fixed inset-x-0 top-14 bottom-0 z-10 bg-[#0B1021]">
        <div ref={canvasHostRef} className="w-full h-full" />

        <div className="pointer-events-none fixed top-16 inset-x-4 z-20 flex items-start justify-between">
          <div className="rounded-2xl border border-cyan-500/30 bg-[#0B1021]/85 px-4 py-2.5 flex gap-4 text-xs">
            <div>
              <div className="text-[10px] text-slate-400">ROOM</div>
              <div className="font-mono font-black text-amber-400">{roomCode}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">RANK</div>
              <div className="font-black text-white">{hud.rank}/{players.length}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">LAP</div>
              <div className="font-black text-white">{hud.lap}/{laps}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">ACADEMIC</div>
              <div className="font-black text-cyan-300">{hud.acad}%</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">SPEED</div>
              <div className="font-mono font-bold text-white">{hud.speedKmh} km/h</div>
            </div>
          </div>

          {isHost && (
            <div className="pointer-events-auto flex gap-2">
              <button
                type="button"
                onClick={() =>
                  socketRef.current?.emit('room:host_control', {
                    roomCode,
                    action: roomStatus === 'paused' ? 'resume' : 'pause'
                  })
                }
                className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-600 text-xs font-bold cursor-pointer"
              >
                {roomStatus === 'paused' ? 'Resume' : 'Pause'}
              </button>
              <button
                type="button"
                onClick={() => socketRef.current?.emit('room:host_control', { roomCode, action: 'end' })}
                className="px-3 py-1.5 rounded-lg bg-red-600 text-xs font-bold cursor-pointer"
              >
                Akhiri Match
              </button>
            </div>
          )}
        </div>

        {feedbackBanner && (
          <div className="fixed top-32 left-1/2 -translate-x-1/2 z-40 rounded-xl bg-slate-900/95 border border-cyan-400 px-4 py-2 text-xs font-bold text-cyan-200 shadow-lg">
            {feedbackBanner}
          </div>
        )}

        {roomStatus === 'countdown' && (
          <div className="fixed inset-0 z-30 flex items-center justify-center pointer-events-none">
            <div className="text-5xl font-black text-amber-400 animate-pulse">BERSIAP...</div>
          </div>
        )}

        {!spectatorMode && !activeQuestion && (
          <TouchControlsOverlay
            onControlsChange={handleTouchChange}
            onReset={() => {
              resetFlagRef.current = true;
            }}
            onPause={() => {}}
            autoAccelerate={autoAccelerate}
            buttonScale={buttonScale}
          />
        )}

        {activeQuestion && (
          <div className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="max-w-xl w-full rounded-3xl border border-cyan-400/50 bg-[#111827] p-6 space-y-4">
              <div className="flex justify-between text-xs font-mono text-cyan-300">
                <span>MULTIPLAYER QUIZ CHECKPOINT</span>
                <span>Soal {activeQuestion.index}/{activeQuestion.total}</span>
              </div>
              <QuestionRenderer question={activeQuestion.question} onSubmit={submitMpAnswer} />
            </div>
          </div>
        )}
      </div>
    );
  }

  // Final Results Podium
  if (roomCode && roomStatus === 'finished' && finalResults) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="rounded-3xl border border-amber-400/40 bg-[#111827] p-6 space-y-4">
          <div className="text-center">
            <span className="text-xs font-mono text-cyan-300">ROOM {roomCode} COMPLETED</span>
            <h1 className="text-2xl font-black text-white">Championship Podium</h1>
          </div>
          <div className="space-y-2">
            {finalResults.map((r) => (
              <div
                key={r.playerId}
                className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm ${
                  r.playerId === playerId ? 'bg-cyan-950/60 border border-cyan-400' : 'bg-slate-900/70'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-black text-amber-400">#{r.championshipRank}</span>
                  <div>
                    <div className="font-bold text-white">{r.nickname}</div>
                    <div className="text-xs text-slate-400">
                      Race #{r.raceRank} • Academic {r.academicScore}% • Race {r.raceScore}%
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-black text-cyan-300">{r.championshipScore} pts</div>
                  <div className="text-[11px] text-emerald-400">{r.passedMastery ? 'Lulus KKM' : 'Remedial'}</div>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setRoomCode(null);
              setFinalResults(null);
              setRoomStatus('lobby');
            }}
            className="w-full py-2.5 rounded-xl bg-[#2563EB] font-bold text-sm cursor-pointer"
          >
            Kembali ke Lobby Multiplayer
          </button>
        </div>
      </div>
    );
  }

  // Active Room Lobby (with QR Code + Host Controls)
  if (roomCode) {
    const shareUrl = `${window.location.origin}/join?room=${roomCode}`;
    const me = players.find((p) => p.playerId === playerId);
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono text-cyan-300">SERVER-AUTHORITATIVE LOBBY</span>
            <h1 className="text-2xl font-black text-white">Room Code: {roomCode}</h1>
          </div>
          <span className={`text-xs px-3 py-1 rounded-full font-bold ${connectedSocket ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'}`}>
            {connectedSocket ? 'Socket.IO Connected' : 'Reconnecting...'}
          </span>
        </div>

        <div className="grid md:grid-cols-12 gap-6">
          <div className="md:col-span-4 rounded-2xl border border-slate-800 bg-[#111827] p-5 flex flex-col items-center gap-3 text-center">
            <QrCodeCard value={shareUrl} label={`JOIN: ${roomCode}`} />
            <p className="text-xs text-slate-400 break-all">{shareUrl}</p>
            <button
              type="button"
              onClick={() => void navigator.clipboard.writeText(shareUrl)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
            >
              Salin Link Room
            </button>
          </div>

          <div className="md:col-span-8 rounded-2xl border border-slate-800 bg-[#111827] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-white">Pemain Bergabung ({players.length}/{maxPlayers})</h2>
              <span className="text-xs text-slate-400">
                {getTrackSpec(trackId).name} • {laps} Lap
              </span>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {players.map((p) => (
                <div key={p.playerId} className="flex items-center justify-between rounded-xl bg-slate-900/70 px-3 py-2 text-sm">
                  <div>
                    <span className="font-bold text-white">{p.nickname}</span>
                    {p.isHost && <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">HOST</span>}
                    <div className="text-[11px] text-slate-400">{getVehicleSpec(p.vehicleId).name}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold ${p.ready ? 'text-emerald-400' : 'text-slate-400'}`}>
                      {p.ready ? 'READY' : 'WAITING'}
                    </span>
                    {isHost && !p.isHost && (
                      <button
                        type="button"
                        onClick={() => socketRef.current?.emit('room:host_control', { roomCode, action: 'kick', targetPlayerId: p.playerId })}
                        className="text-xs px-2 py-0.5 rounded bg-red-900/60 text-red-200 cursor-pointer"
                      >
                        Kick
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              {me && (
                <button
                  type="button"
                  onClick={() => socketRef.current?.emit('room:ready', { roomCode, ready: !me.ready })}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold text-xs cursor-pointer"
                >
                  {me.ready ? 'Batalkan Ready' : 'Siap (Ready)'}
                </button>
              )}
              {isHost && (
                <>
                  <button
                    type="button"
                    onClick={() => socketRef.current?.emit('room:host_control', { roomCode, action: 'lock' })}
                    className="px-4 py-2.5 rounded-xl bg-amber-600/80 hover:bg-amber-500 font-bold text-xs cursor-pointer"
                  >
                    {isLocked ? 'Buka Kunci Room' : 'Kunci Room'}
                  </button>
                  <button
                    type="button"
                    onClick={() => socketRef.current?.emit('match:start', { roomCode })}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#06B6D4] font-black text-xs text-white cursor-pointer"
                  >
                    MULAI PERTANDINGAN →
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Create / Join Screen
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Real-Time Multiplayer &amp; Classroom Arena</h1>
          <p className="text-sm text-slate-400">
            Socket.IO Server-Authoritative 20 Hz • Mendukung hingga 40+ siswa dalam satu room kelas.
          </p>
        </div>
        <Link to="/" className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold">
          ← Home
        </Link>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-500/40 bg-red-950/40 p-3 text-sm text-red-200">{errorMsg}</div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('create')}
          className={`px-4 py-2 rounded-xl font-bold text-sm cursor-pointer ${tab === 'create' ? 'bg-[#2563EB] text-white' : 'bg-slate-800 text-slate-300'}`}
        >
          Buat Room (Host / Guru)
        </button>
        <button
          type="button"
          onClick={() => setTab('join')}
          className={`px-4 py-2 rounded-xl font-bold text-sm cursor-pointer ${tab === 'join' ? 'bg-[#2563EB] text-white' : 'bg-slate-800 text-slate-300'}`}
        >
          Gabung Room (Kode / QR)
        </button>
      </div>

      {tab === 'create' ? (
        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Materi / Game Terpublikasi</label>
              <select
                value={selectedGameId}
                onChange={(e) => {
                  setSelectedGameId(e.target.value);
                  const found = games.find((g) => g.id === e.target.value);
                  if (found) setTrackId(found.trackId);
                }}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
              >
                {games.map((g) => (
                  <option key={g.id} value={g.id}>{g.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Mode Pertandingan</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as typeof mode)}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
              >
                <option value="multiplayer">Multiplayer Umum</option>
                <option value="classroom_championship">Classroom Championship (40+ Siswa)</option>
                <option value="team_championship">Team Championship (Skor Rata-Rata Tim)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Lintasan</label>
              <select
                value={trackId}
                onChange={(e) => setTrackId(e.target.value as TrackId)}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
              >
                {TRACKS.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Max Pemain</label>
                <input
                  type="number"
                  min={2}
                  max={60}
                  value={maxPlayers}
                  onChange={(e) => setMaxPlayers(Math.max(2, Math.min(60, Number(e.target.value) || 10)))}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Lap</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={laps}
                  onChange={(e) => setLaps(Math.max(1, Math.min(10, Number(e.target.value) || 2)))}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-slate-300">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
              Tampilkan di Daftar Room Publik
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={spectatorMode} onChange={(e) => setSpectatorMode(e.target.checked)} />
              Teacher Projector Spectator Mode (Host memantau tanpa ikut menyetir)
            </label>
          </div>

          <button
            type="button"
            disabled={!connectedSocket}
            onClick={handleCreateRoom}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#06B6D4] font-black text-sm text-white disabled:opacity-50 cursor-pointer"
          >
            Buat Room &amp; Dapatkan QR Code
          </button>
        </div>
      ) : (
        <form onSubmit={handleJoinRoom} className="rounded-2xl border border-slate-800 bg-[#111827] p-6 space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Kode Room</label>
              <input
                type="text"
                required
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="MISAL: A7K9P2"
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm font-mono uppercase text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Nama / Identitas Siswa</label>
              <input
                type="text"
                required
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="Nama lengkap / panggilan"
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Pilih Kendaraan</label>
              <select
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value as VehicleId)}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
              >
                {VEHICLES.map((v) => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={!connectedSocket}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#06B6D4] font-black text-sm text-white disabled:opacity-50 cursor-pointer"
          >
            Gabung Pertandingan →
          </button>
        </form>
      )}
    </div>
  );
}
