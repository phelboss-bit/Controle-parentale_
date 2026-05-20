import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Users, Plus, Trash2, Eye, EyeOff, MessageCircle, Shield } from 'lucide-react';

interface Contact {
  id: string;
  contact_name: string;
  contact_phone: string;
  is_authorized: boolean;
  can_see_profile: boolean;
  can_send_message: boolean;
}

export default function ChildContacts({ childId }: { childId: string }) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [profileVisible, setProfileVisible] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newContact, setNewContact] = useState({ name: '', phone: '' });

  useEffect(() => {
    const fetchContacts = async () => {
      const { data } = await supabase
        .from('contacts_authorization')
        .select('*')
        .eq('child_id', childId)
        .order('contact_name', { ascending: true });
      if (data) setContacts(data as Contact[]);
      setLoading(false);
    };
    if (childId) fetchContacts();
  }, [childId]);

  const addContact = async () => {
    if (!newContact.name.trim() || !newContact.phone.trim()) return;
    const { data } = await supabase.from('contacts_authorization').insert({
      child_id: childId,
      contact_name: newContact.name,
      contact_phone: newContact.phone,
      is_authorized: true,
      can_see_profile: true,
      can_send_message: false,
    }).select().maybeSingle();

    if (data) setContacts(prev => [...prev, data as Contact]);
    setNewContact({ name: '', phone: '' });
    setShowForm(false);
  };

  const toggleAuth = async (id: string, field: 'is_authorized' | 'can_see_profile' | 'can_send_message', value: boolean) => {
    await supabase.from('contacts_authorization').update({ [field]: !value }).eq('id', id);
    setContacts(prev => prev.map(c => c.id === id ? { ...c, [field]: !value } : c));
  };

  const deleteContact = async (id: string) => {
    await supabase.from('contacts_authorization').delete().eq('id', id);
    setContacts(prev => prev.filter(c => c.id !== id));
  };

  if (loading) return <div className="child-page-loading">Chargement...</div>;

  return (
    <div className="child-contacts">
      <div className="child-page-title">
        <Users size={24} />
        <h1>Contacts autorises</h1>
      </div>

      <div className="child-contacts-visibility">
        <div className="child-contacts-vis-card">
          <Shield size={20} />
          <div>
            <h3>Visibilite du profil</h3>
            <p>{profileVisible ? 'Les contacts autorises peuvent voir ton profil' : 'Profil prive'}</p>
          </div>
          <button className={`child-contacts-toggle ${profileVisible ? 'on' : 'off'}`} onClick={() => setProfileVisible(!profileVisible)}>
            {profileVisible ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
        </div>
      </div>

      <button className="child-btn-primary" onClick={() => setShowForm(true)}>
        <Plus size={16} /> Ajouter un contact
      </button>

      <div className="child-contacts-list">
        {contacts.map(contact => (
          <div key={contact.id} className="child-contacts-item">
            <div className="child-contacts-avatar">
              {contact.contact_name.charAt(0).toUpperCase()}
            </div>
            <div className="child-contacts-info">
              <span className="child-contacts-name">{contact.contact_name}</span>
              <span className="child-contacts-phone">{contact.contact_phone}</span>
            </div>
            <div className="child-contacts-perms">
              <button
                className={`child-contacts-perm ${contact.can_see_profile ? 'active' : ''}`}
                onClick={() => toggleAuth(contact.id, 'can_see_profile', contact.can_see_profile)}
                title="Voir le profil"
              >
                <Eye size={14} />
              </button>
              <button
                className={`child-contacts-perm ${contact.can_send_message ? 'active' : ''}`}
                onClick={() => toggleAuth(contact.id, 'can_send_message', contact.can_send_message)}
                title="Envoyer messages"
              >
                <MessageCircle size={14} />
              </button>
              <button className="child-contacts-perm delete" onClick={() => deleteContact(contact.id)}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
        {contacts.length === 0 && (
          <div className="child-empty">
            <Users size={48} />
            <p>Aucun contact autorise</p>
          </div>
        )}
      </div>

      {showForm && (
        <div className="child-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="child-modal" onClick={e => e.stopPropagation()}>
            <h3>Ajouter un contact</h3>
            <div className="child-form-group">
              <label>Nom</label>
              <input value={newContact.name} onChange={e => setNewContact(p => ({ ...p, name: e.target.value }))} placeholder="Nom du contact" />
            </div>
            <div className="child-form-group">
              <label>Telephone</label>
              <input value={newContact.phone} onChange={e => setNewContact(p => ({ ...p, phone: e.target.value }))} placeholder="+33 6 12 34 56 78" />
            </div>
            <div className="child-form-actions">
              <button className="child-btn-primary" onClick={addContact}>Ajouter</button>
              <button className="child-btn-secondary" onClick={() => setShowForm(false)}>Annuler</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
