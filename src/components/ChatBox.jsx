import React, { useState, useEffect, useRef } from 'react';
import { useGameState } from '../context/GameStateContext';
import { supabase } from '../utils/supabaseClient';
import { MessageSquare, Send, Sparkles, UserCheck, Heart } from 'lucide-react';
import { audio } from '../utils/audio';

export default function ChatBox({ onClose }) {
  const { user, username, notify } = useGameState();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' or 'directory'
  const messagesEndRef = useRef(null);

  // Fictional Online Classmates list for the Magic Academy
  const CLASSMATES = [
    { name: 'Principal Merlin', role: 'Grand Magus & Headmaster', lvl: 99, status: 'Online', icon: '🧙‍♂️', motto: 'Punctuality is the key to mastering spell matrices.' },
    { name: 'Luna Spellseeker', role: 'Astronomy Scholar', lvl: 14, status: 'Online', icon: '🌙', motto: 'Have you seen the starry crystals near the lake?' },
    { name: 'Gavin Runewriter', role: 'Arcane Craftsman', lvl: 25, status: 'Online', icon: '✍️', motto: 'Rulers are mightier than swords, buy one in the Co-Op!' },
    { name: 'Hermione Smarty', role: 'Prefect & Librarian', lvl: 42, status: 'Online', icon: '📚', motto: 'Currently reading "1001 Ways to Transfigure Ghosts".' },
    { name: 'Chibi Student (Me)', role: 'Spell Apprentice', lvl: 1, status: 'Online', icon: '👧', motto: 'Learning high double jumps!' }
  ];

  // 1. Fetch initial history
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data, error } = await supabase
          .from('chat_messages')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(15);
        
        if (!error && data) {
          setMessages(data.reverse());
        }
      } catch (err) {
        console.error('Failed to load chat history', err);
      }
    };
    fetchHistory();
  }, []);

  // 2. Subscribe to Supabase Realtime
  useEffect(() => {
    const channel = supabase
      .channel('realtime_world_chat')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_messages' },
        (payload) => {
          setMessages(prev => {
            if (prev.some(m => m.id === payload.new.id)) return prev;
            return [...prev, payload.new];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // 3. Scroll to bottom
  const scrollToBottom = () => {
    if (activeTab === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };
  useEffect(() => {
    scrollToBottom();
  }, [messages, activeTab]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    if (!user) {
      // Offline Simulation
      const simulatedMsg = {
        id: Math.random().toString(),
        username: `${username} (Local)`,
        message: text,
        created_at: new Date().toISOString()
      };
      setMessages(prev => [...prev, simulatedMsg]);
      setText('');
      notify('Broadcasting locally! Sync cloud to join world servers!');
      return;
    }

    setSending(true);
    try {
      const { error } = await supabase
        .from('chat_messages')
        .insert([
          {
            profile_id: user.id,
            username: username,
            message: text.trim()
          }
        ]);
      
      if (error) throw error;
      setText('');
    } catch (err) {
      console.error('Failed to broadcast message', err);
      notify('Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const handleWave = (classmateName) => {
    audio.playSFX('heal');
    notify(`You waved hello to ${classmateName}! 👋`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm pointer-events-auto">
      <div className="w-full max-w-lg glass-panel rounded-3xl p-5 relative border border-sky-500/20 shadow-glow-sky overflow-hidden flex flex-col h-[70vh] max-h-[600px] animate-float">
        
        {/* Header */}
        <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3 mb-3 select-none">
          <MessageSquare className="w-5 h-5 text-sky-400" />
          <h2 className="text-base font-bold tracking-wider text-sky-300 uppercase font-serif glow-sky-text">
            Academy Socials
          </h2>
          <span className="bg-sky-500/10 border border-sky-500/30 text-[7px] text-sky-300 font-bold uppercase px-1.5 py-0.5 rounded flex items-center gap-0.5 animate-pulse">
            <Sparkles className="w-2.5 h-2.5" />
            <span>Multiplayer Hub</span>
          </span>
          <button 
            onClick={onClose}
            className="ml-auto text-slate-400 hover:text-slate-200 cursor-pointer p-1 text-xs bg-slate-900 border border-slate-800 rounded-lg px-2"
          >
            Close ✕
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex gap-2 border-b border-slate-850 pb-2 mb-3 text-[10px] font-black uppercase tracking-widest">
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-3 py-1.5 rounded-lg border cursor-pointer transition-all ${activeTab === 'chat' ? 'bg-sky-500/10 border-sky-500/40 text-sky-300 shadow-glow-sky' : 'bg-slate-900 border-slate-850 text-slate-400 hover:text-slate-300'}`}
          >
            💬 Class Chatroom
          </button>
          <button
            onClick={() => setActiveTab('directory')}
            className={`px-3 py-1.5 rounded-lg border cursor-pointer transition-all ${activeTab === 'directory' ? 'bg-sky-500/10 border-sky-500/40 text-sky-300 shadow-glow-sky' : 'bg-slate-900 border-slate-850 text-slate-400 hover:text-slate-300'}`}
          >
            👥 Class Directory
          </button>
        </div>

        {/* Dynamic content area */}
        {activeTab === 'chat' ? (
          <>
            {/* Scroll Container for Chat Messages */}
            <div className="flex-1 overflow-y-auto space-y-3 bg-slate-950/60 border border-slate-850/80 rounded-2xl p-4 mb-3 shadow-inner">
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-500 select-none">
                  Silence in the academy hallway... start the conversation!
                </div>
              ) : (
                messages.map((m) => {
                  const isMe = m.username === username;
                  return (
                    <div 
                      key={m.id}
                      className={`flex flex-col max-w-[85%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                    >
                      <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5 px-1">
                        {m.username}
                      </span>
                      <div className={`p-2.5 rounded-2xl text-xs border leading-relaxed break-all ${isMe ? 'bg-sky-650/10 border-sky-500/20 text-sky-200 rounded-tr-none' : 'bg-slate-900/60 border-slate-800 text-slate-300 rounded-tl-none'}`}>
                        {m.message}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Send panel */}
            <form onSubmit={handleSend} className="flex gap-2">
              <input
                type="text"
                maxLength={100}
                placeholder={user ? "Say something to the magic class..." : "Chatting as guest, sync account to join public lobby!"}
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500/80 transition-all shadow-inner"
              />
              <button
                type="submit"
                disabled={sending || !text.trim()}
                className="p-3 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:bg-slate-900 border border-sky-400/30 disabled:border-slate-800 text-slate-950 disabled:text-slate-600 shadow-glow-sky flex items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:scale-100 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : (
          /* Class Online Directory Panel */
          <div className="flex-1 overflow-y-auto space-y-3 bg-slate-950/60 border border-slate-850/80 rounded-2xl p-4 shadow-inner">
            <h3 className="text-[9px] uppercase font-bold tracking-widest text-slate-500 mb-2">Online Classmates ({CLASSMATES.length})</h3>
            
            <div className="space-y-2">
              {CLASSMATES.map((student, idx) => (
                <div 
                  key={idx}
                  className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-900/50 border border-slate-850 hover:border-sky-500/25 transition-all"
                >
                  {/* Avatar bubble */}
                  <div className="w-10 h-10 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center text-xl shadow-inner select-none">
                    {student.icon}
                  </div>

                  {/* Info details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-slate-200 truncate">{student.name}</span>
                      <span className="text-[7px] font-black uppercase bg-emerald-950 text-emerald-400 border border-emerald-900/35 px-1 py-0.5 rounded">
                        Lvl {student.lvl}
                      </span>
                    </div>
                    <span className="text-[8px] text-slate-500 block uppercase font-bold tracking-wider mt-0.5">{student.role}</span>
                    <p className="text-[9px] text-slate-400 truncate italic mt-1">"{student.motto}"</p>
                  </div>

                  {/* Wave Interaction button */}
                  {student.name !== 'Chibi Student (Me)' && (
                    <button
                      onClick={() => handleWave(student.name)}
                      className="px-2 py-1.5 rounded-lg bg-sky-950 border border-sky-850 hover:border-sky-500 text-sky-400 hover:text-sky-300 text-[8px] font-black uppercase tracking-widest transition-all cursor-pointer hover:scale-105 active:scale-95"
                    >
                      Wave 👋
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
