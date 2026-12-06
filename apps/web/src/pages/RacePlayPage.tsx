import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  TRACKS,
  VEHICLES,
  type AIDifficulty,
  type GameMode,
  type QuestionPayload,
  type TrackId,
  type VehicleId
} from '@edu-racing/shared';
import { RacingCanvas } from '../game/RacingCanvas.js';
import { cacheQuestionPackOffline, getOfflineQuestionPack } from '../offline/offlineCache.js';
import { useSettingsStore } from '../store/useSettingsStore.js';

interface RacePlayPageProps {
  quickStart?: boolean;
}

interface CurriculumTopicOption {
  id: string;
  gradeLevelId: string;
  title: string;
  questionCount: number;
  publishedGameId: string | null;
  recommendedTrackId: TrackId;
}

interface GradeOption {
  id: string;
  name: string;
}

const SOLO_MODES: Array<{ id: GameMode; label: string; desc: string }> = [
  { id: 'quick_race', label: 'Quick Race', desc: 'Instant arcade race + checkpoint quiz.' },
  { id: 'practice_race', label: 'Practice Race', desc: 'Open track practice with customizable opponents.' },
  { id: 'learning_race', label: 'Learning Race', desc: 'Balanced 70% Academic + 30% Race Championship.' },
  { id: 'time_trial', label: 'Time Trial', desc: 'Solo lap-record run with zero AI traffic.' },
  { id: 'academic_challenge', label: 'Academic Only Mode', desc: '100% Academic quiz mastery without 3D driving.' },
  { id: 'championship_series', label: 'Championship Series', desc: 'Multi-lap championship point format.' }
];

const DIFFICULTIES: AIDifficulty[] = ['beginner', 'easy', 'normal', 'hard', 'expert'];

export function RacePlayPage({ quickStart = false }: RacePlayPageProps) {
  const [searchParams] = useSearchParams();
  const paramGameId = searchParams.get('gameId');
  const paramTopicId = searchParams.get('topicId');
  const paramAssignmentId = searchParams.get('assignmentId');
  const paramTrack = searchParams.get('trackId') as TrackId | null;

  const {
    selectedTrackId,
    selectedVehicleId,
    setSelectedTrackId,
    setSelectedVehicleId
  } = useSettingsStore();

  const [grades, setGrades] = useState<GradeOption[]>([]);
  const [topics, setTopics] = useState<CurriculumTopicOption[]>([]);
  const [selectedGradeId, setSelectedGradeId] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState(paramTopicId ?? '');
  const [loadedQuestions, setLoadedQuestions] = useState<QuestionPayload[]>([]);
  const [activeGameConfigId, setActiveGameConfigId] = useState<string | undefined>(paramGameId ?? undefined);

  const [mode, setMode] = useState<GameMode>(quickStart ? 'quick_race' : 'learning_race');
  const [laps, setLaps] = useState(2);
  const [aiCount, setAiCount] = useState(quickStart ? 3 : 4);
  const [aiDifficulty, setAiDifficulty] = useState<AIDifficulty>('normal');
  const [equalPerformanceMode, setEqualPerformanceMode] = useState(true);
  const [isRacing, setIsRacing] = useState(quickStart);

  useEffect(() => {
    if (paramTrack && TRACKS.some((t) => t.id === paramTrack)) {
      setSelectedTrackId(paramTrack);
    }
  }, [paramTrack, setSelectedTrackId]);

  useEffect(() => {
    fetch('/api/v1/curriculum/tree')
      .then((r) => r.json())
      .then((json: { ok: boolean; data?: { gradeLevels: GradeOption[]; topics: CurriculumTopicOption[] } }) => {
        if (!json.ok || !json.data) return;
        setGrades(json.data.gradeLevels);
        setTopics(json.data.topics);
        const matchTopic = paramTopicId
          ? json.data.topics.find((t) => t.id === paramTopicId)
          : paramGameId
            ? json.data.topics.find((t) => t.publishedGameId === paramGameId)
            : json.data.topics[0];
        if (matchTopic) {
          setSelectedGradeId(matchTopic.gradeLevelId);
          setSelectedTopicId(matchTopic.id);
          setActiveGameConfigId(matchTopic.publishedGameId ?? paramGameId ?? undefined);
        } else if (json.data.gradeLevels[0]) {
          setSelectedGradeId(json.data.gradeLevels[0].id);
        }
      })
      .catch(() => {});
  }, [paramGameId, paramTopicId]);

  const gradeTopics = topics.filter((t) => t.gradeLevelId === selectedGradeId);
  const firstGradeTopicId = gradeTopics[0]?.id ?? '';
  const firstGradeTopicGameId = gradeTopics[0]?.publishedGameId ?? undefined;

  useEffect(() => {
    if (!selectedGradeId || !firstGradeTopicId) return;
    const exists = topics.some((t) => t.gradeLevelId === selectedGradeId && t.id === selectedTopicId);
    if (!exists) {
      setSelectedTopicId(firstGradeTopicId);
      setActiveGameConfigId(firstGradeTopicGameId);
    }
  }, [selectedGradeId, firstGradeTopicId, firstGradeTopicGameId, selectedTopicId, topics]);

  // Automatically fetch questions whenever selectedTopicId or paramGameId changes (with IndexedDB offline fallback)
  useEffect(() => {
    const query = paramGameId
      ? `gameConfigId=${encodeURIComponent(paramGameId)}`
      : selectedTopicId
        ? `topicId=${encodeURIComponent(selectedTopicId)}`
        : '';
    if (!query) return;

    const cacheKey = paramGameId ?? selectedTopicId;
    fetch(`/api/v1/curriculum/play-questions?${query}`)
      .then((r) => r.json())
      .then((json: { ok: boolean; data?: { questions: QuestionPayload[]; title: string } }) => {
        if (json.ok && json.data) {
          setLoadedQuestions(json.data.questions);
          void cacheQuestionPackOffline({
            key: cacheKey,
            title: json.data.title,
            questions: json.data.questions,
            cachedAt: new Date().toISOString()
          });
        }
      })
      .catch(async () => {
        const offline = await getOfflineQuestionPack(cacheKey);
        if (offline) setLoadedQuestions(offline.questions);
      });
  }, [selectedTopicId, paramGameId]);

  if (isRacing) {
    return (
      <div className="fixed inset-x-0 top-14 bottom-0 z-10 bg-[#0B1021]">
        <RacingCanvas
          mode={mode}
          trackId={selectedTrackId}
          vehicleId={selectedVehicleId}
          laps={laps}
          aiCount={mode === 'time_trial' || mode === 'academic_challenge' ? 0 : aiCount}
          aiDifficulty={aiDifficulty}
          equalPerformanceMode={equalPerformanceMode}
          questions={loadedQuestions}
          gameConfigId={activeGameConfigId}
          assignmentId={paramAssignmentId}
          onExit={() => setIsRacing(false)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Solo Race &amp; Learning Setup</h1>
          <p className="text-sm text-slate-400">
            Pilih kelas &amp; materi untuk memuat soal otomatis, atur lintasan &amp; AI, lalu mulai balapan 3D.
          </p>
        </div>
        <Link to="/" className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold">
          ← Home
        </Link>
      </div>

      {/* Automatic Grade & Topic Question Selector */}
      <div className="rounded-2xl border border-cyan-500/30 bg-[#111827] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase text-cyan-300">
            Materi Pembelajaran Otomatis ({loadedQuestions.length} Soal Siap)
          </span>
          <Link to="/learning" className="text-xs text-purple-300 hover:underline">
            Buka Kurikulum Lengkap →
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Kelas (Klik untuk Muat Topik)</label>
            <select
              value={selectedGradeId}
              onChange={(e) => setSelectedGradeId(e.target.value)}
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white"
            >
              {grades.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Materi Bahasa Inggris</label>
            <select
              value={selectedTopicId}
              onChange={(e) => {
                const topic = topics.find((t) => t.id === e.target.value);
                setSelectedTopicId(e.target.value);
                setActiveGameConfigId(topic?.publishedGameId ?? undefined);
              }}
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white"
            >
              {gradeTopics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.questionCount} soal)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {SOLO_MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`text-left rounded-xl border p-4 transition cursor-pointer ${
              mode === m.id
                ? 'border-cyan-400 bg-cyan-950/35'
                : 'border-slate-800 bg-[#111827] hover:border-slate-600'
            }`}
          >
            <div className="font-bold text-white text-sm">{m.label}</div>
            <div className="text-xs text-slate-400 mt-1">{m.desc}</div>
          </button>
        ))}
      </div>

      {/* Vehicle & Track Selectors */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5 space-y-3">
          <label className="block text-xs font-bold uppercase text-cyan-300">Vehicle</label>
          <select
            value={selectedVehicleId}
            onChange={(e) => setSelectedVehicleId(e.target.value as VehicleId)}
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white"
          >
            {VEHICLES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} (Top {v.stats.topSpeed} m/s • Handling {v.stats.handling})
              </option>
            ))}
          </select>

          <label className="block text-xs font-bold uppercase text-purple-300 pt-2">Track</label>
          <select
            value={selectedTrackId}
            onChange={(e) => setSelectedTrackId(e.target.value as TrackId)}
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2.5 text-sm text-white"
          >
            {TRACKS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} — {t.biome} ({t.lengthMeters}m)
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Laps</label>
              <input
                type="number"
                min={1}
                max={10}
                value={laps}
                onChange={(e) => setLaps(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">AI Opponents</label>
              <input
                type="number"
                min={0}
                max={7}
                disabled={mode === 'time_trial' || mode === 'academic_challenge'}
                value={mode === 'time_trial' || mode === 'academic_challenge' ? 0 : aiCount}
                onChange={(e) => setAiCount(Math.max(0, Math.min(7, Number(e.target.value) || 0)))}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white disabled:opacity-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-400 mb-1">AI Difficulty</label>
            <div className="flex flex-wrap gap-1.5">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setAiDifficulty(d)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                    aiDifficulty === d ? 'bg-[#2563EB] text-white' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={equalPerformanceMode}
              onChange={(e) => setEqualPerformanceMode(e.target.checked)}
            />
            Equal Performance Mode (setara untuk asesmen adil)
          </label>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setIsRacing(true)}
        className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#2563EB] to-[#06B6D4] hover:brightness-110 text-white font-black tracking-wide text-base shadow-lg shadow-cyan-500/20 cursor-pointer"
      >
        START 3D RACE →
      </button>
    </div>
  );
}
