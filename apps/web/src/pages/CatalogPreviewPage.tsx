import { Link } from 'react-router-dom';
import { TRACKS, VEHICLES, getVehicleSpec, type GraphicsQuality } from '@edu-racing/shared';
import { Garage3DPreview } from '../components/Garage3DPreview.js';
import { useSettingsStore } from '../store/useSettingsStore.js';

const PAINT_PRESETS = ['#2563EB', '#06B6D4', '#EF4444', '#111827', '#F59E0B', '#9333EA', '#10B981', '#E2E8F0'];

export function GaragePage() {
  const {
    selectedVehicleId,
    setSelectedVehicleId,
    customPaintColor,
    customAccentColor,
    setVehicleColors
  } = useSettingsStore();

  const currentSpec = getVehicleSpec(selectedVehicleId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">3D Garage — 8 Original Vehicles</h1>
          <p className="text-sm text-slate-400">
            Seret pratinjau 360° untuk memeriksa kendaraan dan sesuaikan warna cat tanpa keunggulan akademik tidak adil.
          </p>
        </div>
        <Link to="/" className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold">
          ← Home
        </Link>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <Garage3DPreview
            vehicleId={selectedVehicleId}
            paintColor={customPaintColor ?? undefined}
            accentColor={customAccentColor ?? undefined}
          />
          <div className="rounded-2xl border border-slate-800 bg-[#111827] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white">{currentSpec.name}</span>
              <button
                type="button"
                onClick={() => setVehicleColors(null, null)}
                className="text-xs text-cyan-300 hover:underline cursor-pointer"
              >
                Reset Warna Default
              </button>
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1.5">Paint Customization</div>
              <div className="flex flex-wrap gap-2">
                {PAINT_PRESETS.map((hex) => (
                  <button
                    key={`paint-${hex}`}
                    type="button"
                    aria-label={`Paint ${hex}`}
                    onClick={() => setVehicleColors(hex, customAccentColor)}
                    style={{ backgroundColor: hex }}
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                      customPaintColor === hex ? 'border-white scale-110' : 'border-slate-600'
                    }`}
                  />
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400 mb-1.5">Decal / Rim Accent</div>
              <div className="flex flex-wrap gap-2">
                {PAINT_PRESETS.map((hex) => (
                  <button
                    key={`acc-${hex}`}
                    type="button"
                    aria-label={`Accent ${hex}`}
                    onClick={() => setVehicleColors(customPaintColor, hex)}
                    style={{ backgroundColor: hex }}
                    className={`w-6 h-6 rounded-md border-2 cursor-pointer ${
                      customAccentColor === hex ? 'border-white scale-110' : 'border-slate-600'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 grid sm:grid-cols-2 gap-3">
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
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-white">{v.name}</span>
                  <span
                    className="w-4 h-4 rounded-full border border-white/30"
                    style={{ backgroundColor: v.primaryColor }}
                  />
                </div>
                <p className="text-xs text-slate-400 mb-2 line-clamp-2">{v.tagline}</p>
                <div className="text-[11px] grid grid-cols-2 gap-1 text-slate-300 font-mono">
                  <div>Speed: {v.stats.topSpeed} m/s</div>
                  <div>Accel: {v.stats.acceleration}</div>
                  <div>Handling: {v.stats.handling}/10</div>
                  <div>Nitro: {v.stats.nitroCapacity}</div>
                </div>
              </button>
            );
          })}
        </div>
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
            Pilih bioma lintasan 3D untuk Solo Race atau Multiplayer.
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

      <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5 space-y-5">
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

        <div className="space-y-2">
          <label className="block text-xs text-slate-300">
            Master Volume: {Math.round(settings.masterVolume * 100)}%
          </label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.masterVolume}
            onChange={(e) => settings.updateAudio({ masterVolume: Number(e.target.value) })}
            className="w-full"
          />
          <label className="block text-xs text-slate-300">
            Touch Button Scale: {Math.round(settings.buttonScale * 100)}%
          </label>
          <input
            type="range"
            min={0.75}
            max={1.35}
            step={0.05}
            value={settings.buttonScale}
            onChange={(e) => settings.updateAccessibility({ buttonScale: Number(e.target.value) })}
            className="w-full"
          />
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
        <h2 className="font-bold text-cyan-300 pt-2">Mobile Multi-Touch &amp; Quiz System</h2>
        <p>
          Gunakan tombol sentuh multi-touch di layar HP untuk gas dan belok bersamaan. Saat melewati checkpoint, mobil
          otomatis masuk mode aman agar Anda bisa menjawab soal dan meraih bonus Nitro!
        </p>
        <h2 className="font-bold text-cyan-300 pt-2">Scoring Formula</h2>
        <p>
          Academic Score = (Earned Question Weight / Total Assigned Weight) × 100. Championship Score defaults to
          70% Academic + 30% Race Performance (or 100% Academic in Academic Only Mode).
        </p>
      </div>
    </div>
  );
}
