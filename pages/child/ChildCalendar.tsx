import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Calendar, Clock, Plus, Trash2, Bell, Gift, School, ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  event_type: string;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  color: string;
  reminder_minutes_before: number;
}

interface Alarm {
  id: string;
  label: string;
  alarm_time: string;
  days_of_week: string[];
  sound_type: string;
  is_active: boolean;
  snooze_enabled: boolean;
}

const DAYS_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const MONTHS_FR = ['Janvier', 'Fevrier', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Aout', 'Septembre', 'Octobre', 'Novembre', 'Decembre'];
const EVENT_ICONS: Record<string, typeof Calendar> = { appointment: Clock, birthday: Gift, school: School, reminder: Bell, other: Calendar };
const EVENT_COLORS: Record<string, string> = { appointment: '#3b82f6', birthday: '#ec4899', school: '#22c55e', reminder: '#f59e0b', other: '#64748b' };
const SOUNDS = ['default', 'gentle', 'nature', 'digital', 'classic', 'melody'];

export default function ChildCalendar({ childId }: { childId: string }) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showEventForm, setShowEventForm] = useState(false);
  const [showAlarmForm, setShowAlarmForm] = useState(false);
  const [tab, setTab] = useState<'calendar' | 'alarms'>('calendar');
  const [loading, setLoading] = useState(true);

  const [newEvent, setNewEvent] = useState({ title: '', description: '', event_type: 'other', start_time: '09:00', end_time: '10:00', color: '#3b82f6' });
  const [newAlarm, setNewAlarm] = useState({ label: 'Reveil', alarm_time: '07:00', days: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'], sound: 'default' });

  useEffect(() => {
    const fetchData = async () => {
      const { data: eventData } = await supabase
        .from('calendar_events')
        .select('*')
        .eq('child_id', childId)
        .order('event_date', { ascending: true });
      if (eventData) setEvents(eventData as CalendarEvent[]);

      const { data: alarmData } = await supabase
        .from('alarms')
        .select('*')
        .eq('child_id', childId)
        .order('alarm_time', { ascending: true });
      if (alarmData) setAlarms(alarmData as Alarm[]);

      setLoading(false);
    };
    if (childId) fetchData();
  }, [childId]);

  const getDaysInMonth = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const offset = firstDay === 0 ? 6 : firstDay - 1;
    return { daysInMonth, offset };
  };

  const getEventsForDate = (dateStr: string) => events.filter(e => e.event_date === dateStr);

  const addEvent = async () => {
    if (!newEvent.title.trim() || !selectedDate) return;
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const { data } = await supabase.from('calendar_events').insert({
      child_id: childId,
      created_by: user.id,
      title: newEvent.title,
      description: newEvent.description,
      event_type: newEvent.event_type,
      event_date: selectedDate,
      start_time: newEvent.start_time,
      end_time: newEvent.end_time,
      color: EVENT_COLORS[newEvent.event_type] ?? newEvent.color,
    }).select().maybeSingle();

    if (data) {
      setEvents(prev => [...prev, data as CalendarEvent]);
    }
    setNewEvent({ title: '', description: '', event_type: 'other', start_time: '09:00', end_time: '10:00', color: '#3b82f6' });
    setShowEventForm(false);
  };

  const addAlarm = async () => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;

    const { data } = await supabase.from('alarms').insert({
      child_id: childId,
      label: newAlarm.label,
      alarm_time: newAlarm.alarm_time,
      days_of_week: newAlarm.days,
      sound_type: newAlarm.sound,
      created_by: user.id,
    }).select().maybeSingle();

    if (data) setAlarms(prev => [...prev, data as Alarm]);
    setNewAlarm({ label: 'Reveil', alarm_time: '07:00', days: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'], sound: 'default' });
    setShowAlarmForm(false);
  };

  const deleteEvent = async (id: string) => {
    await supabase.from('calendar_events').delete().eq('id', id);
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  const toggleAlarm = async (id: string, isActive: boolean) => {
    await supabase.from('alarms').update({ is_active: !isActive }).eq('id', id);
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, is_active: !isActive } : a));
  };

  const deleteAlarm = async (id: string) => {
    await supabase.from('alarms').delete().eq('id', id);
    setAlarms(prev => prev.filter(a => a.id !== id));
  };

  const toggleDay = (day: string) => {
    setNewAlarm(prev => ({
      ...prev,
      days: prev.days.includes(day) ? prev.days.filter(d => d !== day) : [...prev.days, day],
    }));
  };

  if (loading) return <div className="child-page-loading">Chargement...</div>;

  const { daysInMonth, offset } = getDaysInMonth();
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  return (
    <div className="child-calendar">
      <div className="child-page-title">
        <Calendar size={24} />
        <h1>Calendrier</h1>
      </div>

      <div className="child-calendar-tabs">
        <button className={`child-calendar-tab ${tab === 'calendar' ? 'active' : ''}`} onClick={() => setTab('calendar')}>
          <Calendar size={16} /> Calendrier
        </button>
        <button className={`child-calendar-tab ${tab === 'alarms' ? 'active' : ''}`} onClick={() => setTab('alarms')}>
          <Clock size={16} /> Reveils
        </button>
      </div>

      {tab === 'calendar' ? (
        <>
          <div className="child-calendar-nav">
            <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}>
              <ChevronLeft size={20} />
            </button>
            <h3>{MONTHS_FR[currentMonth.getMonth()]} {currentMonth.getFullYear()}</h3>
            <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}>
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="child-calendar-grid">
            {DAYS_FR.map(d => <div key={d} className="child-calendar-day-name">{d}</div>)}
            {Array.from({ length: offset }).map((_, i) => <div key={`e${i}`} className="child-calendar-day empty" />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dayEvents = getEventsForDate(dateStr);
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedDate;
              return (
                <button
                  key={dateStr}
                  className={`child-calendar-day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedDate(dateStr)}
                >
                  <span>{day}</span>
                  {dayEvents.length > 0 && (
                    <div className="child-calendar-dots">
                      {dayEvents.slice(0, 3).map((e, j) => (
                        <span key={j} className="child-calendar-dot" style={{ background: e.color }} />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {selectedDate && (
            <div className="child-card">
              <div className="child-card-header">
                <h3>{new Date(selectedDate + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
                <button className="child-btn-sm" onClick={() => setShowEventForm(true)}>
                  <Plus size={14} />
                </button>
              </div>
              <div className="child-calendar-events">
                {getEventsForDate(selectedDate).map(event => {
                  const Icon = EVENT_ICONS[event.event_type] ?? Calendar;
                  return (
                    <div key={event.id} className="child-calendar-event" style={{ borderLeftColor: event.color }}>
                      <Icon size={16} style={{ color: event.color }} />
                      <div className="child-calendar-event-info">
                        <span className="child-calendar-event-title">{event.title}</span>
                        <span className="child-calendar-event-time">
                          {event.start_time ?? ''}{event.end_time ? ` - ${event.end_time}` : ''}
                        </span>
                      </div>
                      <button className="child-btn-icon-sm" onClick={() => deleteEvent(event.id)}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  );
                })}
                {getEventsForDate(selectedDate).length === 0 && (
                  <p className="child-empty-text">Aucun evenement ce jour</p>
                )}
              </div>
            </div>
          )}

          {showEventForm && (
            <div className="child-modal-overlay" onClick={() => setShowEventForm(false)}>
              <div className="child-modal" onClick={e => e.stopPropagation()}>
                <h3>Nouvel evenement</h3>
                <div className="child-form-group">
                  <label>Titre</label>
                  <input value={newEvent.title} onChange={e => setNewEvent(p => ({ ...p, title: e.target.value }))} placeholder="Rendez-vous..." />
                </div>
                <div className="child-form-group">
                  <label>Type</label>
                  <select value={newEvent.event_type} onChange={e => setNewEvent(p => ({ ...p, event_type: e.target.value }))}>
                    <option value="appointment">Rendez-vous</option>
                    <option value="birthday">Anniversaire</option>
                    <option value="school">Ecole</option>
                    <option value="reminder">Rappel</option>
                    <option value="other">Autre</option>
                  </select>
                </div>
                <div className="child-form-row">
                  <div className="child-form-group">
                    <label>Debut</label>
                    <input type="time" value={newEvent.start_time} onChange={e => setNewEvent(p => ({ ...p, start_time: e.target.value }))} />
                  </div>
                  <div className="child-form-group">
                    <label>Fin</label>
                    <input type="time" value={newEvent.end_time} onChange={e => setNewEvent(p => ({ ...p, end_time: e.target.value }))} />
                  </div>
                </div>
                <div className="child-form-group">
                  <label>Description</label>
                  <textarea value={newEvent.description} onChange={e => setNewEvent(p => ({ ...p, description: e.target.value }))} placeholder="Details..." rows={2} />
                </div>
                <div className="child-form-actions">
                  <button className="child-btn-primary" onClick={addEvent}>Ajouter</button>
                  <button className="child-btn-secondary" onClick={() => setShowEventForm(false)}>Annuler</button>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <button className="child-btn-primary child-alarm-add" onClick={() => setShowAlarmForm(true)}>
            <Plus size={16} /> Nouveau reveil
          </button>

          <div className="child-alarm-list">
            {alarms.map(alarm => (
              <div key={alarm.id} className={`child-alarm-card ${alarm.is_active ? 'active' : 'inactive'}`}>
                <div className="child-alarm-time">{alarm.alarm_time}</div>
                <div className="child-alarm-info">
                  <span className="child-alarm-label">{alarm.label}</span>
                  <span className="child-alarm-days">{alarm.days_of_week.join(', ')}</span>
                </div>
                <div className="child-alarm-actions">
                  <button className={`child-alarm-toggle ${alarm.is_active ? 'on' : 'off'}`} onClick={() => toggleAlarm(alarm.id, alarm.is_active)}>
                    {alarm.is_active ? 'ON' : 'OFF'}
                  </button>
                  <button className="child-btn-icon-sm" onClick={() => deleteAlarm(alarm.id)}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
            {alarms.length === 0 && (
              <div className="child-empty">
                <Clock size={48} />
                <p>Aucun reveil configure</p>
              </div>
            )}
          </div>

          {showAlarmForm && (
            <div className="child-modal-overlay" onClick={() => setShowAlarmForm(false)}>
              <div className="child-modal" onClick={e => e.stopPropagation()}>
                <h3>Nouveau reveil</h3>
                <div className="child-form-group">
                  <label>Heure</label>
                  <input type="time" value={newAlarm.alarm_time} onChange={e => setNewAlarm(p => ({ ...p, alarm_time: e.target.value }))} />
                </div>
                <div className="child-form-group">
                  <label>Label</label>
                  <input value={newAlarm.label} onChange={e => setNewAlarm(p => ({ ...p, label: e.target.value }))} placeholder="Reveil" />
                </div>
                <div className="child-form-group">
                  <label>Jours</label>
                  <div className="child-alarm-days-picker">
                    {DAYS_FR.map(d => (
                      <button
                        key={d}
                        className={`child-alarm-day-btn ${newAlarm.days.includes(d) ? 'active' : ''}`}
                        onClick={() => toggleDay(d)}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="child-form-group">
                  <label>Son</label>
                  <select value={newAlarm.sound} onChange={e => setNewAlarm(p => ({ ...p, sound: e.target.value }))}>
                    {SOUNDS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
                <div className="child-form-actions">
                  <button className="child-btn-primary" onClick={addAlarm}>Creer</button>
                  <button className="child-btn-secondary" onClick={() => setShowAlarmForm(false)}>Annuler</button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
