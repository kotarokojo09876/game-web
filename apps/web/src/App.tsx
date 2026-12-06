import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary.js';
import {
  GaragePage,
  HowToPlayPage,
  SettingsPage,
  TracksPage
} from './pages/CatalogPreviewPage.js';
import {
  AchievementsPage,
  AdminDashboardPage,
  HomeworkPage,
  LeaderboardPage,
  StudentCenterPage
} from './pages/CommunityPages.js';
import { GameLibraryPage } from './pages/GameLibraryPage.js';
import { HomePage } from './pages/HomePage.js';
import { LearningCenterPage } from './pages/LearningCenterPage.js';
import { MultiplayerPage } from './pages/MultiplayerPage.js';
import { RacePlayPage } from './pages/RacePlayPage.js';
import { TeacherDashboardPage } from './pages/TeacherDashboardPage.js';

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <div className="min-h-screen bg-[#0B1021] text-slate-100 flex flex-col">
          <header className="border-b border-slate-800/80 bg-[#0B1021]/90 backdrop-blur sticky top-0 z-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
              <Link to="/" className="font-black tracking-tight text-white flex items-center gap-2">
                <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#06B6D4]" />
                <span>EDU RACING</span>
              </Link>
              <nav className="flex items-center gap-3 sm:gap-4 text-xs font-semibold text-slate-300">
                <Link to="/learning" className="hover:text-cyan-300">Kurikulum</Link>
                <Link to="/library" className="hover:text-cyan-300">Library</Link>
                <Link to="/garage" className="hover:text-cyan-300">Garage</Link>
                <Link to="/join" className="hover:text-cyan-300">Join Room</Link>
                <Link to="/teacher/login" className="hover:text-cyan-300">Guru</Link>
                <Link to="/settings" className="hover:text-cyan-300">Settings</Link>
              </nav>
            </div>
          </header>

          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/garage" element={<GaragePage />} />
              <Route path="/tracks" element={<TracksPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/how-to-play" element={<HowToPlayPage />} />
              <Route path="/play/quick" element={<RacePlayPage quickStart />} />
              <Route path="/play/solo" element={<RacePlayPage />} />
              <Route path="/play/multiplayer" element={<MultiplayerPage defaultTab="create" defaultMode="multiplayer" />} />
              <Route path="/play/classroom" element={<MultiplayerPage defaultTab="create" defaultMode="classroom_championship" />} />
              <Route path="/play/team" element={<MultiplayerPage defaultTab="create" defaultMode="team_championship" />} />
              <Route path="/join" element={<MultiplayerPage defaultTab="join" />} />
              <Route path="/library" element={<GameLibraryPage />} />
              <Route path="/learning" element={<LearningCenterPage />} />
              <Route path="/homework" element={<HomeworkPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/student" element={<StudentCenterPage />} />
              <Route path="/teacher/login" element={<TeacherDashboardPage />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
