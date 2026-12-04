export interface MenuRouteItem {
  id: string;
  path: string;
  labelId: string;
  labelEn: string;
  phaseTarget: string;
  category: 'race' | 'garage' | 'learn' | 'system';
}

export const MAIN_MENU_ITEMS: readonly MenuRouteItem[] = [
  { id: 'quick-play', path: '/play/quick', labelId: 'Quick Play', labelEn: 'Quick Play', phaseTarget: 'Active (3D)', category: 'race' },
  { id: 'solo-race', path: '/play/solo', labelId: 'Solo Race', labelEn: 'Solo Race', phaseTarget: 'Active (3D + AI)', category: 'race' },
  { id: 'multiplayer', path: '/play/multiplayer', labelId: 'Multiplayer', labelEn: 'Multiplayer', phaseTarget: 'Phase 11–12', category: 'race' },
  { id: 'classroom-championship', path: '/play/classroom', labelId: 'Classroom Championship', labelEn: 'Classroom Championship', phaseTarget: 'Phase 13', category: 'race' },
  { id: 'team-championship', path: '/play/team', labelId: 'Team Championship', labelEn: 'Team Championship', phaseTarget: 'Phase 13', category: 'race' },
  { id: 'join-game', path: '/join', labelId: 'Join Game', labelEn: 'Join Game', phaseTarget: 'Phase 11', category: 'race' },
  { id: 'game-library', path: '/library', labelId: 'Game Library', labelEn: 'Game Library', phaseTarget: 'Phase 09', category: 'learn' },
  { id: 'garage', path: '/garage', labelId: 'Garage', labelEn: 'Garage', phaseTarget: 'Phase 01 / 06', category: 'garage' },
  { id: 'tracks', path: '/tracks', labelId: 'Track Selection', labelEn: 'Track Selection', phaseTarget: 'Phase 01 / 06', category: 'garage' },
  { id: 'learning-center', path: '/learning', labelId: 'Learning Center', labelEn: 'Learning Center', phaseTarget: 'Phase 07', category: 'learn' },
  { id: 'homework', path: '/homework', labelId: 'Homework', labelEn: 'Homework', phaseTarget: 'Phase 16', category: 'learn' },
  { id: 'leaderboard', path: '/leaderboard', labelId: 'Leaderboard', labelEn: 'Leaderboard', phaseTarget: 'Phase 12–16', category: 'learn' },
  { id: 'achievements', path: '/achievements', labelId: 'Achievements', labelEn: 'Achievements', phaseTarget: 'Phase 17', category: 'learn' },
  { id: 'student-center', path: '/student', labelId: 'Student Center', labelEn: 'Student Center', phaseTarget: 'Phase 10–16', category: 'learn' },
  { id: 'teacher-login', path: '/teacher/login', labelId: 'Teacher Login', labelEn: 'Teacher Login', phaseTarget: 'Phase 10–14', category: 'system' },
  { id: 'settings', path: '/settings', labelId: 'Settings', labelEn: 'Settings', phaseTarget: 'Phase 01 / 18', category: 'system' },
  { id: 'how-to-play', path: '/how-to-play', labelId: 'How to Play', labelEn: 'How to Play', phaseTarget: 'Phase 01', category: 'system' },
  { id: 'home', path: '/', labelId: 'Return to Home', labelEn: 'Return to Home', phaseTarget: 'Phase 01', category: 'system' }
];
