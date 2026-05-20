import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Smartphone, Lock, Clock as Unlock, Target, Shield } from 'lucide-react';

interface AppRestriction {
  id: string;
  app_name: string;
  is_blocked: boolean;
  category: string | null;
  time_limit_minutes: number | null;
}

export default function ChildApps({ childId }: { childId: string }) {
  const [restrictions, setRestrictions] = useState<AppRestriction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestApp, setRequestApp] = useState('');
  const [requestDetail, setRequestDetail] = useState('');
  const [requestSent, setRequestSent] = useState(false);

  useEffect(() => {
    const fetchRestrictions = async () => {
      const { data } = await supabase
        .from('app_restrictions')
        .select('*')
        .eq('child_id', childId);
      if (data) setRestrictions(data);
      setLoading(false);
    };
    if (childId) fetchRestrictions();
  }, [childId]);

  const sendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    await supabase.from('permission_requests').insert({
      child_id: childId,
      request_type: 'app_access',
      detail: `Demande d'acces a ${requestApp}. ${requestDetail}`,
    });
    setRequestSent(true);
    setShowRequestForm(false);
    setRequestApp('');
    setRequestDetail('');
    setTimeout(() => setRequestSent(false), 3000);
  };

  if (loading) return <div className="child-page-loading">Chargement...</div>;

  const allowedApps = restrictions.filter(r => !r.is_blocked);
  const blockedApps = restrictions.filter(r => r.is_blocked);

  return (
    <div className="child-apps">
      <div className="child-page-title">
        <Smartphone size={24} />
        <h1>Mes applications</h1>
      </div>

      <div className="child-stats-row">
        <div className="child-stat-card child-stat-green">
          <Unlock size={16} />
          <span className="child-stat-value">{allowedApps.length}</span>
          <span className="child-stat-label">Autorisees</span>
        </div>
        <div className="child-stat-card child-stat-red">
          <Lock size={16} />
          <span className="child-stat-value">{blockedApps.length}</span>
          <span className="child-stat-label">Bloquees</span>
        </div>
      </div>

      {allowedApps.length > 0 && (
        <div className="child-card">
          <div className="child-card-header">
            <h3><Unlock size={16} /> Applications autorisees</h3>
          </div>
          <div className="child-app-grid">
            {allowedApps.map((app) => (
              <div key={app.id} className="child-app-item allowed">
                <div className="child-app-icon">
                  <Smartphone size={20} />
                </div>
                <span className="child-app-name">{app.app_name}</span>
                {app.time_limit_minutes && (
                  <span className="child-app-limit">{app.time_limit_minutes} min/j</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {blockedApps.length > 0 && (
        <div className="child-card">
          <div className="child-card-header">
            <h3><Lock size={16} /> Applications bloquees</h3>
          </div>
          <div className="child-app-grid">
            {blockedApps.map((app) => (
              <div key={app.id} className="child-app-item blocked">
                <div className="child-app-icon blocked-icon">
                  <Lock size={20} />
                </div>
                <span className="child-app-name">{app.app_name}</span>
                <span className="child-app-reason">
                  <Shield size={12} /> {app.category ?? 'Bloquee par tes parents'}
                </span>
                <button
                  className="child-app-request-btn"
                  onClick={() => { setRequestApp(app.app_name); setShowRequestForm(true); }}
                >
                  <Target size={12} /> Demander
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {showRequestForm && (
        <div className="child-modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowRequestForm(false); }}>
          <div className="child-modal">
            <h3>Demander l'acces a {requestApp}</h3>
            <form onSubmit={sendRequest}>
              <div className="form-group">
                <label>Pourquoi as-tu besoin de cette app ?</label>
                <textarea
                  value={requestDetail}
                  onChange={(e) => setRequestDetail(e.target.value)}
                  placeholder="Explique a tes parents pourquoi tu en as besoin..."
                  rows={3}
                  required
                />
              </div>
              <div className="child-form-actions">
                <button type="submit" className="child-btn-primary">Envoyer la demande</button>
                <button type="button" className="child-btn-secondary" onClick={() => setShowRequestForm(false)}>Annuler</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {requestSent && (
        <div className="child-toast">
          <Target size={16} /> Demande envoyee a tes parents !
        </div>
      )}

      {restrictions.length === 0 && (
        <div className="child-empty">
          <Smartphone size={48} />
          <p>Aucune application configuree pour le moment.</p>
        </div>
      )}
    </div>
  );
}
