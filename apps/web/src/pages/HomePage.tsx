import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TRACKS, VEHICLES, getTrackSpec, getVehicleSpec } from '@edu-racing/shared';
import { MAIN_MENU_ITEMS } from '../data/menuItems.js';
import { useSettingsStore } from '../store/useSettingsStore.js';

interface HealthPayload {
  status: string;
  uptimeSec: number;
}

export function HomePage() {
  const { uiLang, setUiLang, selectedVehicleId, selectedTrackId, graphicsQuality } =
    useSettingsStore();
  const [apiStatus, setApiStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [uptime, setUptime] = useState<number | null>(null);

  const vehicle = getVehicleSpec(selectedVehicleId);
  const track = getTrackSpec(selectedTrackId);

  useEffect(() => {
    let active = true;
    fetch('/health')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('API error'))))
      .then((json: { ok: boolean; data?: HealthPayload }) => {
        if (!active) return;
        if (json.ok && json.data) {
          setApiStatus('online');
          setUptime(json.data.uptimeSec);
        } else {
          setApiStatus('offline');
        }
      })
      .catch(() => {
        if (active) setApiStatus('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-[#0B1021] via-[#111827] to-[#1E1B4B] p-6 md:p-10 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
              <span>Phase 01 Foundation Active</span>
              <span>•</span>
              <span>
                API:{' '}
                {apiStatus === 'checking'
                  ? 'Checking...'
                  : apiStatus === 'online'
                    ? `Online (${uptime ?? 0}s)`
                    : 'Offline (Solo Ready)'}
              </span>
            </div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight text-white">
              EDU RACING <span className="text-[#06B6D4]">CHAMPIONSHIP</span>
            </h1>
            <p className="text-sm md:text-base font-medium text-amber-400 tracking-wide">
              ONE GAME. ALL SUBJECTS. ENDLESS LEARNING.
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              {uiLang === 'id'
                ? 'Platform game balap edukasi 3D terintegrasi: satu website permanen, satu engine balap modular, konten dinamis tanpa deployment ulang, dan multiplayer real-time server-authoritative.'
                : 'Integrated 3D educational racing platform: one permanent website, one modular racing engine, dynamic no-redeployment content, and server-authoritative real-time multiplayer.'}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-black/30 p-4 min-w-[260px] space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>{uiLang === 'id' ? 'Bahasa Antarmuka' : 'UI Language'}</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setUiLang('id')}
                  className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                    uiLang === 'id' ? 'bg-[#2563EB] text-white' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  ID
                </button>
                <button
                  type="button"
                  onClick={() => setUiLang('en')}
                  className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                    uiLang === 'en' ? 'bg-[#2563EB] text-white' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  EN
                </button>
              </div>
            </div>
            <div className="text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Vehicle:</span>
                <span className="font-semibold text-cyan-300">{vehicle.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Track:</span>
                <span className="font-semibold text-purple-300">{track.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Graphics:</span>
                <span className="font-semibold uppercase text-amber-300">{graphicsQuality}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main 18-Route Navigation Matrix */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">
            {uiLang === 'id' ? 'Menu Utama Platform (18 Rute Aktif)' : 'Platform Main Menu (18 Active Routes)'}
          </h2>
          <span className="text-xs text-slate-400">
            {VEHICLES.length} Vehicles • {TRACKS.length} Tracks
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {MAIN_MENU_ITEMS.filter((m) => m.id !== 'home').map((item) => (
            <Link
              key={item.id}
              to={item.path}
              className="group rounded-xl border border-slate-800 bg-[#111827]/90 hover:border-cyan-400/60 hover:bg-slate-800/80 p-4 transition flex flex-col justify-between gap-2"
            >
              <span className="text-sm font-bold text-slate-100 group-hover:text-cyan-300">
                {uiLang === 'id' ? item.labelId : item.labelEn}
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                {item.phaseTarget}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
