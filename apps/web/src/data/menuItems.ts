export interface MenuRouteItem {
  id: string;
  path: string;
  labelId: string;
  labelEn: string;
  phaseTarget: string;
  category: 'race' | 'garage' | 'learn' | 'system';
}

export const MAIN_MENU_ITEMS: readonly MenuRouteItem[] = [
  { id: 'quick-play', path: '/play/quick', labelId: 'Quick Play', labelEn: 'Quick Play', phaseTarget: '3D Active', category: 'race' },
  { id: 'solo-race', path: '/play/solo', labelId: 'Solo Race', labelEn: 'Solo Race', phaseTarget: '3D + Quiz + AI', category: 'race' },
  { id: 'multiplayer', path: '/play/multiplayer', labelId: 'Multiplayer', labelEn: 'Multiplayer', phaseTarget: 'Real Socket.IO', category: 'race' },
  { id: 'classroom-championship', path: '/play/classroom', labelId: 'Classroom Championship', labelEn: 'Classroom Championship', phaseTarget: '40+ Room + QR', category: 'race' },
  { id: 'team-championship', path: '/play/team', labelId: 'Team Championship', labelEn: 'Team Championship', phaseTarget: 'Team Mode', category: 'race' },
  { id: 'join-game', path: '/join', labelId: 'Join Game', labelEn: 'Join Game', phaseTarget: 'Code / QR', category: 'race' },
  { id: 'game-library', path: '/library', labelId: 'Game Library', labelEn: 'Game Library', phaseTarget: 'Dynamic DB', category: 'learn' },
  { id: 'garage', path: '/garage', labelId: 'Garage', labelEn: 'Garage', phaseTarget: '360° 3D Custom', category: 'garage' },
  { id: 'tracks', path: '/tracks', labelId: 'Track Selection', labelEn: 'Track Selection', phaseTarget: '6 Biomes', category: 'garage' },
  { id: 'learning-center', path: '/learning', labelId: 'Learning Center', labelEn: 'Learning Center', phaseTarget: 'Kurmer X–XII', category: 'learn' },
  { id: 'homework', path: '/homework', labelId: 'Homework', labelEn: 'Homework', phaseTarget: 'Deadline Mode', category: 'learn' },
  { id: 'leaderboard', path: '/leaderboard', labelId: 'Leaderboard', labelEn: 'Leaderboard', phaseTarget: 'Live Rankings', category: 'learn' },
  { id: 'achievements', path: '/achievements', labelId: 'Achievements', labelEn: 'Achievements', phaseTarget: 'Badges + Cert QR', category: 'learn' },
  { id: 'student-center', path: '/student', labelId: 'Student Center', labelEn: 'Student Center', phaseTarget: 'Progress & XP', category: 'learn' },
  { id: 'teacher-login', path: '/teacher/login', labelId: 'Teacher Login', labelEn: 'Teacher Login', phaseTarget: 'No-Code CMS', category: 'system' },
  { id: 'settings', path: '/settings', labelId: 'Settings', labelEn: 'Settings', phaseTarget: 'Audio & A11y', category: 'system' },
  { id: 'how-to-play', path: '/how-to-play', labelId: 'How to Play', labelEn: 'How to Play', phaseTarget: 'Guide', category: 'system' },
  { id: 'home', path: '/', labelId: 'Return to Home', labelEn: 'Return to Home', phaseTarget: 'Hub', category: 'system' }
];
