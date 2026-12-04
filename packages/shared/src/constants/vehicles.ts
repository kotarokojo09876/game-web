import type { VehicleId, VehicleSpec, VehicleStats } from '../types/racing.js';

export const EQUAL_PERFORMANCE_STATS: VehicleStats = {
  topSpeed: 52,
  acceleration: 22,
  handling: 7.5,
  braking: 30,
  nitroCapacity: 100,
  weight: 1200
};

export const VEHICLES: readonly VehicleSpec[] = [
  {
    id: 'thunder-gt',
    name: 'Thunder GT',
    tagline: 'Balanced electric grand tourer engineered for consistent cornering.',
    primaryColor: '#2563EB',
    accentColor: '#06B6D4',
    stats: { topSpeed: 52, acceleration: 22, handling: 7.6, braking: 30, nitroCapacity: 100, weight: 1220 }
  },
  {
    id: 'neon-falcon',
    name: 'Neon Falcon',
    tagline: 'Featherweight aero chassis built for rapid hairpins and drift recovery.',
    primaryColor: '#06B6D4',
    accentColor: '#9333EA',
    stats: { topSpeed: 50, acceleration: 24, handling: 8.6, braking: 32, nitroCapacity: 100, weight: 1080 }
  },
  {
    id: 'crimson-racer',
    name: 'Crimson Racer',
    tagline: 'High-downforce track specialist with punchy straight-line bursts.',
    primaryColor: '#EF4444',
    accentColor: '#F59E0B',
    stats: { topSpeed: 55, acceleration: 21, handling: 7.2, braking: 29, nitroCapacity: 105, weight: 1250 }
  },
  {
    id: 'shadow-x',
    name: 'Shadow X',
    tagline: 'Stealth interceptor with razor-sharp braking and late-apex agility.',
    primaryColor: '#111827',
    accentColor: '#9333EA',
    stats: { topSpeed: 53, acceleration: 23, handling: 8.2, braking: 34, nitroCapacity: 95, weight: 1150 }
  },
  {
    id: 'velocity-rs',
    name: 'Velocity RS',
    tagline: 'Endurance-tuned coupe with high top velocity on long coastal straights.',
    primaryColor: '#1D4ED8',
    accentColor: '#F59E0B',
    stats: { topSpeed: 56, acceleration: 20, handling: 7.0, braking: 28, nitroCapacity: 100, weight: 1290 }
  },
  {
    id: 'arctic-storm',
    name: 'Arctic Storm',
    tagline: 'All-weather AWD prototype tuned for alpine switchbacks and low grip.',
    primaryColor: '#E2E8F0',
    accentColor: '#06B6D4',
    stats: { topSpeed: 51, acceleration: 23.5, handling: 8.4, braking: 33, nitroCapacity: 100, weight: 1240 }
  },
  {
    id: 'golden-vortex',
    name: 'Golden Vortex',
    tagline: 'Championship prototype pairing extended nitro reserves with smooth traction.',
    primaryColor: '#F59E0B',
    accentColor: '#0B1021',
    stats: { topSpeed: 54, acceleration: 22.5, handling: 7.8, braking: 31, nitroCapacity: 115, weight: 1210 }
  },
  {
    id: 'quantum-zx',
    name: 'Quantum ZX',
    tagline: 'Experimental hyper-EV delivering instantaneous torque off the line.',
    primaryColor: '#9333EA',
    accentColor: '#06B6D4',
    stats: { topSpeed: 54, acceleration: 25, handling: 7.9, braking: 31, nitroCapacity: 110, weight: 1180 }
  }
];

export function getVehicleSpec(id: VehicleId, equalPerformanceMode = false): VehicleSpec {
  const found = VEHICLES.find((v) => v.id === id) ?? VEHICLES[0]!;
  if (!equalPerformanceMode) {
    return found;
  }
  return {
    ...found,
    stats: { ...EQUAL_PERFORMANCE_STATS }
  };
}
