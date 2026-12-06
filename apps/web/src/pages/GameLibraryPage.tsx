import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getTrackSpec, type TrackId } from '@edu-racing/shared';
import { QrCodeCard } from '../components/QrCodeCard.js';

interface GameLibraryItem {
  id: string;
  title: string;
  description: string;
  authorName: string;
  trackId: TrackId;
  questionCount: number;
  laps: number;
  visibility: string;
  status: string;
  updatedAt: string;
}

export function GameLibraryPage() {
  const navigate = useNavigate();
  const [games, setGames] = useState<GameLibraryItem[]>([]);
  const [search, setSearch] = useState('');
  const [qrGame, setQrGame] = useState<GameLibraryItem | null>(null);

  useEffect(() => {
    fetch('/api/v1/games')
      .then((r) => r.json())
      .then((json: { ok: boolean; data?: GameLibraryItem[] }) => {
        if (json.ok && json.data) setGames(json.data);
      })
      .catch(() => {});
  }, []);

  const filtered = games.filter(
    (g) =>
      g.title.toLowerCase().includes(search.toLowerCase()) ||
      g.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">Universal Game Library</h1>
          <p className="text-sm text-slate-400">
            Seluruh game dimuat dinamis dari database — siap dimainkan berulang kali tanpa deployment ulang.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/teacher/login" className="px-3 py-1.5 rounded-lg bg-[#2563EB] text-xs font-bold text-white">
            + Buat Game (Guru)
          </Link>
          <Link to="/" className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold">
            ← Home
          </Link>
        </div>
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Cari judul game atau materi (mis. Descriptive, Hortatory, Conditional)..."
        className="w-full max-w-md rounded-xl border border-slate-700 bg-[#111827] px-4 py-2.5 text-sm text-white"
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((g) => (
          <div key={g.id} className="rounded-2xl border border-slate-800 bg-[#111827] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-cyan-300">{getTrackSpec(g.trackId).name}</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 uppercase">{g.status}</span>
              </div>
              <h2 className="font-bold text-white text-base">{g.title}</h2>
              <p className="text-xs text-slate-400 line-clamp-2">{g.description}</p>
              <div className="text-[11px] text-slate-400 pt-1">
                {g.questionCount} Soal • {g.laps} Lap • {g.authorName}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate(`/play/solo?gameId=${encodeURIComponent(g.id)}&trackId=${g.trackId}`)}
                className="flex-1 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
              >
                ▶ Main Solo
              </button>
              <button
                type="button"
                onClick={() => navigate(`/play/classroom?gameId=${encodeURIComponent(g.id)}`)}
                className="px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white cursor-pointer"
              >
                Mabar
              </button>
              <button
                type="button"
                onClick={() => setQrGame(g)}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
              >
                QR
              </button>
            </div>
          </div>
        ))}
      </div>

      {qrGame && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" onClick={() => setQrGame(null)}>
          <div className="rounded-3xl border border-slate-700 bg-[#111827] p-6 space-y-3 text-center max-w-sm w-full" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-white">{qrGame.title}</h3>
            <QrCodeCard value={`${window.location.origin}/play/solo?gameId=${qrGame.id}`} label="Permanent Game Link" />
            <button
              type="button"
              onClick={() => setQrGame(null)}
              className="w-full py-2 rounded-xl bg-slate-800 text-xs font-bold cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
