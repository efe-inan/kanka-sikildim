import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { PenaltyModal } from './components/PenaltyModal';
import { PlayersSheet } from './components/PlayersSheet';
import { SettingsSheet } from './components/SettingsSheet';
import { AppProvider } from './context/AppContext';
import { GameFlowPage } from './pages/GameFlowPage';
import { HomePage } from './pages/HomePage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/oyun/:gameId" element={<GameFlowPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <PlayersSheet />
          <SettingsSheet />
          <PenaltyModal />
        </AppShell>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
