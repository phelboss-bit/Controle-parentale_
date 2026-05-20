import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import {
  LayoutDashboard, Clock, Smartphone, Globe, MapPin,
  TriangleAlert as AlertTriangle, Users, LogOut, Shield, Menu, X,
  Bell, ChartBar as BarChart3, UserPlus, KeyRound, BookOpen, Bot,
  QrCode, Activity, ShieldCheck
} from 'lucide-react';

const navItems = [
  { path: '#/', label: 'Tableau de bord', icon: LayoutDashboard },
  { path: '#/children', label: 'Mes enfants', icon: Users },
  { path: '#/screen-time', label: 'Temps d\'ecran', icon: Clock },
  { path: '#/app-block', label: 'Blocage apps', icon: Smartphone },
  { path: '#/installed-apps', label: 'Apps detectees', icon: Smartphone },
  { path: '#/web-filter', label: 'Filtre web', icon: Globe },
  { path: '#/location', label: 'Localisation', icon: MapPin },
  { path: '#/sos', label: 'Alertes SOS', icon: AlertTriangle },
  { path: '#/notifications', label: 'Notifications', icon: Bell },
  { path: '#/reports', label: 'Rapports', icon: BarChart3 },
  { path: '#/quiz', label: 'Quiz scolaires', icon: BookOpen },
  { path: '#/phone-status', label: 'Statut tel.', icon: Activity },
  { path: '#/always-allowed', label: 'Apps autorisees', icon: ShieldCheck },
  { path: '#/invitations', label: 'Invitations', icon: QrCode },
  { path: '#/ai', label: 'Assistant IA', icon: Bot },
  { path: '#/security', label: 'Securite', icon: KeyRound },
  { path: '#/family', label: 'Famille', icon: UserPlus },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState(window.location.hash || '#/');
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const handleHashChange = () => setCurrentPath(window.location.hash || '#/');
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (!user) return;

    const fetchUnread = async () => {
      const { count } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_read', false);
      setUnreadCount(count ?? 0);
    };

    fetchUnread();

    const channel = supabase
      .channel('nav-notifications')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` },
        () => { fetchUnread(); }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` },
        () => { fetchUnread(); }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user]);

  return (
    <div className="app-layout">
      <button className="mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
        {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Shield size={28} />
          <span>FamilyGuard</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <a
              key={item.path}
              href={item.path}
              className={`nav-item ${currentPath === item.path ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
              {item.path === '#/notifications' && unreadCount > 0 && (
                <span className="nav-badge">{unreadCount}</span>
              )}
            </a>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">
              {user?.email?.charAt(0).toUpperCase() ?? 'U'}
            </div>
            <div className="user-details">
              <span className="user-email">{user?.email}</span>
            </div>
          </div>
          <button className="btn-icon logout-btn" onClick={signOut} title="Deconnexion">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
