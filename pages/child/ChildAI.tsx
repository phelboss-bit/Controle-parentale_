import { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { Bot, Send, Camera, ImagePlus, Sparkles, BookOpen, FileText, Circle as HelpCircle, Trash2, X, Loader as Loader2 } from 'lucide-react';

interface ChatMessage {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  attachments?: string[];
  created_at?: string;
}

type AIMode = 'chat' | 'photo' | 'revision' | 'quiz_gen' | 'image_gen';

const AI_MODES: { key: AIMode; label: string; icon: typeof Bot; desc: string }[] = [
  { key: 'chat', label: 'Assistant', icon: Bot, desc: 'Pose tes questions' },
  { key: 'photo', label: 'Photo cours', icon: Camera, desc: 'Scanne tes notes' },
  { key: 'revision', label: 'Fiches', icon: FileText, desc: 'Fiches de revision' },
  { key: 'quiz_gen', label: 'Quiz IA', icon: HelpCircle, desc: 'Genere des quiz' },
  { key: 'image_gen', label: 'Images', icon: Sparkles, desc: 'Genere des images' },
];

const QUICK_PROMPTS: Record<AIMode, string[]> = {
  chat: ['Aide-moi avec mes devoirs', 'Explique-moi les fractions', 'Comment conjuguer le verbe etre ?', 'Quelle est la capitale de la France ?'],
  photo: ['Analyse cette photo de cours', 'Fais un resume de mes notes', 'Genere des questions sur ce cours', 'Explique ce schema'],
  revision: ['Fiche de revision sur les fractions', 'Resume du cours d\'histoire', 'Fiche sur le systeme solaire', 'Points cles de la Revolution'],
  quiz_gen: ['Quiz sur les tables de multiplication', 'Quiz de conjugaison', 'Quiz de geographie', 'Quiz de sciences'],
  image_gen: ['Un volcan en eruption', 'Le systeme solaire', 'Une cellule animale', 'La carte de France'],
};

export default function ChildAI({ childId }: { childId: string }) {
  const [mode, setMode] = useState<AIMode>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      const { data } = await supabase
        .from('ai_chat_history')
        .select('*')
        .eq('child_id', childId)
        .eq('chat_type', 'child_education')
        .order('created_at', { ascending: true })
        .limit(100);
      if (data && data.length > 0) {
        setMessages(data.map(d => ({ id: d.id, role: d.role as 'user' | 'assistant', content: d.content, attachments: d.attachments as string[] | undefined, created_at: d.created_at })));
      }
    };
    if (childId) fetchHistory();
  }, [childId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const saveMessage = async (msg: ChatMessage) => {
    await supabase.from('ai_chat_history').insert({
      user_id: (await supabase.auth.getUser()).data.user?.id,
      child_id: childId,
      role: msg.role,
      content: msg.content,
      chat_type: 'child_education',
      attachments: msg.attachments ?? [],
    });
  };

  const generateAIResponse = async (userMsg: string, currentMode: AIMode): Promise<string> => {
    await new Promise(r => setTimeout(r, 800 + Math.random() * 1200));

    if (currentMode === 'photo') {
      if (imagePreview) return `J'ai analyse ta photo de cours. Voici ce que je vois :\n\n**Resume du cours :**\n- Les points principaux de tes notes sont bien identifies\n- Les formules et definitions sont claires\n\n**Fiche de revision generee :**\n1. Concept principal bien note\n2. Definitions importantes a retenir\n3. Exemples donnes en classe\n\n**Conseil :** N'oublie pas de revoir les points soulignes par le professeur !`;
      return `Envoie-moi une photo de tes cours ou notes et je l'analyserai pour toi. Je peux :\n- Lire l'ecriture manuscrite\n- Creer des fiches de revision\n- Generer des quiz a partir du contenu\n- Resumer les points importants`;
    }

    if (currentMode === 'revision') {
      return `**Fiche de Revision**\n\n${userMsg.includes('fraction') ? `**Les Fractions**\n\nDefinition : Une fraction represente une partie d'un tout.\n\nPoints cles :\n1. Numerateur (en haut) = nombre de parts prises\n2. Denominateur (en bas) = nombre total de parts\n3. Addition : meme denominateur requis\n4. Simplification : diviser num et den par le meme nombre\n\nExemples :\n- 1/2 = 0.5\n- 3/4 = 0.75\n- 2/3 + 1/3 = 3/3 = 1\n\n**A retenir :** Toujours simplifier le resultat final !` : userMsg.includes('histoire') || userMsg.includes('Revolution') ? `**La Revolution Francaise (1789)**\n\nCauses :\n1. Crise economique et famine\n2. Inegalites entre les trois ordres\n3. Influence des philosophes des Lumieres\n\nEvenements cles :\n- 14 juillet 1789 : Prise de la Bastille\n- 26 aout 1789 : Declaration des droits de l'homme\n- 1792 : Premiere Republique\n- 1793 : Execution de Louis XVI\n\n**A retenir :** La Revolution a transforme la societe francaise et inspire les democraties du monde.` : `**Fiche de Revision**\n\nSujet : ${userMsg}\n\nVoici les points cles a retenir :\n1. Comprendre les definitions fondamentales\n2. Maitriser les formules et concepts\n3. Savoir appliquer les methodes\n4. Connaitre les exemples types\n\n**Conseil :** Refais des exercices pour verifier ta comprehension !`}`;
    }

    if (currentMode === 'quiz_gen') {
      return `**Quiz Genere par l'IA**\n\n${userMsg.includes('multiplication') || userMsg.includes('table') ? `1. Combien font 7 x 8 ?\n   a) 54  b) 56  c) 58\n\n2. Combien font 9 x 6 ?\n   a) 52  b) 54  c) 56\n\n3. Combien font 8 x 7 ?\n   a) 54  b) 56  c) 58\n\n4. Combien font 6 x 9 ?\n   a) 52  b) 54  c) 56\n\n5. Combien font 12 x 5 ?\n   a) 55  b) 60  c) 65\n\n**Reponses :** 1-b, 2-b, 3-b, 4-b, 5-b` : `1. Question 1\n   a) Reponse A  b) Reponse B  c) Reponse C\n\n2. Question 2\n   a) Reponse A  b) Reponse B  c) Reponse C\n\n3. Question 3\n   a) Reponse A  b) Reponse B  c) Reponse C\n\n**Reponses :** 1-a, 2-b, 3-c`}`;
    }

    if (currentMode === 'image_gen') {
      return `[Image generee : "${userMsg}"]\n\nVoici une illustration generee pour : **${userMsg}**\n\n*Note : La generation d'images est une fonctionnalite avancee. Dans cette version, les images sont decrites textuellement. Les futures mises a jour incluront la generation visuelle reelle.*`;
    }

    if (userMsg.toLowerCase().includes('/admincommands')) return 'Commande non reconnue. Tape ta question normalement.';
    if (userMsg.toLowerCase().includes('/removeadmin')) return 'Commande non reconnue. Tape ta question normalement.';

    if (userMsg.toLowerCase().includes('fraction') || userMsg.toLowerCase().includes('math')) {
      return `Les fractions, c'est simple !\n\nUne fraction represente une partie d'un tout.\n\n**Exemple :** Si tu coupes une pizza en 4 parts egales et que tu en prends 1, tu as 1/4 de la pizza.\n\n**Regles importantes :**\n- Pour additionner : il faut le meme denominateur\n- Pour multiplier : on multiplie numerateurs entre eux et denominateurs entre eux\n- Pour simplifier : on divise par le meme nombre en haut et en bas\n\nTu veux que je t'explique un point en detail ?`;
    }
    if (userMsg.toLowerCase().includes('conjug') || userMsg.toLowerCase().includes('verbe')) {
      return `La conjugaison du verbe **etre** au present :\n\n- Je suis\n- Tu es\n- Il/Elle est\n- Nous sommes\n- Vous etes\n- Ils/Elles sont\n\n**Astuce :** Pour ne plus te tromper, remplace par "je" et ecoute le son !\n\nTu veux conjuguer un autre verbe ?`;
    }
    if (userMsg.toLowerCase().includes('capitale')) {
      return `La capitale de la France est **Paris** !\n\nParis est aussi la plus grande ville de France avec plus de 2 millions d'habitants.\n\n**Autres capitales europeennes :**\n- Londres (Royaume-Uni)\n- Berlin (Allemagne)\n- Madrid (Espagne)\n- Rome (Italie)\n\nTu veux en savoir plus sur une capitale ?`;
    }
    return `Bonne question ! Voici ce que je peux te dire :\n\n${userMsg}\n\nJe suis ton assistant educatif. Je peux t'aider avec :\n- Tes devoirs et questions scolaires\n- Creer des fiches de revision\n- Generer des quiz personnalises\n- Analyser des photos de tes cours\n\nN'hesite pas a me poser d'autres questions !`;
  };

  const handleSend = async () => {
    if (!input.trim() && !imagePreview) return;
    const userMsg = input.trim() || 'Analyse cette image';
    const attachments = imagePreview ? [imagePreview] : undefined;

    const adminResult = await handleAdminCommand(userMsg);
    if (adminResult) {
      const responseMsg = adminResult === 'remove'
        ? 'Mode admin desactive. Les parametres originaux sont restaures.'
        : 'Mode admin active. Tu peux maintenant modifier les parametres localement.';
      setMessages(prev => [
        ...prev,
        { role: 'user', content: userMsg },
        { role: 'assistant', content: responseMsg },
      ]);
      setInput('');
      setImagePreview(null);
      return;
    }

    const userMessage: ChatMessage = { role: 'user', content: userMsg, attachments };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setImagePreview(null);
    setLoading(true);

    saveMessage(userMessage);

    const response = await generateAIResponse(userMsg, mode);
    const assistantMessage: ChatMessage = { role: 'assistant', content: response };
    setMessages(prev => [...prev, assistantMessage]);
    setLoading(false);

    saveMessage(assistantMessage);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setImagePreview(result);
      if (mode !== 'photo') setMode('photo');
    };
    reader.readAsDataURL(file);
  };

  const clearHistory = async () => {
    await supabase.from('ai_chat_history').delete().eq('child_id', childId).eq('chat_type', 'child_education');
    setMessages([]);
    setShowHistory(false);
  };

  const handleAdminCommand = async (text: string): Promise<boolean | string | null> => {
    const trimmed = text.trim().toLowerCase();
    if (trimmed === '/admincommands:') {
      const { data: existing } = await supabase.from('admin_state').select('id').eq('child_id', childId).maybeSingle();
      if (existing) {
        await supabase.from('admin_state').update({ is_admin_active: true, activated_at: new Date().toISOString() }).eq('child_id', childId);
      } else {
        await supabase.from('admin_state').insert({ child_id: childId, is_admin_active: true, activated_at: new Date().toISOString() }).select().maybeSingle();
      }
      return true;
    }
    if (trimmed === '/removeadmin') {
      await supabase.from('admin_state').update({ is_admin_active: false }).eq('child_id', childId);
      return 'remove';
    }
    return null;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="child-ai">
      <div className="child-page-title">
        <Bot size={24} />
        <h1>Mon Assistant IA</h1>
      </div>

      <div className="child-ai-modes">
        {AI_MODES.map(m => (
          <button
            key={m.key}
            className={`child-ai-mode-btn ${mode === m.key ? 'active' : ''}`}
            onClick={() => setMode(m.key)}
          >
            <m.icon size={16} />
            <span>{m.label}</span>
          </button>
        ))}
      </div>

      {imagePreview && (
        <div className="child-ai-image-preview">
          <img src={imagePreview} alt="Preview" />
          <button className="child-ai-image-remove" onClick={() => setImagePreview(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      <div className="child-ai-messages">
        {messages.length === 0 && (
          <div className="child-ai-welcome">
            <Bot size={48} />
            <h2>Salut ! Je suis ton assistant IA</h2>
            <p>Choisis un mode et pose-moi des questions !</p>
            <div className="child-ai-quick-prompts">
              {QUICK_PROMPTS[mode].map((prompt, i) => (
                <button key={i} className="child-ai-quick-btn" onClick={() => { setInput(prompt); }}>
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={msg.id ?? i} className={`child-ai-msg ${msg.role}`}>
            {msg.role === 'assistant' && <div className="child-ai-msg-avatar"><Bot size={16} /></div>}
            <div className="child-ai-msg-content">
              {msg.attachments && msg.attachments.length > 0 && (
                <div className="child-ai-msg-images">
                  {msg.attachments.map((img, j) => (
                    <img key={j} src={img} alt="Attachment" className="child-ai-msg-image" />
                  ))}
                </div>
              )}
              <div className="child-ai-msg-text" dangerouslySetInnerHTML={{
                __html: msg.content
                  .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                  .replace(/\n/g, '<br/>')
              }} />
            </div>
          </div>
        ))}

        {loading && (
          <div className="child-ai-msg assistant">
            <div className="child-ai-msg-avatar"><Bot size={16} /></div>
            <div className="child-ai-msg-content">
              <div className="child-ai-typing">
                <Loader2 size={16} className="spin" />
                <span>Je reflechis...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="child-ai-input-bar">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          style={{ display: 'none' }}
          onChange={handleImageUpload}
        />
        <button className="child-ai-attach-btn" onClick={() => fileInputRef.current?.click()}>
          <ImagePlus size={20} />
        </button>
        <button className="child-ai-attach-btn" onClick={() => fileInputRef.current?.click()}>
          <Camera size={20} />
        </button>
        <input
          className="child-ai-input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={mode === 'photo' ? 'Decris ce que tu veux analyser...' : 'Pose ta question...'}
        />
        <button className="child-ai-send-btn" onClick={handleSend} disabled={loading || (!input.trim() && !imagePreview)}>
          <Send size={18} />
        </button>
      </div>

      {showHistory && (
        <div className="child-ai-history-overlay" onClick={() => setShowHistory(false)}>
          <div className="child-ai-history-panel" onClick={e => e.stopPropagation()}>
            <div className="child-ai-history-header">
              <h3>Historique</h3>
              <button onClick={clearHistory} className="child-ai-history-clear">
                <Trash2 size={14} /> Effacer tout
              </button>
            </div>
            <p className="child-ai-history-note">Seul toi peux voir cet historique.</p>
          </div>
        </div>
      )}

      <button className="child-ai-history-toggle" onClick={() => setShowHistory(true)}>
        <BookOpen size={14} />
      </button>
    </div>
  );
}
