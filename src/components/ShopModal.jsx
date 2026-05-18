import React, { useState } from 'react';
import { useGameState } from '../context/GameStateContext';
import { ShoppingBag, Coins, Flame, Heart, Sword, Check } from 'lucide-react';

export default function ShopModal({ onClose }) {
  const { coins, unlockedSkins, inventory, buyItemOrSkin } = useGameState();
  const [activeTab, setActiveTab] = useState('consumable');

  const MERCHANDISE = {
    consumable: [
      { id: 'potion_heal', name: 'Strawberry Milk 🍓', type: 'potion', price: 15, desc: 'Fresh cold strawberry milk that restores +50 HP.', icon: '🍓' }
    ],
    weapon: [
      { id: 'sword_steel', name: 'Steel Ruler Saber', type: 'weapon', price: 50, desc: 'A heavy metal ruler blade that increases base STR attack damage.', icon: '📏' },
      { id: 'wand_magic', name: 'Cosmic Star Wand', type: 'weapon', price: 150, desc: 'Enchanted star academic wand emitting beautiful glowing magic sparks.', icon: '✨' }
    ],
    skin: [
      { id: 'uniform_sport', name: 'Tracksuit Athletic', type: 'dress', price: 80, desc: 'Vibrant hot-pink school tracksuit zip-up and shorts.', icon: '👚' },
      { id: 'uniform_party', name: 'Prom Gala Dress', type: 'dress', price: 120, desc: 'An elegant pink dress for formal evening school dance galas.', icon: '👗' },
      { id: 'uniform_magic', name: 'Spellweaver Robes', type: 'dress', price: 145, desc: 'Deep violet magic academic velvet tunic with gold laces.', icon: '🔮' },
      { id: 'hair_bob', name: 'Cute Bob Cut', type: 'hair', price: 40, desc: 'Short tidy raven black hair styled with yellow clips.', icon: '💇' },
      { id: 'hair_twintails', name: 'Twin Ribbons', type: 'hair', price: 50, desc: 'Dual ginger pigtails tied with high-energy ribbons.', icon: '💇' },
      { id: 'hair_long', name: 'Flowing Locks', type: 'hair', price: 60, desc: 'Long braids of brilliant rose-pink hair extending down.', icon: '💇' },
      { id: 'backpack_cat', name: 'Kitten Daypack', type: 'wings', price: 70, desc: 'Fluffy pink canvas backpack with cute cat ears decoration.', icon: '🎒' },
      { id: 'wings_fairy', name: 'Fairy Wings', type: 'wings', price: 110, desc: 'Ethereal glowing cyan crystal butterfly wings.', icon: '🦋' },
      { id: 'glasses_gold', name: 'Golden Wireframes', type: 'glasses', price: 35, desc: 'Elegant thin gold wire rectangular reading glasses.', icon: '👓' },
      { id: 'glasses_heart', name: 'Heart Sunglasses', type: 'glasses', price: 55, desc: 'Cool retro pink heart-shaped sun shades.', icon: '👓' }
    ]
  };

  const handleBuy = (item) => {
    buyItemOrSkin(item.id, item.name, item.type, item.price);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm pointer-events-auto">
      <div className="w-full max-w-2xl glass-panel rounded-3xl p-6 relative border border-amber-500/20 shadow-glow-gold overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header section */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-4 select-none">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-6 h-6 text-amber-400 animate-float" />
            <h2 className="text-xl font-bold tracking-wider text-amber-300 uppercase font-serif glow-gold-text">
              Academy Co-Op
            </h2>
          </div>
          {/* Midas Coins HUD */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-amber-400/30 rounded-xl text-amber-400 font-black tracking-wide text-xs">
            <Coins className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>{coins} Coins</span>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 cursor-pointer p-1 text-sm bg-slate-900 border border-slate-800 rounded-lg px-2"
          >
            Close ✕
          </button>
        </div>

        {/* Core panel tabs */}
        <div className="flex gap-2 border-b border-slate-800/50 pb-2 mb-4 text-[10px] font-black uppercase tracking-widest">
          <button
            onClick={() => setActiveTab('consumable')}
            className={`px-4 py-2 rounded-lg border cursor-pointer transition-all ${activeTab === 'consumable' ? 'bg-amber-500/10 border-amber-500/40 text-amber-300 shadow-glow-gold' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-300'}`}
          >
            🥤 Cafeteria Treats
          </button>
          <button
            onClick={() => setActiveTab('weapon')}
            className={`px-4 py-2 rounded-lg border cursor-pointer transition-all ${activeTab === 'weapon' ? 'bg-amber-500/10 border-amber-500/40 text-amber-300 shadow-glow-gold' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-300'}`}
          >
            📏 School Supplies
          </button>
          <button
            onClick={() => setActiveTab('skin')}
            className={`px-4 py-2 rounded-lg border cursor-pointer transition-all ${activeTab === 'skin' ? 'bg-amber-500/10 border-amber-500/40 text-amber-300 shadow-glow-gold' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-300'}`}
          >
            👚 Dressing Locker
          </button>
        </div>

        {/* Shop Grid items */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950/40 border border-slate-850/80 rounded-2xl p-4 min-h-[220px] max-h-[350px] overflow-y-auto">
          {MERCHANDISE[activeTab].map((item) => {
            const isCosmetic = activeTab === 'skin';
            const isUnlocked = isCosmetic && unlockedSkins.has(item.id);
            const hasWeapon = !isCosmetic && item.type === 'weapon' && inventory.some(i => i.item_id === item.id);

            const isSoldOut = isUnlocked || hasWeapon;

            return (
              <div 
                key={item.id}
                className="p-3 bg-slate-900/60 rounded-2xl border border-slate-800/80 flex flex-col justify-between"
              >
                <div className="flex gap-3">
                  {/* Shop item Swatch */}
                  <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-850 flex items-center justify-center text-2xl shadow-inner select-none">
                    {item.icon}
                  </div>

                  {/* Meta descriptions */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs font-black text-slate-200 tracking-wide truncate">{item.name}</h3>
                    <span className="text-[7px] text-slate-500 font-bold uppercase tracking-widest block">{item.type}</span>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>

                {/* Purchase Bar */}
                <div className="mt-4 pt-2.5 border-t border-slate-800/50 flex justify-between items-center">
                  <div className="flex items-center gap-1 text-amber-300 font-black text-xs select-none">
                    <Coins className="w-3.5 h-3.5 text-amber-400" />
                    <span>{item.price} G</span>
                  </div>

                  {isSoldOut ? (
                    <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 select-none">
                      <Check className="w-3.5 h-3.5" />
                      <span>Unlocked</span>
                    </span>
                  ) : (
                    <button
                      onClick={() => handleBuy(item)}
                      disabled={coins < item.price}
                      className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-slate-900 border border-amber-300/30 text-slate-950 disabled:text-slate-600 disabled:border-slate-800 font-black uppercase tracking-widest text-[9px] transition-all hover:scale-105 active:scale-95 disabled:scale-100 shadow-glow-gold cursor-pointer"
                    >
                      Purchase
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>

        {/* Small Merchant Lore */}
        <div className="mt-4 text-center text-[9px] text-slate-600 tracking-widest font-bold">
          <span>🎒 Principal Merlin's Canteen Co-Op: "Acquire supreme magical school supplies!"</span>
        </div>

      </div>
    </div>
  );
}
