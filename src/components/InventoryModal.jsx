import React, { useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { Backpack, Sword, Shield, Heart, Sparkles, ShoppingBag } from 'lucide-react';

export default function InventoryModal({ onClose, onOpenShop }) {
  const { 
    inventory, equipWeapon, usePotion, 
    activeDress, activeHair, activeAccessory, activeWings, activeGlasses
  } = useGameState();

  const [activeTab, setActiveTab] = useState('all');

  const filteredItems = inventory.filter(item => {
    if (activeTab === 'weapon') return item.item_type === 'weapon';
    if (activeTab === 'potion') return item.item_type === 'potion';
    return true;
  });

  const equippedWeapon = inventory.find(item => item.item_type === 'weapon' && item.is_equipped);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm pointer-events-auto">
      <div className="w-full max-w-2xl glass-panel rounded-3xl p-6 relative border border-amber-500/20 shadow-glow-indigo overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header decoration */}
        <div className="flex items-center gap-2.5 border-b border-slate-800/80 pb-4 mb-4">
          <Backpack className="w-6 h-6 text-amber-400 animate-float" />
          <h2 className="text-xl font-bold tracking-wider text-amber-300 uppercase font-serif glow-gold-text">
            Academy Schoolbag
          </h2>
          <button 
            onClick={onClose}
            className="ml-auto text-slate-400 hover:text-slate-200 cursor-pointer p-1 text-sm bg-slate-900 border border-slate-800 rounded-lg px-2"
          >
            Close ✕
          </button>
        </div>

        {/* Core panel grid: Left is character gear, Right is bag space */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 overflow-y-auto pr-1">
          
          {/* Left Column: Equipped Gear Display (5 cols) */}
          <div className="md:col-span-5 bg-slate-950/60 rounded-2xl border border-slate-850 p-4 flex flex-col items-center">
            <h3 className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-4">Equipped Gear</h3>
            
            {/* Chibi Character Representation */}
            <div className="w-24 h-24 rounded-full bg-gradient-to-b from-purple-950 to-slate-900 border border-amber-500/20 flex items-center justify-center mb-5 relative shadow-glow-indigo">
              <span className="text-4xl animate-bounce">👧</span>
              {/* Glasses mini sticker */}
              <div className="absolute top-1 right-1 bg-slate-900 text-amber-400 border border-amber-400/40 text-[9px] p-0.5 rounded-full">
                👓
              </div>
              <div className="absolute -bottom-1 bg-amber-400 text-slate-950 text-[9px] px-2 py-0.5 rounded-full font-black uppercase">
                Active Scholar
              </div>
            </div>

            {/* Gear grid slots */}
            <div className="w-full space-y-2">
              {/* Weapon slot */}
              <div className="flex items-center gap-3 p-2 bg-slate-900/60 rounded-xl border border-slate-805">
                <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 text-sm">
                  📏
                </div>
                <div className="overflow-hidden">
                  <span className="text-[9px] text-slate-500 block uppercase font-bold">Classroom Tool</span>
                  <span className="text-xs font-bold text-slate-300 truncate block">
                    {equippedWeapon ? equippedWeapon.item_name : 'No Weapon equipped'}
                  </span>
                </div>
              </div>

              {/* Outfit Dress slot */}
              <div className="flex items-center gap-3 p-2 bg-slate-900/60 rounded-xl border border-slate-805">
                <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 text-base">
                  👚
                </div>
                <div className="overflow-hidden">
                  <span className="text-[9px] text-slate-500 block uppercase font-bold">Academy Uniform</span>
                  <span className="text-xs font-bold text-slate-300 capitalize block truncate">
                    {activeDress.replace('uniform_', '').replace('_', ' ')}
                  </span>
                </div>
              </div>

              {/* Glasses slot */}
              <div className="flex items-center gap-3 p-2 bg-slate-900/60 rounded-xl border border-slate-805">
                <div className="w-9 h-9 rounded-lg bg-yellow-500/10 border border-yellow-500/30 flex items-center justify-center text-yellow-400 text-base">
                  👓
                </div>
                <div className="overflow-hidden">
                  <span className="text-[9px] text-slate-500 block uppercase font-bold">Eyeglasses Frame</span>
                  <span className="text-xs font-bold text-slate-300 capitalize block truncate">
                    {activeGlasses.replace('_', ' ')}
                  </span>
                </div>
              </div>

              {/* Wings / Backpack slot */}
              <div className="flex items-center gap-3 p-2 bg-slate-900/60 rounded-xl border border-slate-805">
                <div className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 text-base">
                  🎒
                </div>
                <div className="overflow-hidden">
                  <span className="text-[9px] text-slate-500 block uppercase font-bold">School Backpack</span>
                  <span className="text-xs font-bold text-slate-300 capitalize block truncate">
                    {activeWings.replace('backpack_', '').replace('_', ' ')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Bag space & Filters */}
          <div className="md:col-span-7 flex flex-col">
            
            {/* Bag tab filters */}
            <div className="flex gap-2 border-b border-slate-800/50 pb-2 mb-4 text-[10px] font-black uppercase tracking-widest">
              <button 
                onClick={() => setActiveTab('all')}
                className={`px-3 py-1.5 rounded-lg border cursor-pointer transition-all ${activeTab === 'all' ? 'bg-amber-500/10 border-amber-500/40 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-300'}`}
              >
                🎒 All Items
              </button>
              <button 
                onClick={() => setActiveTab('weapon')}
                className={`px-3 py-1.5 rounded-lg border cursor-pointer transition-all ${activeTab === 'weapon' ? 'bg-amber-500/10 border-amber-500/40 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-300'}`}
              >
                📏 Weapons
              </button>
              <button 
                onClick={() => setActiveTab('potion')}
                className={`px-3 py-1.5 rounded-lg border cursor-pointer transition-all ${activeTab === 'potion' ? 'bg-amber-500/10 border-amber-500/40 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-300'}`}
              >
                🥤 Snacks
              </button>
            </div>

            {/* Grid display */}
            <div className="grid grid-cols-4 gap-3 bg-slate-950/40 border border-slate-850/80 rounded-2xl p-3 min-h-[220px] overflow-y-auto max-h-[300px]">
              {filteredItems.map((item, idx) => (
                <div 
                  key={idx}
                  onClick={() => {
                    if (item.item_type === 'weapon') equipWeapon(item.item_id);
                    if (item.item_id === 'potion_heal') usePotion();
                  }}
                  className={`relative aspect-square rounded-xl bg-slate-900/90 border cursor-pointer hover:scale-[1.03] active:scale-[0.97] transition-all flex flex-col items-center justify-center p-2 group ${item.is_equipped ? 'border-amber-400 shadow-glow-gold' : 'border-slate-800 hover:border-slate-700'}`}
                >
                  {/* Item Icon Graphic */}
                  <span className="text-2xl mb-1 select-none">
                    {item.item_id === 'wooden_ruler' && '📏'}
                    {item.item_id === 'sword_steel' && '⚔️'}
                    {item.item_id === 'wand_magic' && '✨'}
                    {item.item_id === 'potion_heal' && '🍓'}
                  </span>

                  {/* Quantity Indicator */}
                  {item.quantity > 1 && (
                    <span className="absolute bottom-1 right-1 bg-slate-950/80 text-[8px] font-black text-amber-300 px-1 rounded border border-slate-800">
                      x{item.quantity}
                    </span>
                  )}

                  {/* Equipped Ribbon */}
                  {item.is_equipped && (
                    <span className="absolute -top-1.5 -left-1.5 bg-amber-400 text-slate-950 text-[7px] font-black px-1.5 py-0.5 rounded shadow-md border border-slate-950 uppercase">
                      EQ
                    </span>
                  )}

                  {/* Tooltip Overlay */}
                  <div className="absolute bottom-[105%] left-1/2 transform -translate-x-1/2 bg-slate-950 border border-slate-800 text-[9px] text-slate-300 p-2 rounded-lg pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-55 shadow-2xl">
                    <p className="font-bold text-slate-200">{item.item_name}</p>
                    <p className="text-slate-500 font-semibold uppercase text-[7px]">{item.item_type}</p>
                    <p className="text-amber-400 mt-1 font-bold">
                      {item.item_type === 'weapon' ? 'Equip to raise attack STR' : 'Drink to restore +50 HP'}
                    </p>
                  </div>
                </div>
              ))}

              {/* Fill remaining space with placeholder slots for RPG feel */}
              {Array.from({ length: Math.max(12 - filteredItems.length, 0) }).map((_, idx) => (
                <div 
                  key={`placeholder-${idx}`}
                  className="aspect-square rounded-xl bg-slate-900/30 border border-slate-950 flex items-center justify-center pointer-events-none"
                >
                  <span className="text-[10px] text-slate-800 font-black">empty</span>
                </div>
              ))}
            </div>

            {/* Shop Navigation button */}
            <div className="mt-4 flex gap-3">
              <div className="flex-1 text-[9px] text-slate-500 flex flex-col justify-center leading-relaxed font-bold">
                <span>💡 Click an item to equip classroom wands/rulers or drink Strawberry Milk to recover HP.</span>
              </div>
              <button 
                onClick={() => {
                  onClose();
                  onOpenShop();
                }}
                className="px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 hover:border-amber-400 text-amber-400 hover:text-amber-300 shadow-glass text-xs font-bold flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Visit School Shop</span>
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
