import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch, useAuthStore } from '../store/useAuthStore.js';

export function HomeworkPage() {
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState<
    Array<{ id: string; title: string; gameConfigId: string; dueAt: string; maxAttempts: number; minPassScore: number; shareCode: string }>
  >([]);

  useEffect(() => {
    fetch('/api/v1/assignments/public')
      .then((r) => r.json())
      .then((json: { ok: boolean; data?: typeof assignments }) => {
        if (json.ok && json.data) setAssignments(json.data);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Homework &amp; Assignments</h1>
          <p className="text-sm text-slate-400">Kerjakan tugas mandiri sebelum batas waktu server berakhir.</p>
        </div>
        <Link to="/" className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-semibold">← Home</Link>
      </div>

      {assignments.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6 text-sm text-slate-400">
          Belum ada tugas aktif dari guru. Guru dapat menerbitkan tugas melalui Teacher Dashboard.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {assignments.map((a) => (
            <div key={a.id} className="rounded-2xl border border-slate-800 bg-[#111827] p-5 space-y-3">
              <div className="flex justify-between text-xs font-mono text-amber-300">
                <span>{a.shareCode}</span>
                <span>Max {a.maxAttempts}x</span>
              </div>
              <h2 className="font-bold text-white">{a.title}</h2>
              <p className="text-xs text-slate-400">
                Deadline: {new Date(a.dueAt).toLocaleString()} • KKM: {a.minPassScore}%
              </p>
              <button
                type="button"
                onClick={() => navigate(`/play/solo?gameId=${encodeURIComponent(a.gameConfigId)}&assignmentId=${encodeURIComponent(a.id)}`)}
                className="w-full py-2 rounded-xl bg-[#2563EB] hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
              >
                Kerjakan Sekarang →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function LeaderboardPage() {
  const [rows, setRows] = useState<
    Array<{ id: string; nickname: string; academicScore: number; raceScore: number; championshipScore: number; passedMastery: boolean }>
  >([]);

  useEffect(() => {
    fetch('/api/v1/leaderboard')
      .then((r) => r.json())
      .then((json: { ok: boolean; data?: typeof rows }) => {
        if (json.ok && json.data) setRows(json.data);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-white">Championship Leaderboard</h1>
        <Link to="/" className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-semibold">← Home</Link>
      </div>
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6 text-sm text-slate-400">
          Belum ada catatan pertandingan. Selesaikan balapan Solo atau Multiplayer untuk mencatat skor nyata!
        </div>
      ) : (
        <div className="space-y-2">
          {rows.map((r, idx) => (
            <div key={r.id} className="rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 flex items-center justify-between text-sm">
              <div className="flex items-center gap-3">
                <span className="font-black text-amber-400">#{idx + 1}</span>
                <span className="font-bold text-white">{r.nickname}</span>
              </div>
              <div className="text-xs font-mono text-cyan-300">
                Acad {r.academicScore}% • Champ {r.championshipScore} pts
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AchievementsPage() {
  const { user } = useAuthStore();
  const [certCode, setCertCode] = useState('');
  const [verifiedCert, setVerifiedCert] = useState<{
    certificateCode: string;
    studentName: string;
    subjectName: string;
    topicName: string;
    academicScore: number;
    issuedAt: string;
  } | null>(null);
  const [certError, setCertError] = useState<string | null>(null);

  const items = [
    ['first-race', 'First Race', 'Selesaikan balapan resmi pertama Anda'],
    ['grammar-champion', 'Grammar Champion', 'Raih nilai >= 90% pada materi Bahasa Inggris'],
    ['math-master', 'Math Master', 'Raih nilai >= 90% pada materi Matematika'],
    ['perfect-score', 'Perfect Score', 'Raih 100% Academic Score'],
    ['speed-legend', 'Speed Legend', 'Juara 1 pada balapan 10+ peserta'],
    ['consistent-learner', 'Consistent Learner', 'Selesaikan 5 balapan belajar'],
    ['team-hero', 'Team Hero', 'Bawa tim Anda juara pada Team Championship'],
    ['learning-explorer', 'Learning Explorer', 'Pelajari materi lintas mata pelajaran']
  ] as const;

  const verifyCert = async (e: React.FormEvent) => {
    e.preventDefault();
    setCertError(null);
    setVerifiedCert(null);
    try {
      const res = await fetch(`/api/v1/certificates/verify/${encodeURIComponent(certCode.trim())}`);
      const json = (await res.json()) as { ok: boolean; data?: typeof verifiedCert; error?: { message: string } };
      if (!json.ok || !json.data) {
        setCertError(json.error?.message ?? 'Sertifikat tidak ditemukan.');
      } else {
        setVerifiedCert(json.data);
      }
    } catch {
      setCertError('Gagal memverifikasi sertifikat.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-white">Achievements &amp; Certificate Verification</h1>
        <Link to="/" className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-semibold">← Home</Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {items.map(([id, name, desc]) => {
          const unlocked = user?.unlockedAchievements.includes(id) ?? false;
          return (
            <div
              key={id}
              className={`rounded-2xl border p-4 space-y-1 ${
                unlocked ? 'border-amber-400 bg-amber-950/20' : 'border-slate-800 bg-[#111827] opacity-75'
              }`}
            >
              <div className="text-xs font-mono text-amber-300">{unlocked ? '★ UNLOCKED' : 'LOCKED'}</div>
              <div className="font-bold text-white text-sm">{name}</div>
              <div className="text-xs text-slate-400">{desc}</div>
            </div>
          );
        })}
      </div>

      <form onSubmit={verifyCert} className="rounded-2xl border border-slate-800 bg-[#111827] p-5 space-y-3">
        <h2 className="font-bold text-white">Verifikasi Sertifikat Digital</h2>
        <div className="flex gap-2">
          <input
            value={certCode}
            onChange={(e) => setCertCode(e.target.value)}
            placeholder="Masukkan Certificate ID (mis. ERC-1A2B3C4D)"
            className="flex-1 rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs font-mono text-white"
          />
          <button type="submit" className="px-4 py-2 rounded-xl bg-[#2563EB] text-xs font-bold text-white cursor-pointer">
            Verifikasi
          </button>
        </div>
        {certError && <div className="text-xs text-red-300">{certError}</div>}
        {verifiedCert && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4 text-xs space-y-1 text-emerald-100">
            <div><strong>Sertifikat Sah:</strong> {verifiedCert.certificateCode}</div>
            <div><strong>Nama Siswa:</strong> {verifiedCert.studentName}</div>
            <div><strong>Materi:</strong> {verifiedCert.subjectName} — {verifiedCert.topicName}</div>
            <div><strong>Nilai Akademik:</strong> {verifiedCert.academicScore}%</div>
          </div>
        )}
      </form>
    </div>
  );
}

export function StudentCenterPage() {
  const { user, setSession, clearSession } = useAuthStore();
  const [email, setEmail] = useState('student@eduracing.local');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [summary, setSummary] = useState<{
    results: Array<{ id: string; academicScore: number; championshipScore: number; recordedAt: string }>;
    certificates: Array<{ id: string; certificateCode: string; topicName: string; academicScore: number }>;
  } | null>(null);

  useEffect(() => {
    if (!user) return;
    apiFetch<typeof summary>('/api/v1/student/summary')
      .then((d) => setSummary(d))
      .catch(() => {});
  }, [user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      const data = await apiFetch<{ token: string; user: NonNullable<typeof user> }>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      setSession(data.token, data.user);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Login gagal.');
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-black text-white">Student Center Login</h1>
          <Link to="/" className="px-3 py-1.5 rounded-lg bg-slate-800 text-xs font-semibold">← Home</Link>
        </div>
        <form onSubmit={handleLogin} className="rounded-2xl border border-slate-800 bg-[#111827] p-6 space-y-4">
          {err && <div className="text-xs text-red-300">{err}</div>}
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-white"
          />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-[#2563EB] font-bold text-sm text-white cursor-pointer">
            Masuk Student Center
          </button>
          <p className="text-[11px] text-slate-500">
            Akun demo siswa lokal: <code>student@eduracing.local</code> / <code>Student123!</code>
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Student Center — {user.displayName}</h1>
          <p className="text-xs text-cyan-300">Coins: {user.coins} • XP: {user.xp}</p>
        </div>
        <button type="button" onClick={clearSession} className="px-3 py-1.5 rounded-lg bg-red-900/60 text-xs font-semibold cursor-pointer">
          Logout
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5 space-y-2">
          <h2 className="font-bold text-white">Riwayat Nilai Akademik Saya</h2>
          {(summary?.results ?? []).length === 0 ? (
            <p className="text-xs text-slate-400">Belum ada hasil balapan tersimpan.</p>
          ) : (
            summary?.results.map((r) => (
              <div key={r.id} className="text-xs flex justify-between bg-slate-900 p-2.5 rounded-lg">
                <span>Akademik: {r.academicScore}%</span>
                <span className="text-amber-300">Champ: {r.championshipScore}</span>
              </div>
            ))
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5 space-y-2">
          <h2 className="font-bold text-white">Sertifikat Saya</h2>
          {(summary?.certificates ?? []).length === 0 ? (
            <p className="text-xs text-slate-400">Raih nilai minimal 75% untuk menerbitkan sertifikat.</p>
          ) : (
            summary?.certificates.map((c) => (
              <div key={c.id} className="text-xs bg-slate-900 p-2.5 rounded-lg">
                <div className="font-mono text-emerald-300">{c.certificateCode}</div>
                <div className="text-slate-300">{c.topicName} ({c.academicScore}%)</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminDashboardPage() {
  const { user } = useAuthStore();
  const [data, setData] = useState<{
    teacherCount: number;
    totalUsers: number;
    gameCount: number;
    questionBankCount: number;
    activeRooms: number;
    memoryRssMb: number;
    uptimeSec: number;
  } | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<typeof data>('/api/v1/admin/overview')
      .then((d) => setData(d))
      .catch((e) => setErr(e instanceof Error ? e.message : 'Akses Super Admin diperlukan.'));
  }, []);

  if (!user || user.role !== 'super_admin') {
    return (
      <div className="max-w-md mx-auto rounded-2xl border border-red-500/40 bg-[#111827] p-6 space-y-3">
        <h1 className="text-xl font-bold text-red-300">Akses Terbatas (Super Administrator)</h1>
        <p className="text-xs text-slate-300">{err ?? 'Hanya Super Administrator yang berwenang mengakses monitoring sistem.'}</p>
        <Link to="/" className="inline-block px-4 py-2 rounded-lg bg-slate-800 text-xs font-semibold">← Home</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-black text-white">Super Admin System Health</h1>
      {data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            ['Total Guru', data.teacherCount],
            ['Total Pengguna', data.totalUsers],
            ['Total Game', data.gameCount],
            ['Bank Soal', data.questionBankCount],
            ['Room Aktif', data.activeRooms],
            ['Memory RSS', `${data.memoryRssMb} MB`],
            ['Server Uptime', `${data.uptimeSec}s`]
          ].map(([k, v]) => (
            <div key={String(k)} className="rounded-2xl border border-slate-800 bg-[#111827] p-4">
              <div className="text-xs text-slate-400">{k}</div>
              <div className="text-xl font-black text-cyan-300 mt-1">{v}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
