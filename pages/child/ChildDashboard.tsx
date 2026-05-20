import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Clock, Gift, Target, Bell, Sparkles, Star, Zap } from 'lucide-react';

interface ChildData {
  id: string;
  name: string;
  age: number;
}

interface ScreenTimeRule {
  daily_limit_minutes: number;
  bedtime_start: string;
  bedtime_end: string;
}

interface ChildProfile {
  avatar_emoji: string;
  theme_color: string;
  xp: number;
  level: number;
  streak_days: number;
  badges: Record<string, unknown>[];
}

interface Reward {
  id: string;
  task_name: string;
  reward_minutes: number;
  is_completed: boolean;
  streak_days: number;
}

interface PermissionRequest {
  id: string;
  request_type: string;
  detail: string;
  status: string;
}

export default function ChildDashboard({ childId }: { childId: string }) {
  const [child, setChild] = useState<ChildData | null>(null);
  const [rule, setRule] = useState<ScreenTimeRule | null>(null);
  const [profile, setProfile] = useState<ChildProfile | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [pendingRequests, setPendingRequests] = useState<PermissionRequest[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      const { data: childData } = await supabase
        .from('children')
        .select('id, name, age')
        .eq('id', childId)
        .maybeSingle();
      if (childData) setChild(childData);

      const { data: ruleData } = await supabase
        .from('screen_time_rules')
        .select('daily_limit_minutes, bedtime_start, bedtime_end')
        .eq('child_id', childId)
        .maybeSingle();
      if (ruleData) setRule(ruleData);

      const { data: profileData } = await supabase
        .from('child_profiles')
        .select('*')
        .eq('id', childId)
        .maybeSingle();
      if (profileData) setProfile(profileData);

      const { data: rewardData } = await supabase
        .from('reward_system')
        .select('id, task_name, reward_minutes, is_completed, streak_days')
        .eq('child_id', childId)
        .order('created_at', { ascending: false })
        .limit(5);
      if (rewardData) setRewards(rewardData);

      const { data: requestData } = await supabase
        .from('permission_requests')
        .select('id, request_type, detail, status')
        .eq('child_id', childId)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });
      if (requestData) setPendingRequests(requestData);

      setLoading(false);
    };
    if (childId) fetchData();
  }, [childId]);

  const timeRemaining = rule?.daily_limit_minutes ?? 0;
  const timeUsed = 0;
  const progressPct = rule ? Math.min((timeUsed / rule.daily_limit_minutes) * 100, 100) : 0;

  if (loading) return <div className="child-page-loading">Chargement...</div>;

  const greeting = () => {
    const h = currentTime.getHours();
    if (h < 12) return 'Bonjour';
    if (h < 18) return 'Bon apres-midi';
    return 'Bonsoir';
  };

  return (
    <div className="child-dashboard">
      <div className="child-hero">
        <div className="child-hero-avatar">{profile?.avatar_emoji ?? '😊'}</div>
        <div className="child-hero-info">
          <h1>{greeting()} {child?.name} !</h1>
          <p className="child-hero-time">
            {currentTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
          </p>
          <div className="child-hero-level">
            <Star size={14} /> Niveau {profile?.level ?? 1}
            <span className="child-hero-xp">{(profile?.xp ?? 0) % 100}/100 XP</span>
          </div>
        </div>
      </div>

      <div className="child-time-ring-section">
        <div className="child-time-ring" style={{ '--pct': `${100 - progressPct}%` } as React.CSSProperties}>
          <div className="child-time-ring-inner">
            <Clock size={20} />
            <span className="child-time-value">{timeRemaining - timeUsed}</span>
            <span className="child-time-label">min restantes</span>
          </div>
        </div>
        <div className="child-time-details">
          <div className="child-time-detail-item">
            <span className="child-time-detail-label">Limite</span>
            <span className="child-time-detail-value">{rule?.daily_limit_minutes ?? 0} min</span>
          </div>
          <div className="child-time-detail-item">
            <span className="child-time-detail-label">Utilise</span>
            <span className="child-time-detail-value">{timeUsed} min</span>
          </div>
          <div className="child-time-detail-item">
            <span className="child-time-detail-label">Coucher</span>
            <span className="child-time-detail-value">{rule?.bedtime_start ?? '--:--'}</span>
          </div>
        </div>
      </div>

      <div className="child-quick-actions">
        <a href="#/child/focus" className="child-quick-btn focus">
          <Zap size={20} />
          <span>Mode Focus</span>
        </a>
        <a href="#/child/requests" className="child-quick-btn request">
          <Target size={20} />
          <span>Demander</span>
        </a>
        <a href="#/child/sos" className="child-quick-btn sos">
          <Bell size={20} />
          <span>Urgence</span>
        </a>
      </div>

      {pendingRequests.length > 0 && (
        <div className="child-card child-card-info">
          <h3><Bell size={16} /> Demandes en attente ({pendingRequests.length})</h3>
          <p>Tes parents n'ont pas encore repondu a tes demandes.</p>
        </div>
      )}

      {rewards.length > 0 && (
        <div className="child-card">
          <div className="child-card-header">
            <h3><Gift size={16} /> Mes objectifs</h3>
          </div>
          <div className="child-reward-list">
            {rewards.map((reward) => (
              <div key={reward.id} className={`child-reward-item ${reward.is_completed ? 'done' : ''}`}>
                <div className="child-reward-info">
                  {reward.is_completed ? <Star size={16} className="child-star-done" /> : <Star size={16} />}
                  <span>{reward.task_name}</span>
                </div>
                <span className="child-reward-minutes">+{reward.reward_minutes} min</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="child-card child-ai-tip">
        <Sparkles size={16} />
        <p>
          {child?.age && child.age <= 8
            ? 'Bravo pour aujourd\'hui ! N\'oublie pas de faire tes devoirs avant de jouer.'
            : child?.age && child.age <= 12
              ? 'Tu geres bien ton temps ! Continue comme ca pour gagner plus de recompenses.'
              : 'Bon travail ! Pense a faire des pauses regulieres pour rester concentre.'}
        </p>
      </div>

      {profile && profile.streak_days > 0 && (
        <div className="child-streak-banner">
          <Zap size={18} />
          <span>Serie de <strong>{profile.streak_days} jours</strong> ! Continue comme ca !</span>
        </div>
      )}
    </div>
  );
}
