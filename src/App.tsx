/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { ToastBanner } from './components/Layout';
import { AppProvider, useApp } from './context/AppContext';
import AdminDashboard from './pages/AdminDashboard';
import AiFestmateChat from './pages/AiFestmateChat';
import AiRecommendations from './pages/AiRecommendations';
import EventDetails from './pages/EventDetails';
import ExploreEvents from './pages/ExploreEvents';
import FaqSupport from './pages/FaqSupport';
import FestivalMap from './pages/FestivalMap';
import FestivalSchedule from './pages/FestivalSchedule';
import { HomeLanding } from './pages/HomeLanding';
import { Login } from './pages/Login';
import ManageEvents from './pages/ManageEvents';
import OrganizerDashboard from './pages/OrganizerDashboard';
import ParticipantManagement from './pages/ParticipantManagement';
import StudentDashboard from './pages/StudentDashboard';
import StudentProfile from './pages/StudentProfile';

function AppRouter() {
  const { route } = useApp();

  switch (route) {
    case 'home':
      return <HomeLanding />;
    case 'explore':
      return <ExploreEvents />;
    case 'event-details':
      return <EventDetails />;
    case 'schedule':
      return <FestivalSchedule />;
    case 'map':
      return <FestivalMap />;
    case 'faq':
      return <FaqSupport />;
    case 'login':
      return <Login />;
    case 'student-dashboard':
      return <StudentDashboard />;
    case 'student-profile':
      return <StudentProfile />;
    case 'ai-recommendations':
      return <AiRecommendations />;
    case 'ai-chat':
      return <AiFestmateChat />;
    case 'organizer-dashboard':
      return <OrganizerDashboard />;
    case 'manage-events':
      return <ManageEvents />;
    case 'participants':
      return <ParticipantManagement />;
    case 'admin-dashboard':
      return <AdminDashboard />;
    default:
      return <HomeLanding />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
      <ToastBanner />
    </AppProvider>
  );
}
