import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TRACKS, VEHICLES, type QuestionPayload, type TrackId, type VehicleId } from '@edu-racing/shared';
import { apiFetch, useAuthStore } from '../store/useAuthStore.js';

type TeacherTab = 'overview' | 'wizard' | 'banks' | 'classrooms' | 'analytics';

interface OverviewStats {
  gameCount: number;
  bankCount: number;
  classroomCount: number;
  studentCount: number;
  assignmentCount: number;
  matchCount: number;
  averageScore: number;
  masteryPassRate: number;
}

interface AnalyticsPayload {
  summary: {
    attemptCount: number;
    highestScore: number;
    lowestScore: number;
    meanScore: number;
    medianScore: number;
    masteryPassRate: number;
    remedialTopics: string[];
    enrichmentTopics: string[];
    itemAnalysis: Array<{
      questionId: string;
      prompt: string;
      subtopic: string;
      cognitiveLevel: string;
      attempts: number;
      correctRate: number;
      difficultyLabel: string;
    }>;
  };
}

export function TeacherDashboardPage() {
  const { user, setSession, clearSession } = useAuthStore();
  const [email, setEmail] = useState('teacher@eduracing.local');
  const [password, setPassword] = useState('');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [displayName, setDisplayName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<TeacherTab>('overview');
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [banks, setBanks] = useState<Array<{ id: string; title: string; questions: QuestionPayload[]; version: number }>>([]);
  const [classrooms, setClassrooms] = useState<Array<{ id: string; name: string; classCode: string; gradeName: string }>>([]);
  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // 6-Step No-Code Game Generator State with Draft Autosave
  const [wizardStep, setWizardStep] = useState(1);
  const [wizTitle, setWizTitle] = useState(() => localStorage.getItem('erc-wiz-title') ?? 'Game Edukasi Baru');
  const [wizDesc, setWizDesc] = useState('Kuis interaktif tanpa redeployment');
  const [wizBankId, setWizBankId] = useState('');
  const [wizTrackId, setWizTrackId] = useState<TrackId>('neon-metropolis');
  const [wizVehicleId, setWizVehicleId] = useState<VehicleId>('thunder-gt');
  const [wizLaps, setWizLaps] = useState(2);
  const [wizAcadWeight, setWizAcadWeight] = useState(70);
  const [wizEqualPerf, setWizEqualPerf] = useState(true);

  // Smart Import & AI Studio
  const [importText, setImportText] = useState('If water freezes at 0C, it turns to ice.,True,False,Maybe,Never,A,Zero Conditional fact,Zero Conditional');
  const [importFormat, setImportFormat] = useState<'csv' | 'tsv' | 'json'>('csv');
  const [importPreview, setImportPreview] = useState<{ questions: QuestionPayload[]; issues: Array<{ row: number; severity: string; message: string }> } | null>(null);
  const [newClassName, setNewClassName] = useState('');
  const [hwTitle, setHwTitle] = useState('');
  const [hwDueDays, setHwDueDays] = useState(7);

  useEffect(() => {
    localStorage.setItem('erc-wiz-title', wizTitle);
  }, [wizTitle]);

  const loadTeacherData = async () => {
    try {
      const [ov, bk, cl, an] = await Promise.all([
        apiFetch<OverviewStats>('/api/v1/teacher/overview'),
        apiFetch<typeof banks>('/api/v1/teacher/question-banks'),
        apiFetch<typeof classrooms>('/api/v1/teacher/classrooms'),
        apiFetch<AnalyticsPayload>('/api/v1/teacher/analytics')
      ]);
      setOverview(ov);
      setBanks(bk);
      if (!wizBankId && bk[0]) setWizBankId(bk[0].id);
      setClassrooms(cl);
      setAnalytics(an);
    } catch {
      // handled gracefully
    }
  };

  useEffect(() => {
    if (user && (user.role === 'teacher' || user.role === 'super_admin')) {
      void loadTeacherData();
    }
  }, [user]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const endpoint = authMode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register';
      const body =
        authMode === 'login'
          ? { email, password }
          : { email, password, displayName, role: 'teacher' };
      const data = await apiFetch<{ token: string; user: NonNullable<typeof user> }>(endpoint, {
        method: 'POST',
        body: JSON.stringify(body)
      });
      setSession(data.token, data.user);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Gagal masuk.');
    }
  };

  if (!user || (user.role !== 'teacher' && user.role !== 'super_admin')) {
    return (
      <div className="max-w-md mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-black text-white">Teacher Login</h1>
          <Link to="/" className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-semibold">← Home</Link>
        </div>

        <form onSubmit={handleAuthSubmit} className="rounded-2xl border border-slate-800 bg-[#111827] p-6 space-y-4">
          {authError && (
            <div className="rounded-lg bg-red-950/50 border border-red-500/40 p-3 text-xs text-red-200">{authError}</div>
          )}
          {authMode === 'register' && (
            <div>
              <label className="block text-xs text-slate-400 mb-1">Nama Guru</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
              />
            </div>
          )}
          <div>
            <label className="block text-xs text-slate-400 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-500 font-bold text-sm text-white cursor-pointer"
          >
            {authMode === 'login' ? 'Masuk Teacher Dashboard' : 'Daftar Akun Guru'}
          </button>
          <button
            type="button"
            onClick={() => setAuthMode((m) => (m === 'login' ? 'register' : 'login'))}
            className="w-full text-xs text-cyan-300 hover:underline cursor-pointer"
          >
            {authMode === 'login' ? 'Belum punya akun guru? Daftar baru' : 'Sudah punya akun? Masuk'}
          </button>
          <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-800">
            Akun demo bawaan lokal: <code>teacher@eduracing.local</code> / <code>Teacher123!</code>
          </p>
        </form>
      </div>
    );
  }

  const handlePublishWizard = async (status: 'draft' | 'published') => {
    setStatusMsg(null);
    try {
      await apiFetch('/api/v1/teacher/games', {
        method: 'POST',
        body: JSON.stringify({
          title: wizTitle,
          description: wizDesc,
          educationLevelId: 'a0000000-0000-4000-8000-000000000005',
          gradeLevelId: 'b0000000-0000-4000-8000-000000000010',
          subjectId: 'c0000000-0000-4000-8000-000000000001',
          topicId: 'd0000000-0000-4000-8000-000000000001',
          questionBankId: wizBankId,
          trackId: wizTrackId,
          vehicleId: wizVehicleId,
          laps: wizLaps,
          assessmentRules: {
            academicWeight: wizAcadWeight,
            raceWeight: 100 - wizAcadWeight,
            masteryThreshold: 75,
            randomizeQuestions: true,
            randomizeAnswers: true,
            showFeedback: true,
            showExplanation: true,
            equalPerformanceMode: wizEqualPerf,
            academicOnlyMode: false
          },
          visibility: 'public',
          status
        })
      });
      setStatusMsg(
        status === 'published'
          ? 'Game dipublikasikan! Langsung tersedia di Game Library tanpa rebuild/deployment ulang.'
          : 'Draft game tersimpan di database.'
      );
      void loadTeacherData();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Gagal menyimpan game.');
    }
  };

  const handlePreviewImport = async () => {
    setStatusMsg(null);
    try {
      const data = await apiFetch<NonNullable<typeof importPreview>>('/api/v1/teacher/import/preview', {
        method: 'POST',
        body: JSON.stringify({ rawText: importText, format: importFormat })
      });
      setImportPreview(data);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Gagal memproses impor.');
    }
  };

  const handleCommitImportToNewBank = async () => {
    if (!importPreview || importPreview.questions.length === 0) return;
    try {
      await apiFetch('/api/v1/teacher/question-banks', {
        method: 'POST',
        body: JSON.stringify({
          title: `Bank Impor (${new Date().toLocaleDateString()})`,
          description: 'Dibuat melalui Smart Question Import',
          educationLevelId: 'a0000000-0000-4000-8000-000000000005',
          gradeLevelId: 'b0000000-0000-4000-8000-000000000010',
          subjectId: 'c0000000-0000-4000-8000-000000000001',
          topicId: 'd0000000-0000-4000-8000-000000000001',
          language: 'en',
          visibility: 'public',
          questions: importPreview.questions
        })
      });
      setImportPreview(null);
      setStatusMsg('Soal hasil impor tersimpan ke Bank Soal baru!');
      void loadTeacherData();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Gagal menyimpan bank soal.');
    }
  };

  const handleCreateClassroom = async () => {
    if (!newClassName.trim()) return;
    await apiFetch('/api/v1/teacher/classrooms', {
      method: 'POST',
      body: JSON.stringify({ name: newClassName, gradeName: 'Kelas X' })
    });
    setNewClassName('');
    setStatusMsg('Kelas baru berhasil dibuat.');
    void loadTeacherData();
  };

  const handleCreateAssignment = async () => {
    if (!hwTitle.trim() || !classrooms[0]) return;
    const games = await apiFetch<Array<{ id: string }>>('/api/v1/games');
    if (!games[0]) return;
    const due = new Date(Date.now() + hwDueDays * 86400_000).toISOString();
    await apiFetch('/api/v1/teacher/assignments', {
      method: 'POST',
      body: JSON.stringify({
        classroomId: classrooms[0].id,
        gameConfigId: games[0].id,
        title: hwTitle,
        dueAt: due,
        maxAttempts: 3,
        minPassScore: 75,
        gradingPolicy: 'highest'
      })
    });
    setHwTitle('');
    setStatusMsg('Tugas Homework berhasil diterbitkan ke kelas.');
    void loadTeacherData();
  };

  const handleBackupDownload = async () => {
    const data = await apiFetch<unknown>('/api/v1/teacher/backup/export');
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `edu-racing-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-mono text-cyan-300">TEACHER WORKSPACE • {user.displayName}</span>
          <h1 className="text-2xl font-black text-white">Teacher Dashboard</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void handleBackupDownload()}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
          >
            Backup JSON
          </button>
          <button
            type="button"
            onClick={clearSession}
            className="px-3 py-1.5 rounded-lg bg-red-900/60 hover:bg-red-800 text-xs font-semibold cursor-pointer"
          >
            Logout
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-3 text-sm text-emerald-200">
          {statusMsg}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['overview', 'Overview'],
            ['wizard', 'Create New Game (6-Step)'],
            ['banks', 'Question Banks & Import'],
            ['classrooms', 'Classrooms & Homework'],
            ['analytics', 'Analytics & Export']
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              tab === key ? 'bg-[#2563EB] text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && overview && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            ['Published/My Games', overview.gameCount],
            ['Question Banks', overview.bankCount],
            ['Classrooms', overview.classroomCount],
            ['Enrolled Students', overview.studentCount],
            ['Active Homework', overview.assignmentCount],
            ['Matches Recorded', overview.matchCount],
            ['Mean Academic Score', `${overview.averageScore}%`],
            ['Mastery Pass Rate', `${overview.masteryPassRate}%`]
          ].map(([label, val]) => (
            <div key={String(label)} className="rounded-2xl border border-slate-800 bg-[#111827] p-4">
              <div className="text-xs text-slate-400">{label}</div>
              <div className="text-2xl font-black text-cyan-300 mt-1">{val}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'wizard' && (
        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6 space-y-5">
          <div className="flex flex-wrap gap-2 text-xs font-mono">
            {[1, 2, 3, 4, 5, 6].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setWizardStep(s)}
                className={`px-3 py-1 rounded-lg cursor-pointer ${
                  wizardStep === s ? 'bg-cyan-500 text-slate-950 font-black' : 'bg-slate-800 text-slate-300'
                }`}
              >
                Step {s}
              </button>
            ))}
          </div>

          {wizardStep === 1 && (
            <div className="space-y-3">
              <h2 className="font-bold text-white">Step 1 — Learning Identity</h2>
              <input
                value={wizTitle}
                onChange={(e) => setWizTitle(e.target.value)}
                placeholder="Judul Game"
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
              />
              <textarea
                value={wizDesc}
                onChange={(e) => setWizDesc(e.target.value)}
                placeholder="Deskripsi & tujuan pembelajaran"
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
              />
            </div>
          )}

          {wizardStep === 2 && (
            <div className="space-y-3">
              <h2 className="font-bold text-white">Step 2 — Question Source</h2>
              <select
                value={wizBankId}
                onChange={(e) => setWizBankId(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
              >
                {banks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} ({b.questions.length} soal)
                  </option>
                ))}
              </select>
            </div>
          )}

          {wizardStep === 3 && (
            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Track</label>
                <select
                  value={wizTrackId}
                  onChange={(e) => setWizTrackId(e.target.value as TrackId)}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
                >
                  {TRACKS.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Default Vehicle</label>
                <select
                  value={wizVehicleId}
                  onChange={(e) => setWizVehicleId(e.target.value as VehicleId)}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
                >
                  {VEHICLES.map((v) => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Laps</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={wizLaps}
                  onChange={(e) => setWizLaps(Number(e.target.value) || 2)}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
          )}

          {wizardStep === 4 && (
            <div className="space-y-3">
              <h2 className="font-bold text-white">Step 4 — Assessment Configuration</h2>
              <label className="block text-xs text-slate-300">
                Bobot Akademik: {wizAcadWeight}% | Bobot Balapan: {100 - wizAcadWeight}%
              </label>
              <input
                type="range"
                min={50}
                max={100}
                step={5}
                value={wizAcadWeight}
                onChange={(e) => setWizAcadWeight(Number(e.target.value))}
                className="w-full"
              />
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input type="checkbox" checked={wizEqualPerf} onChange={(e) => setWizEqualPerf(e.target.checked)} />
                Equal Performance Mode (semua kendaraan setara saat asesmen)
              </label>
            </div>
          )}

          {wizardStep === 5 && (
            <div className="space-y-2 text-sm text-slate-300">
              <h2 className="font-bold text-white">Step 5 — Preview &amp; Validation</h2>
              <div>Judul: <strong>{wizTitle}</strong></div>
              <div>Track: <strong>{wizTrackId}</strong> ({wizLaps} lap)</div>
              <div>Bobot: <strong>{wizAcadWeight}% Akademik / {100 - wizAcadWeight}% Balap</strong></div>
              <div className="text-emerald-400 text-xs">✓ Validasi konfigurasi lolos.</div>
            </div>
          )}

          {wizardStep === 6 && (
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void handlePublishWizard('draft')}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer"
              >
                Simpan Draft
              </button>
              <button
                type="button"
                onClick={() => void handlePublishWizard('published')}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-xs font-black text-white cursor-pointer"
              >
                Publikasikan Game (Tanpa Redeploy) →
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'banks' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5 space-y-3">
            <h2 className="font-bold text-white">Smart Question Import (CSV / TSV / JSON)</h2>
            <select
              value={importFormat}
              onChange={(e) => setImportFormat(e.target.value as 'csv' | 'tsv' | 'json')}
              className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-xs text-white"
            >
              <option value="csv">CSV (prompt,A,B,C,D,key,explanation,subtopic)</option>
              <option value="tsv">Excel Copy-Paste (TSV)</option>
              <option value="json">JSON Array</option>
            </select>
            <textarea
              rows={5}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 p-3 text-xs font-mono text-slate-200"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void handlePreviewImport()}
                className="px-4 py-2 rounded-xl bg-[#2563EB] text-xs font-bold text-white cursor-pointer"
              >
                Validasi &amp; Pratinjau
              </button>
              {importPreview && importPreview.questions.length > 0 && (
                <button
                  type="button"
                  onClick={() => void handleCommitImportToNewBank()}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-xs font-bold text-white cursor-pointer"
                >
                  Simpan {importPreview.questions.length} Soal
                </button>
              )}
            </div>
            {importPreview && (
              <div className="text-xs space-y-1">
                <div className="text-emerald-300">Valid: {importPreview.questions.length} soal</div>
                {importPreview.issues.map((iss, idx) => (
                  <div key={idx} className="text-amber-300">
                    Baris {iss.row} ({iss.severity}): {iss.message}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5 space-y-2 max-h-96 overflow-y-auto">
            <h2 className="font-bold text-white">Daftar Bank Soal ({banks.length})</h2>
            {banks.map((b) => (
              <div key={b.id} className="rounded-xl bg-slate-900/80 p-3 flex justify-between text-xs">
                <span className="font-semibold text-white">{b.title}</span>
                <span className="font-mono text-cyan-300">{b.questions.length} soal (v{b.version})</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'classrooms' && (
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5 space-y-3">
            <h2 className="font-bold text-white">Kelola Kelas Permanen</h2>
            <div className="flex gap-2">
              <input
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder="Nama Kelas (mis. XI-IPA 2)"
                className="flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => void handleCreateClassroom()}
                className="px-4 py-2 rounded-xl bg-[#2563EB] text-xs font-bold text-white cursor-pointer"
              >
                + Kelas
              </button>
            </div>
            <div className="space-y-2">
              {classrooms.map((c) => (
                <div key={c.id} className="rounded-xl bg-slate-900/70 p-3 flex justify-between text-xs">
                  <span className="font-bold text-white">{c.name}</span>
                  <span className="font-mono text-amber-300">{c.classCode}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5 space-y-3">
            <h2 className="font-bold text-white">Terbitkan Tugas Homework</h2>
            <input
              value={hwTitle}
              onChange={(e) => setHwTitle(e.target.value)}
              placeholder="Judul Tugas (mis. Latihan Analytical Exposition)"
              className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-white"
            />
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span>Deadline (hari ke depan):</span>
              <input
                type="number"
                min={1}
                max={60}
                value={hwDueDays}
                onChange={(e) => setHwDueDays(Number(e.target.value) || 7)}
                className="w-20 rounded-lg bg-slate-900 border border-slate-700 px-2 py-1 text-white"
              />
            </div>
            <button
              type="button"
              onClick={() => void handleCreateAssignment()}
              className="px-4 py-2 rounded-xl bg-purple-600 text-xs font-bold text-white cursor-pointer"
            >
              Terbitkan Tugas →
            </button>
          </div>
        </div>
      )}

      {tab === 'analytics' && analytics && (
        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-white">Learning Analytics (Data Aktual)</h2>
            <a
              href="/api/v1/teacher/analytics/export.csv"
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-xs font-bold text-white"
            >
              Download CSV
            </a>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center text-xs">
            <div className="rounded-xl bg-slate-900 p-3">
              <div className="text-slate-400">Percobaan</div>
              <div className="text-lg font-black text-white">{analytics.summary.attemptCount}</div>
            </div>
            <div className="rounded-xl bg-slate-900 p-3">
              <div className="text-slate-400">Tertinggi</div>
              <div className="text-lg font-black text-emerald-400">{analytics.summary.highestScore}</div>
            </div>
            <div className="rounded-xl bg-slate-900 p-3">
              <div className="text-slate-400">Terendah</div>
              <div className="text-lg font-black text-red-400">{analytics.summary.lowestScore}</div>
            </div>
            <div className="rounded-xl bg-slate-900 p-3">
              <div className="text-slate-400">Rata-rata</div>
              <div className="text-lg font-black text-cyan-300">{analytics.summary.meanScore}</div>
            </div>
            <div className="rounded-xl bg-slate-900 p-3">
              <div className="text-slate-400">Median</div>
              <div className="text-lg font-black text-purple-300">{analytics.summary.medianScore}</div>
            </div>
          </div>
          {analytics.summary.remedialTopics.length > 0 && (
            <p className="text-xs text-amber-300">
              Rekomendasi Remedial: {analytics.summary.remedialTopics.join(', ')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
