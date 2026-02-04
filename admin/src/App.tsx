import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import { Toaster } from './components/ui/toaster';
import DashboardPage from './app/page';
import LoginPage from './app/login/page';
import EventsPage from './app/events/page';
import StationsPage from './app/stations/page';
import AgendasPage from './app/agendas/page';
import TopicsPage from './app/topics/page';
import QuestionsPage from './app/questions/page';
import UsersPage from './app/users/page';
import SpeakersPage from './app/speakers/page';
import SurveysPage from './app/surveys/page';

function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="stations" element={<StationsPage />} />
          <Route path="agendas" element={<AgendasPage />} />
          <Route path="topics" element={<TopicsPage />} />
          <Route path="questions" element={<QuestionsPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="speakers" element={<SpeakersPage />} />
          <Route path="surveys" element={<SurveysPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </>
  );
}

export default App;
