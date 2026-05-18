import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../utils/supabaseClient';
import { audio } from '../utils/audio';
import confetti from 'canvas-confetti';

const GameStateContext = createContext();

export const useGameState = () => useContext(GameStateContext);

// Initial school academy quests setup
const DEFAULT_QUESTS = [
  { id: 'talk_wizard', name: 'Academy Magic Trial', desc: 'Find Principal Merlin on the academy grounds to receive your magic trials.', status: 'active', progress: 0, target: 1, rewardXp: 50, rewardCoins: 30 },
  { id: 'rescue_prince', name: 'Clear Hallway Ghosts', desc: 'Vanquish 3 ghostly skeletons hovering near the forest pathways.', status: 'locked', progress: 0, target: 3, rewardXp: 150, rewardCoins: 100 },
  { id: 'magic_stones', name: 'Harvest Spell Crystals', desc: 'Gather 5 glowing purple magic crystal shards scattered near the campus lawn.', status: 'locked', progress: 0, target: 5, rewardXp: 100, rewardCoins: 80 },
  { id: 'defeat_dragon', name: 'Vanquish Dungeon Dragon', desc: 'Enter the north-west dungeon cavern and defeat the ancient Flame Dragon!', status: 'locked', progress: 0, target: 1, rewardXp: 300, rewardCoins: 200 }
];

export const GameStateProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ text: '', type: '' });

  // Role details
  const [isAdmin, setIsAdmin] = useState(false);
  const [godMode, setGodMode] = useState(false);

  // Character Identity & Levels
  const [username, setUsername] = useState('Chibi Student');
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const xpNeeded = level * 100;
  const [coins, setCoins] = useState(100);
  const [hp, setHp] = useState(100);
  const [mp, setMp] = useState(100);

  // RPG Stat Metrics (Base)
  const [strength, setStrength] = useState(10); // STR
  const [agility, setAgility] = useState(12);    // AGI
  const [intelligence, setIntelligence] = useState(15); // INT
  const [vitality, setVitality] = useState(10);  // VIT

  // Manual bonus stat points allocation
  const [bonusStrength, setBonusStrength] = useState(0);
  const [bonusAgility, setBonusAgility] = useState(0);
  const [bonusIntelligence, setBonusIntelligence] = useState(0);
  const [bonusVitality, setBonusVitality] = useState(0);
  const [statPoints, setStatPoints] = useState(0);

  // Active Elixirs Buffs state
  const [activeBuffs, setActiveBuffs] = useState([]);

  // Check active elixirs
  const hasGiantBuff = activeBuffs.some(b => b.id === 'elixir_giant');
  const hasSwiftBuff = activeBuffs.some(b => b.id === 'elixir_swift');
  const hasSageBuff = activeBuffs.some(b => b.id === 'elixir_sage');

  // Combined stats with active elixir buff adjustments (+15 STR, +20 AGI, +25 INT)
  const totalStrength = strength + bonusStrength + (hasGiantBuff ? 15 : 0);
  const totalAgility = agility + bonusAgility + (hasSwiftBuff ? 20 : 0);
  const totalIntelligence = intelligence + bonusIntelligence + (hasSageBuff ? 25 : 0);
  const totalVitality = vitality + bonusVitality;

  // Stats scale formulas
  const maxHp = 100 + totalVitality * 5;
  const maxMp = 100 + totalIntelligence * 5;

  // Wardrobe Cosmetics (Mapped to database columns to preserve sync)
  const [activeDress, setActiveDress] = useState('uniform_classic'); // Mapped to active_dress
  const [activeHair, setActiveHair] = useState('hair_ponytail');     // Mapped to active_hair
  const [activeWings, setActiveWings] = useState('backpack_school');  // Mapped to active_wings
  const [activeAccessory, setActiveAccessory] = useState('barrettes_cute'); // Mapped to active_accessory
  
  // Custom Eyeglasses frames
  const [activeGlasses, setActiveGlasses] = useState('round_black');

  // Inventory & Unlocks
  const [unlockedSkins, setUnlockedSkins] = useState(new Set(['uniform_classic', 'hair_ponytail', 'backpack_school', 'barrettes_cute', 'round_black']));
  const [inventory, setInventory] = useState([
    { item_id: 'wooden_ruler', item_name: 'Wooden Magic Ruler', item_type: 'weapon', quantity: 1, is_equipped: true },
    { item_id: 'potion_heal', item_name: 'Strawberry Milk 🍓', item_type: 'potion', quantity: 3, is_equipped: false },
    { item_id: 'spell_crystal', item_name: 'Spell Crystal 🔮', item_type: 'material', quantity: 8, is_equipped: false }
  ]);

  // Coordinates
  const [currentMap, setCurrentMap] = useState('forest');
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0.5, z: 0 });

  // Tasks Journal
  const [quests, setQuests] = useState(DEFAULT_QUESTS);

  // Cooldowns
  const [skillCooldowns, setSkillCooldowns] = useState({
    attack: false,
    fireball: false,
    heal: false,
    ice: false,
    shield: false,
  });

  // Action status helper
  const [skillTriggered, setSkillTriggered] = useState(false);
  const [activeSpell, setActiveSpell] = useState('');
  const [activeSpellDirection, setActiveSpellDirection] = useState({ x: 0, y: 0, z: -1 });

  // Trigger floating notifications
  const notify = (text, type = 'info') => {
    setToast({ text, type });
    setTimeout(() => setToast({ text: '', type: '' }), 3000);
  };

  // Monitor DB Session
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setUser(session.user);
        if (session.user.email === 'admin@academy.com') {
          setIsAdmin(true);
          setUsername('Principal Admin');
        }
        fetchGameData(session.user.id);
      } else {
        loadOfflineData();
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setUser(session.user);
        if (session.user.email === 'admin@academy.com') {
          setIsAdmin(true);
          setUsername('Principal Admin');
        }
        fetchGameData(session.user.id);
      } else {
        setUser(null);
        setIsAdmin(false);
        setGodMode(false);
        loadOfflineData();
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Offline Fallback loader
  const loadOfflineData = () => {
    const local = localStorage.getItem('chibi_academy_rpg_save_v2');
    if (local) {
      try {
        const d = JSON.parse(local);
        setUsername(d.username || 'Chibi Student');
        setLevel(d.level || 1);
        setXp(d.xp || 0);
        setCoins(d.coins || 100);
        setHp(d.hp || 100);
        setMp(d.mp || 100);
        
        setStrength(d.strength || 10);
        setAgility(d.agility || 12);
        setIntelligence(d.intelligence || 15);
        setVitality(d.vitality || 10);

        setBonusStrength(d.bonusStrength || 0);
        setBonusAgility(d.bonusAgility || 0);
        setBonusIntelligence(d.bonusIntelligence || 0);
        setBonusVitality(d.bonusVitality || 0);
        setStatPoints(d.statPoints || 0);

        setIsAdmin(d.isAdmin || false);
        setGodMode(d.godMode || false);

        setActiveDress(d.activeDress || 'uniform_classic');
        setActiveHair(d.activeHair || 'hair_ponytail');
        setActiveWings(d.activeWings || 'backpack_school');
        setActiveAccessory(d.activeAccessory || 'barrettes_cute');
        setActiveGlasses(d.activeGlasses || 'round_black');
        setUnlockedSkins(new Set(d.unlockedSkins || ['uniform_classic', 'hair_ponytail', 'backpack_school', 'barrettes_cute', 'round_black']));
        
        setInventory(d.inventory || [
          { item_id: 'wooden_ruler', item_name: 'Wooden Magic Ruler', item_type: 'weapon', quantity: 1, is_equipped: true },
          { item_id: 'potion_heal', item_name: 'Strawberry Milk 🍓', item_type: 'potion', quantity: 3, is_equipped: false }
        ]);
        setQuests(d.quests || DEFAULT_QUESTS);
        setCurrentMap(d.currentMap || 'forest');
        setPlayerPos(d.playerPos || { x: 0, y: 0.5, z: 0 });
      } catch (e) {
        console.error('Failed to parse offline save', e);
      }
    }
  };

  // Sync data from remote Supabase DB
  const fetchGameData = async (userId) => {
    try {
      const { data: profile, error: pErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (!pErr && profile) {
        setUsername(profile.username);
        setLevel(profile.level);
        setXp(profile.xp);
        setCoins(profile.coins);
        setHp(profile.hp);
        setMp(profile.mp);
        
        setStrength(10 + (profile.level - 1) * 2);
        setAgility(12 + (profile.level - 1) * 2);
        setIntelligence(15 + (profile.level - 1) * 3);
        setVitality(10 + (profile.level - 1) * 2);

        setActiveDress(profile.active_dress || 'uniform_classic');
        setActiveHair(profile.active_hair || 'hair_ponytail');
        setActiveWings(profile.active_wings || 'backpack_school');
        setActiveAccessory(profile.active_accessory || 'barrettes_cute');
        
        if (profile.active_accessory && profile.active_accessory.includes('glasses_')) {
          setActiveGlasses(profile.active_accessory);
        }
        
        setCurrentMap(profile.current_map || 'forest');
        setPlayerPos({ x: profile.pos_x, y: profile.pos_y, z: profile.pos_z });
      }

      // Fetch Inventory
      const { data: inv, error: iErr } = await supabase
        .from('inventory')
        .select('*')
        .eq('profile_id', userId);

      if (!iErr && inv && inv.length > 0) {
        setInventory(inv.map(item => ({
          item_id: item.item_id,
          item_name: item.item_name,
          item_type: item.item_type,
          quantity: item.quantity,
          is_equipped: item.is_equipped
        })));
      }

      // Fetch Skins Unlocked
      const { data: skins, error: sErr } = await supabase
        .from('unlocked_skins')
        .select('skin_id')
        .eq('profile_id', userId);

      if (!sErr && skins) {
        const skinSet = new Set(skins.map(s => s.skin_id));
        skinSet.add('uniform_classic');
        skinSet.add('hair_ponytail');
        skinSet.add('backpack_school');
        skinSet.add('barrettes_cute');
        skinSet.add('round_black');
        setUnlockedSkins(skinSet);
      }

      // Fetch Quests
      const { data: remoteQuests, error: qErr } = await supabase
        .from('quests')
        .select('*')
        .eq('profile_id', userId);

      if (!qErr && remoteQuests && remoteQuests.length > 0) {
        const mergedQuests = DEFAULT_QUESTS.map(q => {
          const rq = remoteQuests.find(item => item.quest_id === q.id);
          if (rq) {
            return {
              ...q,
              status: rq.status,
              progress: rq.progress
            };
          }
          return q;
        });
        setQuests(mergedQuests);
      }
    } catch (e) {
      console.error('Error fetching game data from database:', e.message);
      loadOfflineData();
    }
  };

  // Perform full save of current state
  const saveGameData = async () => {
    setSaving(true);
    const saveState = {
      username, level, xp, coins, hp, mp,
      strength, agility, intelligence, vitality,
      bonusStrength, bonusAgility, bonusIntelligence, bonusVitality,
      statPoints, isAdmin, godMode,
      activeDress, activeHair, activeWings, activeAccessory, activeGlasses,
      unlockedSkins: Array.from(unlockedSkins),
      inventory,
      quests, currentMap, playerPos
    };

    localStorage.setItem('chibi_academy_rpg_save_v2', JSON.stringify(saveState));

    if (user && user.id !== 'admin-id') {
      try {
        const userId = user.id;

        await supabase.from('profiles').upsert({
          id: userId,
          username,
          level,
          xp,
          coins,
          hp,
          mp,
          active_dress: activeDress,
          active_hair: activeHair,
          active_wings: activeWings,
          active_accessory: activeAccessory,
          current_map: currentMap,
          pos_x: playerPos.x,
          pos_y: playerPos.y,
          pos_z: playerPos.z
        });

        await supabase.from('inventory').delete().eq('profile_id', userId);
        const invRows = inventory.map(item => ({
          profile_id: userId,
          item_id: item.item_id,
          item_name: item.item_name,
          item_type: item.item_type,
          quantity: item.quantity,
          is_equipped: item.is_equipped
        }));
        if (invRows.length > 0) {
          await supabase.from('inventory').insert(invRows);
        }

        const skinRows = Array.from(unlockedSkins).map(skinId => {
          let skin_type = 'dress';
          if (skinId.includes('hair') || skinId === 'hair_ponytail') skin_type = 'hair';
          else if (skinId.includes('backpack') || skinId === 'backpack_school') skin_type = 'wings';
          else if (skinId === 'barrettes_cute' || skinId.includes('accessory') || skinId.includes('glasses_') || skinId === 'round_black') skin_type = 'accessory';
          
          return {
            profile_id: userId,
            skin_id: skinId,
            skin_type
          };
        });
        if (skinRows.length > 0) {
          await supabase.from('unlocked_skins').upsert(skinRows, { onConflict: 'profile_id,skin_id' });
        }

        const questRows = quests.map(q => ({
          profile_id: userId,
          quest_id: q.id,
          status: q.status,
          progress: q.progress,
          target_count: q.target
        }));
        await supabase.from('quests').upsert(questRows, { onConflict: 'profile_id,quest_id' });

        notify('Game saved to cloud successfully!');
      } catch (err) {
        console.error('Failed to sync save with remote database', err);
        notify('Cloud save failed! Saved locally.');
      }
    } else {
      notify('Progress saved locally!');
    }
    setSaving(false);
  };

  // Auth Operations
  const registerUser = async (email, password, displayName) => {
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username: displayName }
      }
    });

    if (error) {
      setLoading(true);
      throw error;
    }
    
    setUsername(displayName);
    notify(`Welcome Scholar ${displayName}! Registered!`);
    setLoading(false);
    return data;
  };

  const loginUser = async (email, password) => {
    setLoading(true);
    
    // 1. Intercept Admin Login Credentials
    if (email === 'admin@academy.com' && password === 'admin123') {
      const mockUser = { id: 'admin-id', email: 'admin@academy.com', user_metadata: { username: 'Principal Admin' } };
      setUser(mockUser);
      setIsAdmin(true);
      setGodMode(true); // Admin starts in God Mode!
      setUsername('Principal Admin');
      setCoins(9999);
      setLevel(10);
      setStatPoints(45); // Allocated stat points
      notify('Welcome back, Headmaster Principal Admin! 👑');
      setLoading(false);
      return { user: mockUser };
    }

    // 2. Default User authentication
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setLoading(false);
      throw error;
    }

    notify('Logged in successfully!');
    setLoading(false);
    return data;
  };

  const logoutUser = async () => {
    setLoading(true);
    if (user && user.id !== 'admin-id') {
      await supabase.auth.signOut();
    }
    setUser(null);
    setIsAdmin(false);
    setGodMode(false);
    setUsername('Chibi Student');
    setLevel(1);
    setXp(0);
    setCoins(100);
    setHp(100);
    setMp(100);
    
    setStrength(10);
    setAgility(12);
    setIntelligence(15);
    setVitality(10);

    setBonusStrength(0);
    setBonusAgility(0);
    setBonusIntelligence(0);
    setBonusVitality(0);
    setStatPoints(0);

    setActiveDress('uniform_classic');
    setActiveHair('hair_ponytail');
    setActiveWings('backpack_school');
    setActiveAccessory('barrettes_cute');
    setActiveGlasses('round_black');
    setUnlockedSkins(new Set(['uniform_classic', 'hair_ponytail', 'backpack_school', 'barrettes_cute', 'round_black']));
    setInventory([
      { item_id: 'wooden_ruler', item_name: 'Wooden Magic Ruler', item_type: 'weapon', quantity: 1, is_equipped: true },
      { item_id: 'potion_heal', item_name: 'Strawberry Milk 🍓', item_type: 'potion', quantity: 3, is_equipped: false },
      { item_id: 'spell_crystal', item_name: 'Spell Crystal 🔮', item_type: 'material', quantity: 8, is_equipped: false }
    ]);
    setQuests(DEFAULT_QUESTS);
    setCurrentMap('forest');
    setPlayerPos({ x: 0, y: 0.5, z: 0 });
    localStorage.removeItem('chibi_academy_rpg_save_v2');
    notify('Logged out successfully.');
    setLoading(false);
  };

  // Progression & Stats Upgrades
  const addXp = (amount) => {
    setXp(prevXp => {
      let newXp = prevXp + amount;
      let newLevel = level;
      let currentNeeded = newLevel * 100;
      
      let leveledUp = false;
      while (newXp >= currentNeeded) {
        newXp -= currentNeeded;
        newLevel += 1;
        currentNeeded = newLevel * 100;
        leveledUp = true;
      }

      if (leveledUp) {
        setLevel(newLevel);
        
        // Auto RPG Stat growths
        setStrength(s => s + 2);
        setAgility(a => a + 2);
        setIntelligence(i => i + 3);
        setVitality(v => v + 2);

        // Manual allocation points
        setStatPoints(pts => pts + 5);

        audio.levelup();
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });
        notify(`✨ LEVEL UP! You are now Level ${newLevel}! Got +5 Stat Points! ✨`);
      } else {
        notify(`+${amount} XP`);
      }

      return newXp;
    });
  };

  // Manual allocation trigger
  const allocateStatPoint = (statName) => {
    if (statPoints <= 0) {
      notify('No Stat Points left to allocate!');
      return;
    }

    setStatPoints(pts => pts - 1);
    if (statName === 'strength') {
      setBonusStrength(s => s + 1);
      notify('Allocated 1 Point to Strength! 💪 (+1.5x Saber Slashing Damage)');
    } else if (statName === 'agility') {
      setBonusAgility(a => a + 1);
      notify('Allocated 1 Point to Agility! 🏃 (+0.05 Movement Speed & Dodge)');
    } else if (statName === 'intelligence') {
      setBonusIntelligence(i => i + 1);
      notify('Allocated 1 Point to Intelligence! 🧠 (+0.8 Spell Power & MP Limit)');
    } else if (statName === 'vitality') {
      setBonusVitality(v => v + 1);
      notify('Allocated 1 Point to Vitality! ❤️ (+5 HP Limit)');
      setHp(prev => Math.min(prev + 5, maxHp + 5)); // Instant top up HP limit change
    }
    audio.playSFX('heal');
  };

  // Quest Tracker
  const updateQuestProgress = (questId, amount = 1) => {
    setQuests(prevQuests => {
      return prevQuests.map(q => {
        if (q.id === questId && q.status === 'active') {
          const newProgress = Math.min(q.progress + amount, q.target);
          const isCompleted = newProgress === q.target;
          
          if (isCompleted) {
            return {
              ...q,
              progress: newProgress,
              status: 'ready_to_claim' // Allows manual claiming in Lobby Quest board!
            };
          }
          return { ...q, progress: newProgress };
        }
        return q;
      });
    });
  };

  // Manual quest claiming
  const claimQuestReward = (questId) => {
    const q = quests.find(item => item.id === questId);
    if (q && q.status === 'ready_to_claim') {
      addXp(q.rewardXp);
      setCoins(c => c + q.rewardCoins);
      setQuests(prev => prev.map(item => {
        if (item.id === questId) {
          return { ...item, status: 'completed' };
        }
        return item;
      }));
      notify(`Claimed Reward: ${q.name}! (+${q.rewardCoins} Coins, +${q.rewardXp} XP)`);
      audio.levelup();
      confetti({ particleCount: 50, spread: 40 });
    }
  };

  // Auto-Unlock quest cascade
  useEffect(() => {
    const activeQuest = quests.find(q => q.status === 'active' || q.status === 'ready_to_claim');
    const wizardDone = quests.find(q => q.id === 'talk_wizard' && q.status === 'completed');
    const skeletonsDone = quests.find(q => q.id === 'rescue_prince' && q.status === 'completed');
    const stonesDone = quests.find(q => q.id === 'magic_stones' && q.status === 'completed');

    if (!activeQuest) {
      setQuests(prev => prev.map(q => {
        if (q.id === 'rescue_prince' && q.status === 'locked' && wizardDone) {
          notify(`New Homework Task: ${q.name}`);
          return { ...q, status: 'active' };
        }
        if (q.id === 'magic_stones' && q.status === 'locked' && skeletonsDone) {
          notify(`New Club Activity: ${q.name}`);
          return { ...q, status: 'active' };
        }
        if (q.id === 'defeat_dragon' && q.status === 'locked' && stonesDone) {
          notify(`New Principal Trial: ${q.name}`);
          return { ...q, status: 'active' };
        }
        return q;
      }));
    }
  }, [quests]);

  // Inventory Management
  const addItem = (itemId, name, type, qty = 1) => {
    setInventory(prev => {
      const idx = prev.findIndex(item => item.item_id === itemId);
      if (idx > -1) {
        const copy = [...prev];
        copy[idx].quantity += qty;
        return copy;
      } else {
        return [...prev, { item_id: itemId, item_name: name, item_type: type, quantity: qty, is_equipped: false }];
      }
    });
    notify(`Obtained ${name} x${qty}!`);
  };

  const usePotion = (potionId = 'potion_heal') => {
    const potionIdx = inventory.findIndex(item => item.item_id === potionId && item.quantity > 0);
    if (potionIdx === -1) {
      notify(`No ${potionId === 'potion_heal' ? 'Strawberry Milk' : 'Matcha Milk Tea'} left!`);
      return;
    }

    if (potionId === 'potion_heal') {
      if (hp >= maxHp) {
        notify('Your Health is already full!');
        return;
      }
      setHp(prev => Math.min(prev + 50, maxHp));
      audio.heal();
      notify('Drank Sweet Strawberry Milk! Healed 50 HP 🍓');
    } else if (potionId === 'potion_mana') {
      if (mp >= maxMp) {
        notify('Your Mana is already full!');
        return;
      }
      setMp(prev => Math.min(prev + 60, maxMp));
      audio.playSFX('heal');
      notify('Drank Sweet Matcha Milk Tea! Restored 60 Mana 🍵');
    }

    setInventory(prev => {
      const copy = [...prev];
      copy[potionIdx].quantity -= 1;
      if (copy[potionIdx].quantity <= 0) {
        return copy.filter((item, idx) => idx !== potionIdx);
      }
      return copy;
    });
  };

  const equipWeapon = (weaponId) => {
    setInventory(prev => {
      return prev.map(item => {
        if (item.item_type === 'weapon') {
          return { ...item, is_equipped: item.item_id === weaponId };
        }
        return item;
      });
    });
    const item = inventory.find(i => i.item_id === weaponId);
    if (item) notify(`Equipped: ${item.item_name}`);
  };

  // Cosmetic swapping
  const selectSkin = (skinId, skinType) => {
    if (!unlockedSkins.has(skinId)) {
      notify('Skin not unlocked yet!');
      return;
    }
    
    if (skinType === 'dress') setActiveDress(skinId);
    else if (skinType === 'hair') setActiveHair(skinId);
    else if (skinType === 'wings') setActiveWings(skinId);
    else if (skinType === 'accessory') setActiveAccessory(skinId);
    else if (skinType === 'glasses') setActiveGlasses(skinId);
    
    notify(`Changed cosmetic style: ${skinId}`);
  };

  const buyItemOrSkin = (itemId, name, type, price) => {
    if (coins < price) {
      notify('Not enough Coins!');
      return false;
    }

    setCoins(c => c - price);

    if (type === 'potion') {
      addItem(itemId, name, 'potion', 1);
    } else if (type === 'weapon') {
      addItem(itemId, name, 'weapon', 1);
    } else {
      setUnlockedSkins(prev => {
        const next = new Set(prev);
        next.add(itemId);
        return next;
      });
      notify(`Unlocked Style: ${name}!`);
    }
    return true;
  };

  // Magic Spell trigger dispatchers
  const triggerSkill = (skillId) => {
    if (hp <= 0) return false;
    if (skillCooldowns[skillId]) return false;

    let mpCost = 0;
    if (skillId === 'fireball') {
      mpCost = 15;
      if (mp < mpCost && !godMode) { notify('Not enough Mana!'); return false; }
      audio.fireball();
    } else if (skillId === 'heal') {
      mpCost = 25;
      if (mp < mpCost && !godMode) { notify('Not enough Mana!'); return false; }
      setHp(prev => Math.min(prev + 40, maxHp));
      audio.heal();
    } else if (skillId === 'ice') {
      mpCost = 20;
      if (mp < mpCost && !godMode) { notify('Not enough Mana!'); return false; }
      audio.ice();
    } else if (skillId === 'shield') {
      mpCost = 10;
      if (mp < mpCost && !godMode) { notify('Not enough Mana!'); return false; }
      audio.shield();
    } else if (skillId === 'attack') {
      audio.sword();
    }

    if (mpCost > 0 && !godMode) {
      setMp(prev => Math.max(prev - mpCost, 0));
    }

    // Set spell trigger animation state
    setActiveSpell(skillId);
    setSkillTriggered(true);
    setTimeout(() => {
      setSkillTriggered(false);
      setActiveSpell('');
    }, 450);

    setSkillCooldowns(prev => ({ ...prev, [skillId]: true }));
    let cdTime = 1000;
    if (skillId === 'heal') cdTime = 5000;
    else if (skillId === 'fireball') cdTime = 1500;
    else if (skillId === 'ice') cdTime = 3000;
    else if (skillId === 'shield') cdTime = 4000;

    setTimeout(() => {
      setSkillCooldowns(prev => ({ ...prev, [skillId]: false }));
    }, cdTime);

    return true;
  };

  // Revive Player
  const revivePlayer = () => {
    setHp(maxHp);
    setMp(maxMp);
    notify('You revived! Spawning back in safety.');
    audio.heal();
  };

  const reduceHp = (amt) => {
    if (godMode) return; // Invincible!
    setHp(prev => {
      const next = Math.max(prev - amt, 0);
      if (next <= 0 && prev > 0) {
        audio.playSFX('death');
        notify('Chibi Scholar collapsed!');
      } else if (amt > 0) {
        audio.playSFX('grunt');
      }
      return next;
    });
  };

  // Admin Master Console Command Helpers
  const adminGrantCoins = (amt) => {
    setCoins(prev => prev + amt);
    notify(`👑 Admin Cheat: Granted +${amt} Coins!`);
    audio.levelup();
    confetti({ particleCount: 40 });
  };

  const adminSetLevel = (targetLvl) => {
    setLevel(targetLvl);
    setStrength(10 + (targetLvl - 1) * 2);
    setAgility(12 + (targetLvl - 1) * 2);
    setIntelligence(15 + (targetLvl - 1) * 3);
    setVitality(10 + (targetLvl - 1) * 2);
    setStatPoints(targetLvl * 5); // Grand allocation pool
    notify(`👑 Admin Cheat: Level set to ${targetLvl}! Granted ${targetLvl * 5} Stat Points!`);
    audio.levelup();
    confetti({ particleCount: 100, spread: 60 });
  };

  const adminGodModeToggle = () => {
    setGodMode(prev => {
      const next = !prev;
      notify(`👑 Admin Cheat: God Mode ${next ? 'ENABLED 🛡️ (Invincible)' : 'DISABLED ❌'}`);
      return next;
    });
    audio.shield();
  };

  const adminSummonItem = (itemId, name, type) => {
    addItem(itemId, name, type, 5);
    notify(`👑 Admin Cheat: Summoned 5x ${name}!`);
    audio.levelup();
  };

  const adminClearGhosts = () => {
    window.dispatchEvent(new CustomEvent('admin-clear-ghosts'));
    notify('👑 Admin Cheat: Purged all corridors Hallway Ghosts!');
  };

  const adminRespawnGhosts = () => {
    window.dispatchEvent(new CustomEvent('admin-respawn-ghosts'));
    notify('👑 Admin Cheat: Materialized ghosts patrol paths!');
  };

  // MP regeneration and God mode continuous top-up loop + Active Buffs ticking loop
  useEffect(() => {
    const timer = setInterval(() => {
      if (godMode) {
        setHp(maxHp);
        setMp(maxMp);
      } else if (hp > 0) {
        // Intelligence speeds up MP regeneration
        const regenAmt = 2 + Math.floor(totalIntelligence / 10);
        setMp(prev => Math.min(prev + regenAmt, maxMp));
      }

      // Tick down active elixirs every second
      setActiveBuffs(prev => {
        const next = prev.map(b => ({ ...b, duration: b.duration - 1 })).filter(b => {
          if (b.duration <= 0) {
            notify(`🧪 Elixir expired: Your ${b.name} has worn off!`);
            return false;
          }
          return true;
        });
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [hp, godMode, maxHp, maxMp, totalIntelligence]);

  // Alchemy Cauldron Potion Brewing Station
  const alchemyBrew = (elixirId) => {
    let name = '';
    let costCoins = 0;
    let costCrystals = 0;

    if (elixirId === 'elixir_giant') {
      name = 'Giant Elixir';
      costCoins = 50;
      costCrystals = 3;
    } else if (elixirId === 'elixir_swift') {
      name = 'Swiftness Elixir';
      costCoins = 60;
      costCrystals = 4;
    } else if (elixirId === 'elixir_sage') {
      name = 'Sage Elixir';
      costCoins = 80;
      costCrystals = 5;
    } else {
      return;
    }

    const crystalItem = inventory.find(i => i.item_id === 'spell_crystal');
    const crystalQty = crystalItem ? crystalItem.quantity : 0;

    if (coins < costCoins) {
      notify(`Not enough Coins! Need ${costCoins} 💰`);
      return;
    }

    if (crystalQty < costCrystals) {
      notify(`Need ${costCrystals} Spell Crystals 🔮! Collect shards on patrols.`);
      return;
    }

    setCoins(c => c - costCoins);
    setInventory(prev => {
      return prev.map(item => {
        if (item.item_id === 'spell_crystal') {
          return { ...item, quantity: item.quantity - costCrystals };
        }
        return item;
      }).filter(item => item.quantity > 0);
    });

    setActiveBuffs(prev => {
      const filtered = prev.filter(b => b.id !== elixirId);
      return [...filtered, { id: elixirId, name, duration: 180 }];
    });

    audio.playSFX('heal');
    notify(`🧙 Successfully brewed and consumed ${name}!`);
    confetti({ particleCount: 30, spread: 35 });
  };

  return (
    <GameStateContext.Provider value={{
      user, loading, saving, toast, notify,
      isAdmin, godMode,
      username, setUsername, level, xp, xpNeeded, coins, setCoins, hp, setHp, maxHp, mp, setMp, maxMp,
      strength, agility, intelligence, vitality,
      bonusStrength, bonusAgility, bonusIntelligence, bonusVitality,
      totalStrength, totalAgility, totalIntelligence, totalVitality,
      statPoints, allocateStatPoint,
      activeDress, activeHair, activeWings, activeAccessory, activeGlasses,
      unlockedSkins, inventory, quests, currentMap, setCurrentMap, playerPos, setPlayerPos,
      skillCooldowns, skillTriggered, activeSpell, activeSpellDirection,
      registerUser, loginUser, logoutUser,
      saveGameData, usePotion, equipWeapon, selectSkin, buyItemOrSkin, triggerSkill, addXp, updateQuestProgress, claimQuestReward,
      addItem, revivePlayer, reduceHp,
      adminGrantCoins, adminSetLevel, adminGodModeToggle, adminSummonItem, adminClearGhosts, adminRespawnGhosts,
      activeBuffs, setActiveBuffs, alchemyBrew
    }}>
      {children}
    </GameStateContext.Provider>
  );
};

// Mock THREE representation
const THREE = {
  Vector3: function(x, y, z) {
    this.x = x || 0;
    this.y = y || 0;
    this.z = z || 0;
    this.normalize = () => this;
  }
};
