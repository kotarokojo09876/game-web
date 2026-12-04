import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GraphicsQuality, TrackId, VehicleId } from '@edu-racing/shared';

export interface SettingsState {
  uiLang: 'id' | 'en';
  graphicsQuality: GraphicsQuality;
  selectedVehicleId: VehicleId;
  selectedTrackId: TrackId;
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
  autoAccelerate: boolean;
  assistedSteering: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  setUiLang: (lang: 'id' | 'en') => void;
  setGraphicsQuality: (quality: GraphicsQuality) => void;
  setSelectedVehicleId: (id: VehicleId) => void;
  setSelectedTrackId: (id: TrackId) => void;
  toggleMuted: () => void;
  updateAudio: (patch: Partial<Pick<SettingsState, 'masterVolume' | 'musicVolume' | 'sfxVolume'>>) => void;
  updateAccessibility: (
    patch: Partial<Pick<SettingsState, 'autoAccelerate' | 'assistedSteering' | 'highContrast' | 'reducedMotion'>>
  ) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      uiLang: 'id',
      graphicsQuality: 'auto',
      selectedVehicleId: 'thunder-gt',
      selectedTrackId: 'neon-metropolis',
      masterVolume: 0.8,
      musicVolume: 0.6,
      sfxVolume: 0.85,
      muted: false,
      autoAccelerate: false,
      assistedSteering: false,
      highContrast: false,
      reducedMotion: false,
      setUiLang: (uiLang) => set({ uiLang }),
      setGraphicsQuality: (graphicsQuality) => set({ graphicsQuality }),
      setSelectedVehicleId: (selectedVehicleId) => set({ selectedVehicleId }),
      setSelectedTrackId: (selectedTrackId) => set({ selectedTrackId }),
      toggleMuted: () => set((s) => ({ muted: !s.muted })),
      updateAudio: (patch) => set((s) => ({ ...s, ...patch })),
      updateAccessibility: (patch) => set((s) => ({ ...s, ...patch }))
    }),
    {
      name: 'erc-nonsecret-preferences-v1'
    }
  )
);
