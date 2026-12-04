import type { TrackId, TrackSpec } from '../types/racing.js';

export const TRACKS: readonly TrackSpec[] = [
  {
    id: 'tropical-coast',
    name: 'Tropical Coast',
    biome: 'Coastal Sunset',
    description: 'Palm-lined ocean highway with sweeping bridges and golden sunset horizons.',
    defaultLaps: 3,
    lengthMeters: 1850,
    checkpointCount: 6,
    skyColor: '#FF7E5F',
    roadColor: '#2B3344',
    accentColor: '#06B6D4'
  },
  {
    id: 'desert-velocity',
    name: 'Desert Velocity',
    biome: 'Arid Canyon',
    description: 'Winding red-rock canyon roads, desert oasis straights, and dust-kick curves.',
    defaultLaps: 3,
    lengthMeters: 2100,
    checkpointCount: 6,
    skyColor: '#F59E0B',
    roadColor: '#3B342E',
    accentColor: '#EF4444'
  },
  {
    id: 'neon-metropolis',
    name: 'Neon Metropolis',
    biome: 'Futuristic Night City',
    description: 'High-speed midnight expressway beneath glowing skyscrapers and neon tunnels.',
    defaultLaps: 3,
    lengthMeters: 2000,
    checkpointCount: 6,
    skyColor: '#0B1021',
    roadColor: '#111827',
    accentColor: '#9333EA'
  },
  {
    id: 'alpine-rush',
    name: 'Alpine Rush',
    biome: 'Snowy Mountain Pass',
    description: 'Crisp pine-forested ascents and technical mountain switchbacks.',
    defaultLaps: 3,
    lengthMeters: 2250,
    checkpointCount: 8,
    skyColor: '#93C5FD',
    roadColor: '#334155',
    accentColor: '#38BDF8'
  },
  {
    id: 'jungle-expedition',
    name: 'Jungle Expedition',
    biome: 'Tropical Rainforest',
    description: 'Lush emerald canopy bridges over rushing rivers and cascading waterfalls.',
    defaultLaps: 3,
    lengthMeters: 1950,
    checkpointCount: 6,
    skyColor: '#10B981',
    roadColor: '#29352E',
    accentColor: '#F59E0B'
  },
  {
    id: 'space-circuit',
    name: 'Space Circuit',
    biome: 'Orbital Station',
    description: 'Zero-atmosphere orbital mag-track framing ringed planets and cosmic beacons.',
    defaultLaps: 3,
    lengthMeters: 2400,
    checkpointCount: 8,
    skyColor: '#050816',
    roadColor: '#1E293B',
    accentColor: '#2563EB'
  }
];

export function getTrackSpec(id: TrackId): TrackSpec {
  return TRACKS.find((t) => t.id === id) ?? TRACKS[0]!;
}
