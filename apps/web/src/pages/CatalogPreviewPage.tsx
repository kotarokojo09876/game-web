import { Link } from 'react-router-dom';
import { TRACKS, VEHICLES, type GraphicsQuality } from '@edu-racing/shared';
import { useSettingsStore } from '../store/useSettingsStore.js';

export function GaragePage() {
  const { selectedVehicleId, setSelectedVehicleId } = useSettingsStore();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Garage — 8 Original Vehicles</h1>
          <p className="text-sm text-slate-400">
            Select your vehicle. Classroom Equal Performance Mode automatically equalizes stats for fair assessment.
          </p>
        </div>
        <Link to="/" className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold">
          ← Home
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {VEHICLES.map((v) => {
          const active = v.id === selectedVehicleId;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => setSelectedVehicleId(v.id)}
              className={`text-left rounded-2xl border p-4 transition cursor-pointer ${
                active
                  ? 'border-cyan-400 bg-cyan-950/30 shadow-lg shadow-cyan-500/10'
                  : 'border-slate-800 bg-[#111827] hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white">{v.name}</span>
                <span
                  className="w-4 h-4 rounded-full border border-white/30"
                  style={{ backgroundColor: v.primaryColor }}
                />
              </div>
              <p className="text-xs text-slate-400 mb-3 line-clamp-2">{v.tagline}</p>
              <div className="text-xs space-y-1 text-slate-300 font-mono">
                <div>Top Speed: {v.stats.topSpeed} m/s</div>
                <div>Accel: {v.stats.acceleration} m/s²</div>
                <div>Handling: {v.stats.handling}/10</div>
                <div>Nitro: {v.stats.nitroCapacity}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function TracksPage() {
  const { selectedTrackId, setSelectedTrackId } = useSettingsStore();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Track Selection — 6 Original Circuits</h1>
          <p className="text-sm text-slate-400">
            Choose a track biome. 3D scene rendering unlocks in Phase 02 & Phase 06.
          </p>
        </div>
        <Link to="/" className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold">
          ← Home
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TRACKS.map((t) => {
          const active = t.id === selectedTrackId;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTrackId(t.id)}
              className={`text-left rounded-2xl border p-5 transition cursor-pointer ${
                active
                  ? 'border-purple-400 bg-purple-950/30'
                  : 'border-slate-800 bg-[#111827] hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-white">{t.name}</span>
                <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-cyan-300">{t.biome}</span>
              </div>
              <p className="text-xs text-slate-400 mb-3">{t.description}</p>
              <div className="text-xs font-mono text-slate-300 flex gap-4">
                <span>{t.lengthMeters}m</span>
                <span>{t.checkpointCount} Checkpoints</span>
                <span>{t.defaultLaps} Laps</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SettingsPage() {
  const settings = useSettingsStore();
  const qualities: GraphicsQuality[] = ['low', 'medium', 'high', 'ultra', 'auto'];

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <Link to="/" className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold">
          ← Home
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5 space-y-4">
        <div>
          <label className="block text-sm font-semibold text-slate-200 mb-2">Graphics Quality</label>
          <div className="flex flex-wrap gap-2">
            {qualities.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => settings.setGraphicsQuality(q)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase cursor-pointer ${
                  settings.graphicsQuality === q
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 pt-2">
          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.autoAccelerate}
              onChange={(e) => settings.updateAccessibility({ autoAccelerate: e.target.checked })}
            />
            Auto Acceleration (Mobile/A11y)
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.assistedSteering}
              onChange={(e) => settings.updateAccessibility({ assistedSteering: e.target.checked })}
            />
            Assisted Steering
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.highContrast}
              onChange={(e) => settings.updateAccessibility({ highContrast: e.target.checked })}
            />
            High Contrast UI
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.muted}
              onChange={() => settings.toggleMuted()}
            />
            Mute All Audio
          </label>
        </div>
      </div>
    </div>
  );
}

export function HowToPlayPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">How to Play</h1>
        <Link to="/" className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold">
          ← Home
        </Link>
      </div>
      <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6 space-y-4 text-sm text-slate-300">
        <h2 className="font-bold text-cyan-300">Keyboard Controls (Laptop / PC)</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li><code>W</code> or <code>Arrow Up</code>: Accelerate</li>
          <li><code>S</code> or <code>Arrow Down</code>: Brake / Reverse</li>
          <li><code>A / D</code> or <code>Arrow Left / Right</code>: Steer</li>
          <li><code>Space</code>: Nitro Boost</li>
          <li><code>R</code>: Reset Vehicle | <code>Esc</code>: Pause / Menu</li>
        </ul>
        <h2 className="font-bold text-cyan-300 pt-2">Scoring Formula</h2>
        <p>
          Academic Score = (Earned Question Weight / Total Assigned Weight) × 100. Championship Score defaults to
          70% Academic + 30% Race Performance (or 100% Academic in Academic Only Mode).
        </p>
      </div>
    </div>
  );
}

export function PhaseModulePage({ title, phase }: { title: string; phase: string }) {
  return (
    <div className="max-w-2xl space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">{title}</h1>
        <Link to="/" className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold">
          ← Home
        </Link>
      </div>
      <div className="rounded-2xl border border-amber-500/30 bg-[#111827] p-6 space-y-3">
        <span className="inline-block text-xs font-mono px-2.5 py-1 rounded bg-amber-500/15 text-amber-300">
          Scheduled: {phase}
        </span>
        <p className="text-sm text-slate-300">
          This route is wired in Phase 01 navigation and shared state. Its full interactive module will be implemented
          in <strong>{phase}</strong> on top of the existing monorepo foundation.
        </p>
      </div>
    </div>
  );
}
