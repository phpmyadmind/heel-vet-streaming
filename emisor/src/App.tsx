import { Routes, Route, Navigate } from 'react-router-dom';
import EmisorLayout from './components/EmisorLayout';
import { Toaster } from './components/ui/toaster';
import BroadcastPage from './app/page';
import LoginPage from './app/login/page';
import AgendaPage from './app/agenda/page';
import TemasPage from './app/temas/page';
import CalificacionPage from './app/calificacion/page';

function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<EmisorLayout />}>
          <Route index element={<BroadcastPage />} />
          <Route path="agenda" element={<AgendaPage />} />
          <Route path="temas" element={<TemasPage />} />
          <Route path="calificacion" element={<CalificacionPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </>
  );
}

export default App;
