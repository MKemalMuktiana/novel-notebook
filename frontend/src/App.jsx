import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SettingsProvider } from './context/SettingsContext';
import { DashboardPage } from './pages/DashboardPage';
import { EditorPage } from './pages/EditorPage';
import { FacilitatorPage } from './pages/FacilitatorPage';
import { SettingsPage } from './pages/SettingsPage';
import { SnakeGamePage } from './pages/SnakeGamePage';

export default function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/novels/:id" element={<EditorPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/snake" element={<SnakeGamePage />} />
          <Route path="/ut" element={<FacilitatorPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SettingsProvider>
  );
}
