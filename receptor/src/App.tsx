import { Routes, Route, Navigate } from 'react-router-dom';
import ReceptorLayout from './components/ReceptorLayout';
import { Toaster } from './components/ui/toaster';
import ReceptorPage from './app/page';
import LoginPage from './app/login/page';
import AgendaPage from './app/agenda/page';
import ExpositoresPage from './app/expositores/page';
import EncuestaPage from './app/encuesta/page';

function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<ReceptorLayout />}>
          <Route index element={<ReceptorPage />} />
          <Route path="agenda" element={<AgendaPage />} />
          <Route path="expositores" element={<ExpositoresPage />} />
          <Route path="encuesta" element={<EncuestaPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </>
  );
}

export default App;
