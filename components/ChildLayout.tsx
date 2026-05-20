import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import {
  Hop as Home, Clock, Smartphone, Gift, Target, Bell, Shield, Palette,
  Menu, X, LogOut, BookOpen, Bot, ChefHat, MessageCircle, Calendar, Users
} from 'lucide-react';

const childNavItems = [
  { path: '#/child/', label: 'Accueil', icon: Home },
  { path: '#/child/time', label: 'Mon temps', icon: Clock },
  { path: '#/child/apps', label: 'Mes apps', icon: Smartphone },
  { path: '#/child/requests', label: 'Demandes', icon: Target },
  { path: '#/child/rewards', label: 'Recompenses', icon: Gift },
  { path: '#/child/quiz', label: 'Quiz', icon: BookOpen },
  { path: '#/child/ai', label: 'Assistant IA', icon: Bot },
  { path: '#/child/kitchen', label: 'Cuisine', icon: ChefHat },
  { path: '#/child/messages', label: 'Messages', icon: MessageCircle },
  { path: '#/child/calendar', label: 'Calendrier', icon: Calendar },
  { path: '#/child/contacts', label: 'Contacts', icon: Users },
  { path: '#/child/focus', label: 'Focus', icon: Target },
  { path: '#/child/sos', label: 'Secours', icon: Shield },
  { path: '#/child/notifs', label: 'Alertes', icon: Bell },
  { path: '#/child/profile', label: 'Profil', icon: Palette },
];

interface ChildProfile {
  id: string;
  avatar_emoji: string;
  theme_color: string;
  xp: number;
  level: number;
  streak_days: number;
}

interface ChildInfo {
  id: string;
  name: string;
  age: number;
}

export default function ChildLayout({ children, childId }: { children: React.ReactNode; childId: string }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState(window.location.hash || '#/child/');
  const [childInfo, setChildInfo] = useState<ChildInfo | null>(null);
  const [childProfile, setChildProfile] = useState<ChildProfile | null>(null);

  useEffect(() => {
    const handleHashChange = () => setCurrentPath(window.location.hash || '#/child/');
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    const fetchChild = async () => {
      const { data } = await supabase
        .from('children')
        .select('id, name, age')
        .eq('id', childId)
        .maybeSingle();
      if (data) setChildInfo(data);

      const { data: profile } = await supabase
        .from('child_profiles')
        .select('*')
        .eq('id', childId)
        .maybeSingle();
      if (profile) setChildProfile(profile);
    };
    if (childId) fetchChild();
  }, [childId]);

  const themeColors: Record<string, string> = {
    blue: '#3b82f6',
    green: '#22c55e',
    orange: '#f59e0b',
    pink: '#ec4899',
    purple: '#8b5cf6',
    teal: '#14b8a6',
  };
  const themeColor = themeColors[childProfile?.theme_color ?? 'blue'] ?? '#3b82f6';

  return (
    <div className="child-layout" style={{ '--child-theme': themeColor } as React.CSSProperties}>
      <button className="child-mobile-menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
        {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {sidebarOpen && <div className="child-sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      <aside className={`child-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="child-sidebar-header">
          <span className="child-sidebar-avatar">{childProfile?.avatar_emoji ?? '😊'}</span>
          <div className="child-sidebar-name">
            <strong>{childInfo?.name ?? 'Enfant'}</strong>
            <span className="child-level-badge">Niv. {childProfile?.level ?? 1}</span>
          </div>
        </div>

        <nav className="child-sidebar-nav">
          {childNavItems.map((item) => (
            <a
              key={item.path}
              href={item.path}
              className={`child-nav-item ${currentPath === item.path ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="child-sidebar-footer">
          <div className="child-xp-bar">
            <div className="child-xp-fill" style={{ width: `${((childProfile?.xp ?? 0) % 100)}%` }} />
            <span>{(childProfile?.xp ?? 0) % 100}/100 XP</span>
          </div>
          <a href="#/" className="child-exit-btn">
            <LogOut size={16} /> Mode parent
          </a>
        </div>
      </aside>

      <main className="child-main-content">
        {children}
      </main>
    </div>
  );
}
