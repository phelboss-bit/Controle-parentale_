import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import ChildLayout from './components/ChildLayout';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Children from './pages/Children';
import ScreenTime from './pages/ScreenTime';
import AppBlock from './pages/AppBlock';
import WebFilter from './pages/WebFilter';
import Location from './pages/Location';
import SOS from './pages/SOS';
import SecurityCenter from './pages/SecurityCenter';
import Notifications from './pages/Notifications';
import FamilyManagement from './pages/FamilyManagement';
import Reports from './pages/Reports';
import QuizDashboard from './pages/QuizDashboard';
import ParentAI from './pages/ParentAI';
import FamilyInvitations from './pages/FamilyInvitations';
import InstalledApps from './pages/InstalledApps';
import PhoneStatus from './pages/PhoneStatus';
import AlwaysAllowedApps from './pages/AlwaysAllowedApps';
import Download from './pages/Download';
import ChildDashboard from './pages/child/ChildDashboard';
import ChildScreenTime from './pages/child/ChildScreenTime';
import ChildApps from './pages/child/ChildApps';
import ChildRequests from './pages/child/ChildRequests';
import ChildRewards from './pages/child/ChildRewards';
import ChildQuiz from './pages/child/ChildQuiz';
import ChildFocus from './pages/child/ChildFocus';
import ChildSOS from './pages/child/ChildSOS';
import ChildNotifications from './pages/child/ChildNotifications';
import ChildProfile from './pages/child/ChildProfile';
import ChildLockScreen from './pages/child/ChildLockScreen';
import ChildAI from './pages/child/ChildAI';
import ChildMessaging from './pages/child/ChildMessaging';
import ChildCalendar from './pages/child/ChildCalendar';
import ChildContacts from './pages/child/ChildContacts';
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';

const DEV_MODE = localStorage.getItem('fg_dev_mode') === 'true';

function ParentRouter() {
  const [path, setPath] = useState(window.location.hash || '#/');

  useEffect(() => {
    const handleHashChange = () => setPath(window.location.hash || '#/');
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const renderPage = () => {
    if (path.startsWith('#/child')) return null;
    if (path.startsWith('#/join')) return <FamilyInvitations />;
    if (path === '#/download') return <Download />;
    switch (path) {
      case '#/onboarding': return <Onboarding />;
      case '#/children': return <Children />;
      case '#/screen-time': return <ScreenTime />;
      case '#/app-block': return <AppBlock />;
      case '#/web-filter': return <WebFilter />;
      case '#/location': return <Location />;
      case '#/sos': return <SOS />;
      case '#/security': return <SecurityCenter />;
      case '#/notifications': return <Notifications />;
      case '#/family': return <FamilyManagement />;
      case '#/reports': return <Reports />;
      case '#/quiz': return <QuizDashboard />;
      case '#/ai': return <ParentAI />;
      case '#/invitations': return <FamilyInvitations />;
      case '#/installed-apps': return <InstalledApps />;
      case '#/phone-status': return <PhoneStatus />;
      case '#/always-allowed': return <AlwaysAllowedApps />;
      case '#/':
      default: return <Dashboard />;
    }
  };

  return <Layout>{renderPage()}</Layout>;
}

function ChildRouter({ childId }: { childId: string }) {
  const [path, setPath] = useState(window.location.hash || '#/child/');

  useEffect(() => {
    const handleHashChange = () => setPath(window.location.hash || '#/child/');
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const renderPage = () => {
    switch (path) {
      case '#/child/time': return <ChildScreenTime childId={childId} />;
      case '#/child/apps': return <ChildApps childId={childId} />;
      case '#/child/requests': return <ChildRequests childId={childId} />;
      case '#/child/rewards': return <ChildRewards childId={childId} />;
      case '#/child/quiz': return <ChildQuiz childId={childId} />;
      case '#/child/focus': return <ChildFocus childId={childId} />;
      case '#/child/sos': return <ChildSOS childId={childId} />;
      case '#/child/notifs': return <ChildNotifications childId={childId} />;
      case '#/child/profile': return <ChildProfile childId={childId} />;
      case '#/child/lock': return <ChildLockScreen childId={childId} />;
      case '#/child/ai': return <ChildAI childId={childId} />;
      case '#/child/messages': return <ChildMessaging childId={childId} />;
      case '#/child/calendar': return <ChildCalendar childId={childId} />;
      case '#/child/contacts': return <ChildContacts childId={childId} />;
      case '#/child/':
      default: return <ChildDashboard childId={childId} />;
    }
  };

  return <ChildLayout childId={childId}>{renderPage()}</ChildLayout>;
}

function DevModeToggle({ mode, setMode }: { mode: 'parent' | 'child'; setMode: (m: 'parent' | 'child') => void }) {
  const [devEnabled, setDevEnabled] = useState(DEV_MODE);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        const next = !devEnabled;
        setDevEnabled(next);
        localStorage.setItem('fg_dev_mode', String(next));
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [devEnabled]);

  if (!devEnabled) return null;

  return (
    <div className="dev-mode-toggle">
      <span className="dev-mode-label">DEV</span>
      <button
        className={`dev-mode-btn ${mode === 'parent' ? 'active' : ''}`}
        onClick={() => { setMode('parent'); window.location.hash = '#/'; }}
      >
        Parent
      </button>
      <button
        className={`dev-mode-btn ${mode === 'child' ? 'active' : ''}`}
        onClick={() => { setMode('child'); window.location.hash = '#/child/'; }}
      >
        Enfant
      </button>
    </div>
  );
}

function AppContent() {
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<'parent' | 'child'>('parent');
  const [childId, setChildId] = useState('');

  useEffect(() => {
    if (mode === 'child' && user) {
      const fetchFirstChild = async () => {
        const { data } = await supabase
          .from('children')
          .select('id')
          .eq('parent_id', user.id)
          .limit(1)
          .maybeSingle();
        if (data) setChildId(data.id);
      };
      fetchFirstChild();
    }
  }, [mode, user]);

  if (loading) {
    return <div className="app-loading">Chargement...</div>;
  }

  if (!user) {
    return <Login />;
  }

  const isChildPath = window.location.hash.startsWith('#/child');
  const effectiveMode = isChildPath ? 'child' : mode;

  return (
    <>
      <DevModeToggle mode={effectiveMode} setMode={setMode} />
      {effectiveMode === 'child' && childId ? (
        <ChildRouter childId={childId} />
      ) : (
        <ParentRouter />
      )}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
