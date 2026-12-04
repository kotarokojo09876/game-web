-- ============================================================================
-- EDU RACING CHAMPIONSHIP — INITIAL CATALOG, VEHICLES, TRACKS & ACHIEVEMENTS
-- Seed: 001_catalog_and_vehicles_tracks.sql
-- ============================================================================

INSERT INTO vehicles (id, name, tagline, primary_color, accent_color, stats) VALUES
  ('thunder-gt', 'Thunder GT', 'Balanced electric grand tourer engineered for consistent cornering.', '#2563EB', '#06B6D4', '{"topSpeed":52,"acceleration":22,"handling":7.6,"braking":30,"nitroCapacity":100,"weight":1220}'),
  ('neon-falcon', 'Neon Falcon', 'Featherweight aero chassis built for rapid hairpins and drift recovery.', '#06B6D4', '#9333EA', '{"topSpeed":50,"acceleration":24,"handling":8.6,"braking":32,"nitroCapacity":100,"weight":1080}'),
  ('crimson-racer', 'Crimson Racer', 'High-downforce track specialist with punchy straight-line bursts.', '#EF4444', '#F59E0B', '{"topSpeed":55,"acceleration":21,"handling":7.2,"braking":29,"nitroCapacity":105,"weight":1250}'),
  ('shadow-x', 'Shadow X', 'Stealth interceptor with razor-sharp braking and late-apex agility.', '#111827', '#9333EA', '{"topSpeed":53,"acceleration":23,"handling":8.2,"braking":34,"nitroCapacity":95,"weight":1150}'),
  ('velocity-rs', 'Velocity RS', 'Endurance-tuned coupe with high top velocity on long coastal straights.', '#1D4ED8', '#F59E0B', '{"topSpeed":56,"acceleration":20,"handling":7.0,"braking":28,"nitroCapacity":100,"weight":1290}'),
  ('arctic-storm', 'Arctic Storm', 'All-weather AWD prototype tuned for alpine switchbacks and low grip.', '#E2E8F0', '#06B6D4', '{"topSpeed":51,"acceleration":23.5,"handling":8.4,"braking":33,"nitroCapacity":100,"weight":1240}'),
  ('golden-vortex', 'Golden Vortex', 'Championship prototype pairing extended nitro reserves with smooth traction.', '#F59E0B', '#0B1021', '{"topSpeed":54,"acceleration":22.5,"handling":7.8,"braking":31,"nitroCapacity":115,"weight":1210}'),
  ('quantum-zx', 'Quantum ZX', 'Experimental hyper-EV delivering instantaneous torque off the line.', '#9333EA', '#06B6D4', '{"topSpeed":54,"acceleration":25,"handling":7.9,"braking":31,"nitroCapacity":110,"weight":1180}')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tracks (id, name, biome, description, default_laps, length_meters, checkpoint_count, theme_config) VALUES
  ('tropical-coast', 'Tropical Coast', 'Coastal Sunset', 'Palm-lined ocean highway with sweeping bridges and golden sunset horizons.', 3, 1850, 6, '{"skyColor":"#FF7E5F","roadColor":"#2B3344","accentColor":"#06B6D4"}'),
  ('desert-velocity', 'Desert Velocity', 'Arid Canyon', 'Winding red-rock canyon roads, desert oasis straights, and dust-kick curves.', 3, 2100, 6, '{"skyColor":"#F59E0B","roadColor":"#3B342E","accentColor":"#EF4444"}'),
  ('neon-metropolis', 'Neon Metropolis', 'Futuristic Night City', 'High-speed midnight expressway beneath glowing skyscrapers and neon tunnels.', 3, 2000, 6, '{"skyColor":"#0B1021","roadColor":"#111827","accentColor":"#9333EA"}'),
  ('alpine-rush', 'Alpine Rush', 'Snowy Mountain Pass', 'Crisp pine-forested ascents and technical mountain switchbacks.', 3, 2250, 8, '{"skyColor":"#93C5FD","roadColor":"#334155","accentColor":"#38BDF8"}'),
  ('jungle-expedition', 'Jungle Expedition', 'Tropical Rainforest', 'Lush emerald canopy bridges over rushing rivers and cascading waterfalls.', 3, 1950, 6, '{"skyColor":"#10B981","roadColor":"#29352E","accentColor":"#F59E0B"}'),
  ('space-circuit', 'Space Circuit', 'Orbital Station', 'Zero-atmosphere orbital mag-track framing ringed planets and cosmic beacons.', 3, 2400, 8, '{"skyColor":"#050816","roadColor":"#1E293B","accentColor":"#2563EB"}')
ON CONFLICT (id) DO NOTHING;

INSERT INTO education_levels (id, code, name, is_custom) VALUES
  ('a0000000-0000-4000-8000-000000000001', 'PAUD', 'PAUD', FALSE),
  ('a0000000-0000-4000-8000-000000000002', 'TK', 'TK', FALSE),
  ('a0000000-0000-4000-8000-000000000003', 'SD', 'SD / MI', FALSE),
  ('a0000000-0000-4000-8000-000000000004', 'SMP', 'SMP / MTs', FALSE),
  ('a0000000-0000-4000-8000-000000000005', 'SMA', 'SMA / MA', FALSE),
  ('a0000000-0000-4000-8000-000000000006', 'SMK', 'SMK', FALSE),
  ('a0000000-0000-4000-8000-000000000007', 'PT', 'Perguruan Tinggi', FALSE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO grade_levels (id, education_level_id, name, sort_order) VALUES
  ('b0000000-0000-4000-8000-000000000010', 'a0000000-0000-4000-8000-000000000005', 'Kelas X', 10),
  ('b0000000-0000-4000-8000-000000000011', 'a0000000-0000-4000-8000-000000000005', 'Kelas XI', 11),
  ('b0000000-0000-4000-8000-000000000012', 'a0000000-0000-4000-8000-000000000005', 'Kelas XII', 12)
ON CONFLICT (education_level_id, name) DO NOTHING;

INSERT INTO subjects (id, workspace_id, code, name, is_custom) VALUES
  ('c0000000-0000-4000-8000-000000000001', NULL, 'ENG', 'Bahasa Inggris', FALSE),
  ('c0000000-0000-4000-8000-000000000002', NULL, 'IND', 'Bahasa Indonesia', FALSE),
  ('c0000000-0000-4000-8000-000000000003', NULL, 'MAT', 'Matematika', FALSE),
  ('c0000000-0000-4000-8000-000000000004', NULL, 'IPA', 'Ilmu Pengetahuan Alam (IPA)', FALSE),
  ('c0000000-0000-4000-8000-000000000005', NULL, 'INF', 'Informatika', FALSE)
ON CONFLICT DO NOTHING;

INSERT INTO achievements (id, name, description, icon, reward_coins, reward_xp) VALUES
  ('first-race', 'First Race', 'Complete your first official race.', 'flag', 50, 100),
  ('grammar-champion', 'Grammar Champion', 'Score 90%+ on an English grammar race.', 'book-open', 120, 250),
  ('math-master', 'Math Master', 'Score 90%+ on a Mathematics race.', 'calculator', 120, 250),
  ('perfect-score', 'Perfect Score', 'Achieve 100% Academic Score in any match.', 'award', 200, 400),
  ('speed-legend', 'Speed Legend', 'Finish 1st place in a 10+ racer championship.', 'zap', 150, 300),
  ('consistent-learner', 'Consistent Learner', 'Complete 5 learning races or homework tasks.', 'flame', 150, 300),
  ('team-hero', 'Team Hero', 'Lead your team to victory in Team Championship.', 'users', 180, 350),
  ('learning-explorer', 'Learning Explorer', 'Complete races across 3 different subjects.', 'compass', 150, 300)
ON CONFLICT (id) DO NOTHING;
