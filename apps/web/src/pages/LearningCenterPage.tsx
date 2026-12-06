import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { QuestionPayload, TrackId } from '@edu-racing/shared';
import { cacheQuestionPackOffline } from '../offline/offlineCache.js';

interface GradeLevel {
  id: string;
  educationLevelId: string;
  name: string;
  sortOrder: number;
}

interface CurriculumTopic {
  id: string;
  subjectId: string;
  gradeLevelId: string;
  title: string;
  subtopic: string;
  description: string;
  kurmerTag: string;
  questionBankId: string | null;
  questionCount: number;
  publishedGameId: string | null;
  recommendedTrackId: TrackId;
}

interface CurriculumTree {
  gradeLevels: GradeLevel[];
  subjects: Array<{ id: string; code: string; name: string }>;
  topics: CurriculumTopic[];
}

export function LearningCenterPage() {
  const navigate = useNavigate();
  const [tree, setTree] = useState<CurriculumTree | null>(null);
  const [selectedGradeId, setSelectedGradeId] = useState<string>('');
  const [selectedTopic, setSelectedTopic] = useState<CurriculumTopic | null>(null);
  const [questions, setQuestions] = useState<QuestionPayload[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/v1/curriculum/tree')
      .then((r) => r.json())
      .then((json: { ok: boolean; data?: CurriculumTree }) => {
        if (json.ok && json.data) {
          setTree(json.data);
          const firstGrade = json.data.gradeLevels[0];
          if (firstGrade) setSelectedGradeId(firstGrade.id);
        }
      })
      .catch(() => setError('Gagal memuat struktur kurikulum dari server.'));
  }, []);

  const gradeTopics = (tree?.topics ?? []).filter((t) => t.gradeLevelId === selectedGradeId);
  const firstGradeTopicId = gradeTopics[0]?.id ?? '';

  const loadTopicQuestions = async (topic: CurriculumTopic) => {
    setSelectedTopic(topic);
    setLoadingQuestions(true);
    setError(null);
    try {
      const res = await fetch(`/api/v1/curriculum/play-questions?topicId=${encodeURIComponent(topic.id)}`);
      const json = (await res.json()) as {
        ok: boolean;
        data?: { questions: QuestionPayload[]; title: string };
        error?: { message: string };
      };
      if (!res.ok || !json.ok || !json.data) {
        setQuestions([]);
        setError(json.error?.message ?? 'Soal belum tersedia.');
      } else {
        setQuestions(json.data.questions);
        await cacheQuestionPackOffline({
          key: topic.id,
          title: json.data.title,
          questions: json.data.questions,
          cachedAt: new Date().toISOString()
        });
      }
    } catch {
      setError('Gagal mengambil soal otomatis dari backend.');
    } finally {
      setLoadingQuestions(false);
    }
  };

  useEffect(() => {
    const firstTopic = (tree?.topics ?? []).find((t) => t.id === firstGradeTopicId);
    if (!firstTopic) {
      setSelectedTopic(null);
      setQuestions([]);
      return;
    }
    void loadTopicQuestions(firstTopic);
  }, [selectedGradeId, firstGradeTopicId, tree]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-300">
            Kurikulum Merdeka 2025/2026 • Dynamic Database Content
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Learning Center — Bahasa Inggris SMA
          </h1>
          <p className="text-sm text-slate-400">
            Klik kelas (X, XI, atau XII) untuk memuat materi &amp; bank soal otomatis tanpa deployment ulang.
          </p>
        </div>
        <Link to="/" className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold">
          ← Home
        </Link>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-950/30 p-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* Grade Selector Tabs (Klik Kelas -> Auto-load Materi & Soal) */}
      <div className="flex flex-wrap gap-3">
        {(tree?.gradeLevels ?? []).map((g) => {
          const active = g.id === selectedGradeId;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedGradeId(g.id)}
              className={`px-5 py-3 rounded-2xl border font-bold text-sm transition cursor-pointer ${
                active
                  ? 'border-cyan-400 bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white shadow-lg shadow-cyan-500/20'
                  : 'border-slate-800 bg-[#111827] text-slate-300 hover:border-slate-600'
              }`}
            >
              {g.name} {g.name !== 'Kelas X' ? '• WAJIB KURMER' : '• KURMER 2025/2026'}
            </button>
          );
        })}
      </div>

      {/* Topic Grid & Automatic Question Preview */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
            Daftar Materi ({gradeTopics.length} Topik)
          </h2>
          {gradeTopics.map((topic, idx) => {
            const active = selectedTopic?.id === topic.id;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => void loadTopicQuestions(topic)}
                className={`w-full text-left rounded-2xl border p-4 transition cursor-pointer ${
                  active
                    ? 'border-cyan-400 bg-cyan-950/40'
                    : 'border-slate-800 bg-[#111827] hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white text-sm">
                    {idx + 1}. {topic.title}
                  </span>
                  <span className="shrink-0 text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-amber-300">
                    {topic.questionCount} Soal
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">{topic.subtopic}</p>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#111827] p-5 space-y-4">
          {selectedTopic ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <span className="text-[11px] font-mono uppercase text-purple-300">
                    {selectedTopic.kurmerTag}
                  </span>
                  <h2 className="text-xl font-black text-white">{selectedTopic.title}</h2>
                  <p className="text-xs text-slate-400 mt-1">{selectedTopic.description}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/play/solo?gameId=${encodeURIComponent(selectedTopic.publishedGameId ?? '')}&topicId=${encodeURIComponent(selectedTopic.id)}&trackId=${selectedTopic.recommendedTrackId}`
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#06B6D4] font-bold text-xs text-white cursor-pointer"
                  >
                    ▶ Balapan Solo dengan Materi Ini
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/play/classroom?gameId=${encodeURIComponent(selectedTopic.publishedGameId ?? '')}`
                      )
                    }
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 font-bold text-xs text-white cursor-pointer"
                  >
                    🏁 Buat Room Mabar
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Pratinjau Soal Otomatis (Tersimpan juga untuk Offline Solo)</span>
                  <span>{loadingQuestions ? 'Memuat...' : `${questions.length} butir dimuat`}</span>
                </div>
                <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                  {questions.map((item, idx) => (
                    <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono text-cyan-300">
                        <span>Soal #{idx + 1} • {item.questionType.replace(/_/g, ' ')}</span>
                        <span>{item.cognitiveLevel} ({item.cognitiveTier})</span>
                      </div>
                      {item.stimulusText && (
                        <p className="text-xs italic text-slate-300 bg-slate-950/70 p-2 rounded">
                          {item.stimulusText}
                        </p>
                      )}
                      <p className="text-sm font-semibold text-white">{item.prompt}</p>
                      {item.options.length > 0 && (
                        <div className="grid sm:grid-cols-2 gap-1 text-xs text-slate-300 pt-1">
                          {item.options.map((o) => (
                            <div key={o.id}>
                              <span className="font-bold text-amber-400">{o.label}.</span> {o.text}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-400">Pilih kelas dan materi di sebelah kiri.</p>
          )}
        </div>
      </div>
    </div>
  );
}
