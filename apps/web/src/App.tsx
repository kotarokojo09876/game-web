import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary.js';
import {
  GaragePage,
  HowToPlayPage,
  PhaseModulePage,
  SettingsPage,
  TracksPage
} from './pages/CatalogPreviewPage.js';
import { HomePage } from './pages/HomePage.js';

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
              <nav className="flex items-center gap-4 text-xs font-semibold text-slate-300">
                <Link to="/garage" className="hover:text-cyan-300">Garage</Link>
                <Link to="/tracks" className="hover:text-cyan-300">Tracks</Link>
                <Link to="/how-to-play" className="hover:text-cyan-300">How to Play</Link>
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
              <Route path="/play/quick" element={<PhaseModulePage title="Quick Play" phase="Phase 02–05" />} />
              <Route path="/play/solo" element={<PhaseModulePage title="Solo Race" phase="Phase 05" />} />
              <Route path="/play/multiplayer" element={<PhaseModulePage title="Multiplayer" phase="Phase 11–12" />} />
              <Route path="/play/classroom" element={<PhaseModulePage title="Classroom Championship" phase="Phase 13" />} />
              <Route path="/play/team" element={<PhaseModulePage title="Team Championship" phase="Phase 13" />} />
              <Route path="/join" element={<PhaseModulePage title="Join Game" phase="Phase 11" />} />
              <Route path="/library" element={<PhaseModulePage title="Game Library" phase="Phase 09" />} />
              <Route path="/learning" element={<PhaseModulePage title="Learning Center" phase="Phase 07" />} />
              <Route path="/homework" element={<PhaseModulePage title="Homework & Assignments" phase="Phase 16" />} />
              <Route path="/leaderboard" element={<PhaseModulePage title="Leaderboard" phase="Phase 12–16" />} />
              <Route path="/achievements" element={<PhaseModulePage title="Achievements" phase="Phase 17" />} />
              <Route path="/student" element={<PhaseModulePage title="Student Center" phase="Phase 10–16" />} />
              <Route path="/teacher/login" element={<PhaseModulePage title="Teacher Login & Dashboard" phase="Phase 10–14" />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
