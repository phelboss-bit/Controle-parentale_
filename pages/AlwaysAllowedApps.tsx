import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Shield, Plus, Trash2, GraduationCap, Moon, Clock, Smartphone } from 'lucide-react';

interface AllowedApp {
  id: string;
  app_name: string;
  package_name: string;
  allowed_during_school: boolean;
  allowed_during_sleep: boolean;
  allowed_during_blocked: boolean;
}

export default function AlwaysAllowedApps() {
  const { user } = useAuth();
  const [apps, setApps] = useState<AllowedApp[]>([]);
  const [children, setChildren] = useState<{ id: string; name: string }[]>([]);
  const [selectedChild, setSelectedChild] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [newApp, setNewApp] = useState({ name: '', package: '', school: false, sleep: false, blocked: true });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChildren = async () => {
      if (!user) return;
      const { data } = await supabase.from('children').select('id, name').eq('parent_id', user.id);
      if (data) {
        setChildren(data);
        if (data.length > 0 && !selectedChild) setSelectedChild(data[0].id);
      }
    };
    fetchChildren();
  }, [user]);

  useEffect(() => {
    const fetchApps = async () => {
      if (!selectedChild) { setLoading(false); return; }
      const { data } = await supabase.from('always_allowed_apps').select('*').eq('child_id', selectedChild);
      if (data) setApps(data as AllowedApp[]);
      setLoading(false);
    };
    fetchApps();
  }, [selectedChild]);

  const addApp = async () => {
    if (!newApp.name.trim()) return;
    const { data } = await supabase.from('always_allowed_apps').insert({
      child_id: selectedChild,
      app_name: newApp.name,
      package_name: newApp.package,
      allowed_during_school: newApp.school,
      allowed_during_sleep: newApp.sleep,
      allowed_during_blocked: newApp.blocked,
    }).select().maybeSingle();
    if (data) setApps(prev => [...prev, data as AllowedApp]);
    setNewApp({ name: '', package: '', school: false, sleep: false, blocked: true });
    setShowForm(false);
  };

  const togglePermission = async (id: string, field: 'allowed_during_school' | 'allowed_during_sleep' | 'allowed_during_blocked', value: boolean) => {
    await supabase.from('always_allowed_apps').update({ [field]: !value }).eq('id', id);
    setApps(prev => prev.map(a => a.id === id ? { ...a, [field]: !value } : a));
  };

  const deleteApp = async (id: string) => {
    await supabase.from('always_allowed_apps').delete().eq('id', id);
    setApps(prev => prev.filter(a => a.id !== id));
  };

  if (loading) return <div className="page-loading">Chargement...</div>;

  return (
    <div className="always-allowed-page">
      <div className="page-header">
        <div>
          <h1><Shield size={24} /> Apps toujours autorisees</h1>
          <p>Applications accessibles meme quand le telephone est bloque</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={18} /> Ajouter
        </button>
      </div>

      {children.length > 1 && (
        <div className="card">
          <div className="form-group">
            <label>Enfant</label>
            <select value={selectedChild} onChange={e => setSelectedChild(e.target.value)}>
              {children.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
      )}

      <div className="aaa-info card">
        <Shield size={20} />
        <p>Ces applications restent accessibles meme pendant les periodes de blocage (ecole, nuit, temps ecoule).</p>
      </div>

      <div className="aaa-apps-list">
        {apps.map(app => (
          <div key={app.id} className="aaa-app-card">
            <div className="aaa-app-icon">
              <Smartphone size={20} />
            </div>
            <div className="aaa-app-info">
              <span className="aaa-app-name">{app.app_name}</span>
              <span className="aaa-app-package">{app.package_name}</span>
            </div>
            <div className="aaa-app-perms">
              <button
                className={`aaa-perm ${app.allowed_during_school ? 'active' : ''}`}
                onClick={() => togglePermission(app.id, 'allowed_during_school', app.allowed_during_school)}
                title="Ecole"
              >
                <GraduationCap size={14} />
              </button>
              <button
                className={`aaa-perm ${app.allowed_during_sleep ? 'active' : ''}`}
                onClick={() => togglePermission(app.id, 'allowed_during_sleep', app.allowed_during_sleep)}
                title="Nuit"
              >
                <Moon size={14} />
              </button>
              <button
                className={`aaa-perm ${app.allowed_during_blocked ? 'active' : ''}`}
                onClick={() => togglePermission(app.id, 'allowed_during_blocked', app.allowed_during_blocked)}
                title="Bloque"
              >
                <Clock size={14} />
              </button>
              <button className="aaa-perm delete" onClick={() => deleteApp(app.id)}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
        {apps.length === 0 && (
          <div className="empty-state">
            <Shield size={48} />
            <h2>Aucune application toujours autorisee</h2>
            <p>Ajoutez des applications qui resteront accessibles meme quand le telephone est bloque.</p>
          </div>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Ajouter une application</h3>
            <div className="form-group">
              <label>Nom de l'application</label>
              <input value={newApp.name} onChange={e => setNewApp(p => ({ ...p, name: e.target.value }))} placeholder="WhatsApp" />
            </div>
            <div className="form-group">
              <label>Package (optionnel)</label>
              <input value={newApp.package} onChange={e => setNewApp(p => ({ ...p, package: e.target.value }))} placeholder="com.whatsapp" />
            </div>
            <div className="form-group">
              <label>Autoriser pendant</label>
              <div className="aaa-form-perms">
                <label className="aaa-check-label">
                  <input type="checkbox" checked={newApp.school} onChange={e => setNewApp(p => ({ ...p, school: e.target.checked }))} />
                  <GraduationCap size={14} /> Ecole
                </label>
                <label className="aaa-check-label">
                  <input type="checkbox" checked={newApp.sleep} onChange={e => setNewApp(p => ({ ...p, sleep: e.target.checked }))} />
                  <Moon size={14} /> Nuit
                </label>
                <label className="aaa-check-label">
                  <input type="checkbox" checked={newApp.blocked} onChange={e => setNewApp(p => ({ ...p, blocked: e.target.checked }))} />
                  <Clock size={14} /> Heures bloquees
                </label>
              </div>
            </div>
            <div className="form-actions">
              <button className="btn-primary" onClick={addApp}>Ajouter</button>
              <button className="btn-secondary" onClick={() => setShowForm(false)}>Annuler</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
