import React, { useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { ClipboardList, Trophy, CheckCircle, Lock, BookOpen } from 'lucide-react';

export default function QuestLogModal({ onClose }) {
  const { quests } = useGameState();
  const [activeTab, setActiveTab] = useState('principal');

  // Filter quests into hierarchy
  const filteredQuests = quests.filter(q => {
    if (activeTab === 'principal') {
      return q.id === 'talk_wizard' || q.id === 'defeat_dragon';
    }
    if (activeTab === 'club') {
      return q.id === 'magic_stones';
    }
    if (activeTab === 'homework') {
      return q.id === 'rescue_prince';
    }
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm pointer-events-auto">
      <div className="w-full max-w-xl parchment-panel rounded-3xl p-6 relative shadow-2xl flex flex-col max-h-[80vh] overflow-hidden animate-float">
        
        {/* Decorative corner ribbons */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-amber-800/40 rounded-tl-xl pointer-events-none"></div>
        <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-amber-800/40 rounded-tr-xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-amber-800/40 rounded-bl-xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-amber-800/40 rounded-br-xl pointer-events-none"></div>

        {/* Scroll Header */}
        <div className="flex items-center gap-2.5 border-b border-amber-800/20 pb-4 mb-4 select-none">
          <BookOpen className="w-6 h-6 text-amber-800" />
          <h2 className="text-xl font-black tracking-widest text-amber-900 uppercase font-serif">
            Academy Journal
          </h2>
          <button 
            onClick={onClose}
            className="ml-auto text-amber-950 hover:text-amber-800 cursor-pointer p-1 text-xs border-2 border-amber-800/60 rounded-lg px-2 bg-amber-100/50 font-bold"
          >
            Close ✕
          </button>
        </div>

        {/* Quest Hierarchical Tabs */}
        <div className="flex gap-1.5 border-b border-amber-900/10 pb-2 mb-4 text-[9px] md:text-[10px] font-black uppercase tracking-wider justify-between">
          <button
            onClick={() => setActiveTab('principal')}
            className={`px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all ${activeTab === 'principal' ? 'bg-amber-850/15 border-amber-800 text-amber-950 font-black shadow' : 'bg-transparent border-transparent text-amber-900/60 hover:text-amber-900'}`}
          >
            🏆 Principal Trials
          </button>
          <button
            onClick={() => setActiveTab('club')}
            className={`px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all ${activeTab === 'club' ? 'bg-amber-850/15 border-amber-800 text-amber-950 font-black shadow' : 'bg-transparent border-transparent text-amber-900/60 hover:text-amber-900'}`}
          >
            🌟 Club Activities
          </button>
          <button
            onClick={() => setActiveTab('homework')}
            className={`px-2.5 py-1.5 rounded-lg border cursor-pointer transition-all ${activeTab === 'homework' ? 'bg-amber-850/15 border-amber-800 text-amber-950 font-black shadow' : 'bg-transparent border-transparent text-amber-900/60 hover:text-amber-900'}`}
          >
            📅 Daily Homework
          </button>
        </div>

        {/* Quest List (Parchment Styled) */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 scroll-smooth">
          {filteredQuests.length > 0 ? (
            filteredQuests.map((q) => {
              const isActive = q.status === 'active';
              const isCompleted = q.status === 'completed';
              const isLocked = q.status === 'locked';

              return (
                <div 
                  key={q.id}
                  className={`p-4 rounded-xl border flex gap-4 transition-all ${isCompleted ? 'bg-emerald-100/30 border-emerald-700/30' : isActive ? 'bg-amber-100/40 border-amber-800/40 shadow-md' : 'bg-slate-900/5 border-amber-900/10 opacity-60'}`}
                >
                  {/* Status Indicator graphic */}
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm ${isCompleted ? 'bg-emerald-700 border-emerald-950 text-white shadow' : isActive ? 'bg-amber-700 border-amber-950 text-white shadow animate-pulse' : 'bg-amber-900/10 border-amber-950/30 text-amber-950/40'}`}>
                      {isCompleted && <CheckCircle className="w-4 h-4 stroke-[3]" />}
                      {isActive && <Trophy className="w-4 h-4" />}
                      {isLocked && <Lock className="w-3.5 h-3.5" />}
                    </div>
                  </div>

                  {/* Quest description & details */}
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-black text-amber-950 uppercase tracking-wide font-serif">
                        {q.name}
                      </h3>
                      <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${isCompleted ? 'bg-emerald-700/10 border-emerald-800/30 text-emerald-800' : isActive ? 'bg-amber-700/10 border-amber-800/30 text-amber-800' : 'bg-amber-900/10 border-amber-900/20 text-amber-900/40'}`}>
                        {q.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-amber-900/80 leading-normal mt-1 font-sans">
                      {q.desc}
                    </p>

                    {/* Objective counter */}
                    {isActive && (
                      <div className="mt-2.5 bg-amber-950/10 p-2 rounded-lg border border-amber-800/25 flex justify-between items-center text-[10px] font-bold text-amber-900">
                        <span>Objective progress:</span>
                        <span className="text-amber-950 font-black">{q.progress} / {q.target}</span>
                      </div>
                    )}

                    {/* Quest rewards showcase */}
                    <div className="mt-3 flex items-center gap-3 pt-2 border-t border-amber-800/10 text-[9px] uppercase font-black text-amber-900/70 tracking-widest">
                      <span>Rewards:</span>
                      <span className="flex items-center gap-1 text-violet-850">
                        ✨ {q.rewardXp} XP
                      </span>
                      <span className="flex items-center gap-1 text-amber-850">
                        💰 {q.rewardCoins} Coins
                      </span>
                    </div>

                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-10 bg-amber-100/10 border border-amber-800/10 rounded-xl">
              <span className="text-amber-900/40 text-xs font-black uppercase tracking-widest">No Active Trials in this Category</span>
            </div>
          )}
        </div>

        {/* Small lore flavor text */}
        <div className="mt-4 text-center text-[8px] text-amber-900/40 uppercase tracking-widest font-bold">
          <span>📜 Finish homework and club duties to prove your magic prowess!</span>
        </div>

      </div>
    </div>
  );
}
