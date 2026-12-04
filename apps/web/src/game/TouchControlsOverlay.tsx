import { useCallback, useEffect, useRef, useState } from 'react';

export interface ActiveControlsState {
  left: boolean;
  right: boolean;
  gas: boolean;
  brake: boolean;
  nitro: boolean;
}

interface TouchControlsOverlayProps {
  onControlsChange: (state: ActiveControlsState) => void;
  onReset: () => void;
  onPause: () => void;
  autoAccelerate: boolean;
  buttonScale?: number;
}

type ControlKey = keyof ActiveControlsState;

export function TouchControlsOverlay({
  onControlsChange,
  onReset,
  onPause,
  autoAccelerate,
  buttonScale = 1
}: TouchControlsOverlayProps) {
  const pointerMapRef = useRef<Map<number, ControlKey>>(new Map());
  const [visualState, setVisualState] = useState<ActiveControlsState>({
    left: false,
    right: false,
    gas: false,
    brake: false,
    nitro: false
  });

  const syncState = useCallback(() => {
    const next: ActiveControlsState = {
      left: false,
      right: false,
      gas: false,
      brake: false,
      nitro: false
    };
    for (const key of pointerMapRef.current.values()) {
      next[key] = true;
    }
    setVisualState(next);
    onControlsChange(next);
  }, [onControlsChange]);

  const clearAllPointers = useCallback(() => {
    if (pointerMapRef.current.size === 0) return;
    pointerMapRef.current.clear();
    syncState();
  }, [syncState]);

  useEffect(() => {
    const handleBlur = () => clearAllPointers();
    const handleVis = () => {
      if (document.hidden) clearAllPointers();
    };
    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVis);
    return () => {
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVis);
    };
  }, [clearAllPointers]);

  const bindButton = (key: ControlKey) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      pointerMapRef.current.set(e.pointerId, key);
      syncState();
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      pointerMapRef.current.delete(e.pointerId);
      syncState();
    },
    onPointerCancel: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      pointerMapRef.current.delete(e.pointerId);
      syncState();
    },
    onLostPointerCapture: (e: React.PointerEvent<HTMLButtonElement>) => {
      pointerMapRef.current.delete(e.pointerId);
      syncState();
    },
    onContextMenu: (e: React.MouseEvent) => e.preventDefault()
  });

  const padSize = Math.round(64 * buttonScale);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between p-4 sm:p-6 select-none touch-none">
      {/* Left Cluster: Steering + Utility */}
      <div className="pointer-events-auto flex flex-col gap-2 touch-none">
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Reset Vehicle"
            onClick={onReset}
            className="px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-600/70 text-xs font-bold text-slate-200 active:scale-95 touch-none"
          >
            ↺ Reset (R)
          </button>
          <button
            type="button"
            aria-label="Pause Menu"
            onClick={onPause}
            className="px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-600/70 text-xs font-bold text-slate-200 active:scale-95 touch-none"
          >
            ☰ Menu
          </button>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            aria-label="Steer Left"
            style={{ width: padSize, height: padSize }}
            className={`rounded-2xl border-2 font-black text-xl transition touch-none ${
              visualState.left
                ? 'bg-cyan-500/80 border-cyan-300 text-slate-950 scale-95'
                : 'bg-slate-900/70 border-slate-600/70 text-white'
            }`}
            {...bindButton('left')}
          >
            ◀
          </button>
          <button
            type="button"
            aria-label="Steer Right"
            style={{ width: padSize, height: padSize }}
            className={`rounded-2xl border-2 font-black text-xl transition touch-none ${
              visualState.right
                ? 'bg-cyan-500/80 border-cyan-300 text-slate-950 scale-95'
                : 'bg-slate-900/70 border-slate-600/70 text-white'
            }`}
            {...bindButton('right')}
          >
            ▶
          </button>
        </div>
      </div>

      {/* Right Cluster: Brake, Nitro, Gas */}
      <div className="pointer-events-auto flex items-end gap-3 touch-none">
        <button
          type="button"
          aria-label="Nitro Boost"
          style={{ width: Math.round(padSize * 0.9), height: Math.round(padSize * 0.9) }}
          className={`rounded-full border-2 font-black text-xs transition touch-none ${
            visualState.nitro
              ? 'bg-purple-500 border-purple-200 text-white scale-95'
              : 'bg-purple-950/75 border-purple-400/70 text-purple-200'
          }`}
          {...bindButton('nitro')}
        >
          NITRO
        </button>
        <button
          type="button"
          aria-label="Brake or Reverse"
          style={{ width: padSize, height: padSize }}
          className={`rounded-2xl border-2 font-black text-xs transition touch-none ${
            visualState.brake
              ? 'bg-red-500 border-red-200 text-white scale-95'
              : 'bg-red-950/70 border-red-400/60 text-red-200'
          }`}
          {...bindButton('brake')}
        >
          BRAKE
        </button>
        {!autoAccelerate && (
          <button
            type="button"
            aria-label="Accelerate"
            style={{ width: padSize + 10, height: padSize + 16 }}
            className={`rounded-2xl border-2 font-black text-sm transition touch-none ${
              visualState.gas
                ? 'bg-emerald-400 border-white text-slate-950 scale-95'
                : 'bg-emerald-950/75 border-emerald-400/70 text-emerald-200'
            }`}
            {...bindButton('gas')}
          >
            GAS
          </button>
        )}
      </div>
    </div>
  );
}
