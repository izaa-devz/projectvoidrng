/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Sparkles, 
  Backpack, 
  Coins, 
  BarChart4, 
  Settings as SettingsIcon, 
  Terminal, 
  RefreshCw,
  Clock,
  ExternalLink,
  Layers,
  ShieldAlert
} from 'lucide-react';

import { 
  GameStats, 
  ObtainedEntity, 
  Entity, 
  Upgrade, 
  TerminalLog, 
  RarityType 
} from './types';

import { MatrixBackground } from './components/MatrixBackground';
import { RollDisplay } from './components/RollDisplay';
import { InventoryPanel } from './components/InventoryPanel';
import { UpgradesPanel } from './components/UpgradesPanel';
import { StatsPanel } from './components/StatsPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { FusionPanel } from './components/FusionPanel';
import { JulioModPanel } from './components/JulioModPanel';

import { RARITIES, SHOP_UPGRADES, ENTITIES } from './data/entities';
import { voidAudio } from './utils/audio';

// Firebase core features and custom Firestore sync
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider } from './utils/firebase';
import { savePlayerToFirestore, loadPlayerFromFirestore } from './utils/db';

// Default initial state
const INITIAL_STATS: GameStats = {
  totalRolls: 0,
  coins: 40, // small starter coins
  coinsEarned: 40,
  level: 1,
  xp: 0,
  xpToNextLevel: 100,
  maxRarityRolled: 'common',
  luckMultiplier: 1.0,
  rollSpeedMultiplier: 1.0,
  selectedTheme: 'matrix',
  audioVolume: 0.4,
  soundEnabled: true,
  scanlinesEnabled: true,
  crtCurvesEnabled: true,
  lastDailyRewardClaimed: null
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'roll' | 'inventory' | 'fusion' | 'shop' | 'stats' | 'settings' | 'julio_mod'>('roll');
  const [stats, setStats] = useState<GameStats>(INITIAL_STATS);
  const [inventory, setInventory] = useState<ObtainedEntity[]>([]);
  const [upgrades, setUpgrades] = useState<Upgrade[]>(SHOP_UPGRADES);
  const [unlockedThemes, setUnlockedThemes] = useState<string[]>(['matrix']);
  const [terminalLogs, setTerminalLogs] = useState<TerminalLog[]>([]);

  // Firebase auth & DB synchronization states
  const [user, setUser] = useState<any | null>(null);
  const [signInLoading, setSignInLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState('');

  const logsEndRef = useRef<HTMLDivElement | null>(null);

  // Sync settings configuration to audio singleton
  useEffect(() => {
    voidAudio.setEnabled(stats.soundEnabled);
    voidAudio.setVolume(stats.audioVolume);
  }, [stats.soundEnabled, stats.audioVolume]);

  // Seeding initial system startup logs
  useEffect(() => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const welcomeLogs: TerminalLog[] = [
      { id: 'l1', timestamp, message: 'VOID PROTOCOL KERNEL v2.08 REBOOT SUCCESS...', type: 'info' },
      { id: 'l2', timestamp, message: 'CYBERNETIC COIL SHARDS DEPLOYED DETECTION: OK.', type: 'info' },
      { id: 'l3', timestamp, message: 'AUTOSAVE CACHE MOUNTED TO LOCAL_STORAGE_DB.', type: 'info' },
      { id: 'l4', timestamp, message: 'STANDBY... Awaiting user compression rollout trigger.', type: 'success' }
    ];
    setTerminalLogs(welcomeLogs);
  }, []);

  // Firebase Auth sync listener & automatic cloud restoration loader
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setSyncStatus('Cargando base de datos...');
        try {
          const cloudProgress = await loadPlayerFromFirestore(currentUser.uid);
          if (cloudProgress) {
            setStats(cloudProgress.stats);
            setInventory(cloudProgress.inventory);
            setUpgrades(cloudProgress.upgrades);
            setUnlockedThemes(cloudProgress.unlockedThemes);
            setSyncStatus('CONECTADO - NUBE CARGADA');
            addTerminalLog(`DATABASE RECOUPLE: Loaded backup from Firestore database.`, 'success');
          } else {
            // First time synchronization for fresh cloud accounts
            setSyncStatus('Sincronizando estado...');
            await savePlayerToFirestore(currentUser.uid, stats, inventory, upgrades, unlockedThemes);
            setSyncStatus('COMPLETAMENTE SINCRONIZADO');
            addTerminalLog(`DATABASE INITIATION: Created new Firestore grid cloud profile.`, 'success');
          }
        } catch (err) {
          setSyncStatus('Error de sincronización');
          addTerminalLog(`DATABASE ERROR: Failed to retrieve cloud backup.`, 'error');
        }
      } else {
        setSyncStatus('');
      }
    });

    return () => unsubscribe();
  }, []);

  // Debounced auto-save triggers targeting Firestore on changes
  useEffect(() => {
    if (!user) return;
    const delayDebounce = setTimeout(() => {
      savePlayerToFirestore(user.uid, stats, inventory, upgrades, unlockedThemes)
        .then(() => setSyncStatus('COMPLETAMENTE SINCRONIZADO'))
        .catch(() => setSyncStatus('Error al sincronizar'));
    }, 2500); // 2.5 seconds debounce to avoid saturation

    return () => clearTimeout(delayDebounce);
  }, [stats, inventory, upgrades, unlockedThemes, user]);

  const handleSyncCloud = async () => {
    if (!auth.currentUser) return;
    setSyncStatus('Guardando...');
    try {
      await savePlayerToFirestore(auth.currentUser.uid, stats, inventory, upgrades, unlockedThemes);
      setSyncStatus('COMPLETAMENTE SINCRONIZADO');
      addTerminalLog('DATABASE AUTO-SAVE: Game ledger written to cloud.', 'success');
    } catch (err) {
      setSyncStatus('Error al guardar');
      addTerminalLog('DATABASE ERROR: Firestore write fail.', 'error');
    }
  };

  const handleSignInGoogle = async () => {
    setSignInLoading(true);
    addTerminalLog('AUTH REDIRECT: Contacting Google authentication credentials...', 'info');
    try {

      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      addTerminalLog('AUTH REJECTION: Popup blocked or failed verification.', 'error');
    } finally {
      setSignInLoading(false);
    }
  };

  const handleSignOut = async () => {
    addTerminalLog('AUTH DISCONNECT: Terminating remote session...', 'info');
    try {
      await signOut(auth);
      setUser(null);
      addTerminalLog('AUTH SIGN-OUT: Offline local sandbox re-mounted.', 'success');
    } catch (err) {}
  };

  const handleConsumeIngredients = (ids: string[], coinCost: number) => {
    setInventory((prev) => prev.filter((item) => !ids.includes(item.id)));
    setStats((prev) => ({
      ...prev,
      coins: prev.coins - coinCost
    }));
  };

  // Bulk add logs to console
  const addTerminalLog = (message: string, type: TerminalLog['type'], rarityColor?: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const logId = `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    
    setTerminalLogs((prev) => {
      const updated = [...prev, { id: logId, timestamp, message, type, rarityColor }];
      // Clamp size to prevent sluggish DOM loads
      if (updated.length > 40) {
        return updated.slice(updated.length - 40);
      }
      return updated;
    });
  };

  // Auto-scroll terminal debug logs
  useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [terminalLogs]);

  // Load state from LocalStorage on mount
  useEffect(() => {
    try {
      const savedStats = localStorage.getItem('void_rng_stats_v1');
      const savedInvy = localStorage.getItem('void_rng_inventory_v1');
      const savedUpgrades = localStorage.getItem('void_rng_upgrades_v1');
      const savedThemes = localStorage.getItem('void_rng_themes_v1');

      if (savedStats) setStats(JSON.parse(savedStats));
      if (savedInvy) setInventory(JSON.parse(savedInvy));
      if (savedUpgrades) setUpgrades(JSON.parse(savedUpgrades));
      if (savedThemes) setUnlockedThemes(JSON.parse(savedThemes));
    } catch (e) {
      console.error('Error reading system storage indices:', e);
    }
  }, []);

  // Save state back to LocalStorage on updates
  useEffect(() => {
    try {
      localStorage.setItem('void_rng_stats_v1', JSON.stringify(stats));
    } catch (e) {}
  }, [stats]);

  useEffect(() => {
    try {
      localStorage.setItem('void_rng_inventory_v1', JSON.stringify(inventory));
    } catch (e) {}
  }, [inventory]);

  useEffect(() => {
    try {
      localStorage.setItem('void_rng_upgrades_v1', JSON.stringify(upgrades));
    } catch (e) {}
  }, [upgrades]);

  useEffect(() => {
    try {
      localStorage.setItem('void_rng_themes_v1', JSON.stringify(unlockedThemes));
    } catch (e) {}
  }, [unlockedThemes]);

  // Handle addition of item to inventory
  const handleAddEntityToInventory = (entity: Entity, resaleValue: number) => {
    const newItem: ObtainedEntity = {
      id: `obtain-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      entityId: entity.id,
      name: entity.name,
      rarity: entity.rarity,
      ascii: entity.ascii,
      baseValue: entity.baseValue,
      value: resaleValue,
      rolledAt: new Date().toISOString()
    };

    setInventory((prev) => [newItem, ...prev]);

    // Check if new highest prestige
    const priority: Record<RarityType, number> = {
      common: 0,
      rare: 1,
      epic: 2,
      legendary: 3,
      mythic: 4,
      divine: 5,
      glitched: 6
    };

    const prevPriority = priority[stats.maxRarityRolled];
    const newPriority = priority[entity.rarity];

    setStats((prev) => ({
      ...prev,
      totalRolls: prev.totalRolls + 1,
      maxRarityRolled: newPriority > prevPriority ? entity.rarity : prev.maxRarityRolled
    }));
  };

  // Liquidate item for currencies
  const handleSellEntity = (id: string, value: number) => {
    setInventory((prev) => prev.filter((item) => item.id !== id));
    setStats((prev) => ({
      ...prev,
      coins: prev.coins + value,
      coinsEarned: prev.coinsEarned + value
    }));
    addTerminalLog(`TRANSACTION APPLIED: Liquidated coordinate unit for +${value} Coins`, 'info');
  };

  // Bulk liquidation
  const handleBulkSell = (raritiesToSell: RarityType[]) => {
    const itemsToSell = inventory.filter((item) => raritiesToSell.includes(item.rarity));
    if (itemsToSell.length === 0) return;

    const totalPayout = itemsToSell.reduce((sum, item) => sum + item.value, 0);

    setInventory((prev) => prev.filter((item) => !raritiesToSell.includes(item.rarity)));
    setStats((prev) => ({
      ...prev,
      coins: prev.coins + totalPayout,
      coinsEarned: prev.coinsEarned + totalPayout
    }));

    addTerminalLog(`BULK LIQUIDATION: Resold ${itemsToSell.length} items for +${totalPayout} Void Coins.`, 'success');
  };

  // Upgrade acquisition handler
  const handlePurchaseUpgrade = (id: string, cost: number) => {
    setUpgrades((prev) =>
      prev.map((upgrade) => {
        if (upgrade.id === id) {
          const nextLevel = upgrade.level + 1;
          return {
            ...upgrade,
            level: nextLevel,
            cost: Math.floor(upgrade.cost * 1.85) // exponential costs
          };
        }
        return upgrade;
      })
    );

    // Apply multiplier shifts immediately to stats
    const updatedUpgrades = upgrades.map((upgrade) => {
      if (upgrade.id === id) {
        return { ...upgrade, level: upgrade.level + 1 };
      }
      return upgrade;
    });

    const luckLvlObj = updatedUpgrades.find((u) => u.id === 'luck');
    const luckLvl = luckLvlObj ? luckLvlObj.level : 1;
    const speedLvlObj = updatedUpgrades.find((u) => u.id === 'speed_boost');
    const speedLvl = speedLvlObj ? speedLvlObj.level : 1;

    setStats((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      luckMultiplier: 1 + (luckLvl - 1) * 0.15, // 15% increase per level
      rollSpeedMultiplier: 1 + (speedLvl - 1) * 0.2
    }));

    const upgradeLabel = upgrades.find((u) => u.id === id)?.name;
    addTerminalLog(`HARDWARE DECRPYTION APPROVED: upgraded "${upgradeLabel}" using ${cost} coins.`, 'success');
  };

  // Theme unlocking
  const handleUnlockTheme = (themeId: string, cost: number) => {
    setUnlockedThemes((prev) => [...prev, themeId]);
    setStats((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      selectedTheme: themeId
    }));
    addTerminalLog(`COLOR REGISTER APPLIED: Unlocked theme "${themeId.toUpperCase()}"`, 'success');
  };

  const handleSelectTheme = (themeId: string) => {
    setStats((prev) => ({
      ...prev,
      selectedTheme: themeId
    }));
    addTerminalLog(`MONITOR CONFIG CHANGED: Active theme siphoned to "${themeId.toUpperCase()}"`, 'info');
  };

  // Level and XP management formula
  const handleXPTrigger = (xpGained: number) => {
    let newXP = stats.xp + xpGained;
    let newLevel = stats.level;
    let needed = stats.xpToNextLevel;

    const levelLogs: string[] = [];

    while (newXP >= needed) {
      newXP -= needed;
      newLevel += 1;
      needed = Math.floor(needed * 1.35) + 50; // smooth scaling progress curve
      levelLogs.push(`PROMOTED SATELLITE: LEVEL UP -> ${newLevel}! Power grids recalibrating.`);
    }

    if (levelLogs.length > 0) {
      // play epic reward sound on level up
      setTimeout(() => {
        voidAudio.playRaritySfx('epic');
      }, 100);

      levelLogs.forEach((l) => addTerminalLog(l, 'success'));
    }

    setStats((prev) => ({
      ...prev,
      xp: newXP,
      level: newLevel,
      xpToNextLevel: needed
    }));
  };

  // Earn pure coins directly (e.g. from AutoSales or Daily)
  const handleEarnCoins = (amount: number) => {
    setStats((prev) => ({
      ...prev,
      coins: prev.coins + amount,
      coinsEarned: prev.coinsEarned + amount
    }));
  };

  // Core Daily Payout Claim
  const handleClaimDailyReward = () => {
    setStats((prev) => ({
      ...prev,
      coins: prev.coins + 150,
      coinsEarned: prev.coinsEarned + 150,
      lastDailyRewardClaimed: new Date().toISOString()
    }));
  };

  // Restore factory indicators
  const handleResetGame = () => {
    localStorage.removeItem('void_rng_stats_v1');
    localStorage.removeItem('void_rng_inventory_v1');
    localStorage.removeItem('void_rng_upgrades_v1');
    localStorage.removeItem('void_rng_themes_v1');

    setStats(INITIAL_STATS);
    setInventory([]);
    setUpgrades(SHOP_UPGRADES);
    setUnlockedThemes(['matrix']);
    setActiveTab('roll');

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setTerminalLogs([
      { id: 'lr1', timestamp, message: 'WARNING: LOCAL REGISTERS CRITICAL WIPE INITIATED.', type: 'warn' },
      { id: 'lr2', timestamp, message: 'SYSTEM DECOUPLED. FRESH COMPILER MOUNTED.', type: 'success' }
    ]);
  };

  // Interactive backtrack cheat commands
  const handleSecretCheat = (cheatType: string, bonusData?: any) => {
    switch (cheatType) {
      case 'COINS':
        const coinAmount = bonusData as number;
        handleEarnCoins(coinAmount);
        break;

      case 'GODMODE':
        const godCoins = bonusData as number;
        handleEarnCoins(godCoins);
        setStats((prev) => ({
          ...prev,
          level: 10,
          xp: 0,
          xpToNextLevel: 550,
          luckMultiplier: 3.5,
          selectedTheme: 'divine-theme'
        }));
        if (!unlockedThemes.includes('divine-theme')) {
          setUnlockedThemes((prev) => [...prev, 'divine-theme']);
        }
        break;

      case 'ADD_ITEM':
        const targetEntity = bonusData as Entity;
        handleAddEntityToInventory(targetEntity, 12000); // give high sell valuation
        break;

      case 'MAX_SPEED':
        // set speed_boost level to 5
        setUpgrades((prev) =>
          prev.map((up) => {
            if (up.id === 'speed_boost') {
              return { ...up, level: 5 };
            }
            return up;
          })
        );
        setStats((prev) => ({
          ...prev,
          rollSpeedMultiplier: 2.0
        }));
        break;

      case 'JULIO_ACTIVATE':
        setStats((prev) => ({
          ...prev,
          selectedTheme: 'julio',
          julioModActive: true
        }));
        if (!unlockedThemes.includes('julio')) {
          setUnlockedThemes((prev) => [...prev, 'julio']);
        }
        setActiveTab('julio_mod');
        addTerminalLog('INYECCIÓN DE PROTOCOLO: El Espectro de Julio ha tomado el control. Menu Mod Iniciado.', 'error');
        break;

      default:
        break;
    }
  };

  // Determine theme helper classes
  const getThemeStyles = () => {
    switch (stats.selectedTheme) {
      case 'julio':
        return {
          textColor: 'text-red-500 font-extrabold shadow-[0_0_12px_rgba(239,68,68,0.35)]',
          borderColor: 'border-red-900',
          bgHex: '#080000',
          activeTabStyle: 'border-red-500 bg-red-950/20 text-red-500 font-extrabold shadow-[0_0_15px_rgba(239,68,68,0.4)]',
          badgeStyle: 'bg-red-950/30 text-red-400 border-red-900',
          consoleText: 'text-red-400',
          title: 'ESPECTRO ALFA DE JULIO'
        };
      case 'neon':
        return {
          textColor: 'text-fuchsia-500',
          borderColor: 'border-fuchsia-800',
          bgHex: '#000000',
          activeTabStyle: 'border-fuchsia-500 bg-fuchsia-950/20 text-fuchsia-400 font-extrabold shadow-[0_0_8px_rgba(217,70,239,0.2)]',
          badgeStyle: 'bg-fuchsia-950/30 text-fuchsia-400 border-fuchsia-800',
          consoleText: 'text-fuchsia-350',
          title: 'CYBER-PUNK NEON'
        };
      case 'glitch':
        return {
          textColor: 'text-red-500',
          borderColor: 'border-red-900',
          bgHex: '#000000',
          activeTabStyle: 'border-red-500 bg-red-950/25 text-red-400 font-extrabold shadow-[0_0_8px_rgba(239,68,68,0.2)]',
          badgeStyle: 'bg-red-950/30 text-red-400 border-red-900',
          consoleText: 'text-red-400',
          title: 'SAVAGE SYSTEM GLITCH'
        };
      case 'classic':
        return {
          textColor: 'text-amber-500',
          borderColor: 'border-amber-800',
          bgHex: '#000000',
          activeTabStyle: 'border-amber-500 bg-amber-950/20 text-amber-400 font-extrabold shadow-[0_0_8px_rgba(245,158,11,0.2)]',
          badgeStyle: 'bg-amber-950/35 text-amber-400 border-amber-800',
          consoleText: 'text-amber-300',
          title: 'AMBER PHOSPHOR'
        };
      case 'divine-theme':
        return {
          textColor: 'text-slate-100',
          borderColor: 'border-slate-700',
          bgHex: '#09090b',
          activeTabStyle: 'border-slate-300 bg-slate-900/40 text-white font-extrabold shadow-[0_0_8px_rgba(255,255,255,0.2)]',
          badgeStyle: 'bg-slate-900 text-slate-100 border-slate-700',
          consoleText: 'text-slate-300',
          title: 'CELESTIAL DIVINITY'
        };
      case 'matrix':
      default:
        return {
          textColor: 'text-emerald-400',
          borderColor: 'border-emerald-800',
          bgHex: '#000000',
          activeTabStyle: 'border-emerald-500 bg-emerald-950/20 text-emerald-400 font-extrabold shadow-[0_0_8px_rgba(16,185,129,0.2)]',
          badgeStyle: 'bg-emerald-950/30 text-emerald-300 border-emerald-800',
          consoleText: 'text-emerald-350',
          title: 'MATRIX TERMINAL'
        };
    }
  };

  const themeVars = getThemeStyles();

  // Find multipliers from upgrades
  const xpBoostLevel = upgrades.find((u) => u.id === 'multiplier')?.level || 1;
  const xpBonusMultiplier = 1 + (xpBoostLevel - 1) * 0.25;

  const sellNegoLevel = upgrades.find((u) => u.id === 'sell_value')?.level || 1;
  const priceMultiplier = 1 + (sellNegoLevel - 1) * 0.15;

  const currentSpeedLevel = upgrades.find((u) => u.id === 'speed_boost')?.level || 1;

  return (
    <div 
      className={`min-h-screen relative flex flex-col justify-between overflow-x-hidden p-3 md:p-6 select-none bg-black text-xs font-mono transition-colors duration-300`} 
      style={{ backgroundColor: themeVars.bgHex }}
    >
      {/* 1. MATRIX BACKGROUND LAYER */}
      <MatrixBackground theme={stats.selectedTheme} />

      {/* 2. CRT VIGNETTE EMBOSS AND MONITOR CURVES OVERLAY */}
      {stats.crtCurvesEnabled && (
        <div className="absolute inset-0 crt-vig-overlay pointer-events-none z-40 border-[8px] md:border-[16px] border-[#0c0c0d] rounded-lg" />
      )}

      {/* 3. APP INNER HEADER WRAPPER */}
      <div className="max-w-7xl mx-auto w-full flex flex-col flex-1 gap-6 relative z-10">
        
        {/* TOP COMPILER HEADER BAR HUD */}
        <header className="flex flex-col md:flex-row gap-4 justify-between items-center bg-zinc-950/80 border border-zinc-900 rounded p-4 shadow-xl backdrop-blur-sm">
          <div className="flex items-center gap-3">
            {/* Pulsing neon state indicator */}
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <div className="flex flex-col select-none">
              <h1 className={`text-sm md:text-base font-extrabold tracking-widest flex items-center gap-1.5 ${themeVars.textColor}`}>
                /[ VOID_RNG.exe ]
              </h1>
              <span className="text-[8px] text-zinc-500 uppercase font-bold tracking-wider">
                CORE COMPRESSOR // CONSOLE INTENT
              </span>
            </div>
          </div>

          {/* Player stats HUD panel */}
          <div className="flex flex-wrap items-center gap-4 md:gap-6">
            {/* Level status */}
            <div className="flex flex-col items-end">
              <span className="text-[7.5px] text-zinc-550 uppercase">REACTOR RANK</span>
              <span className="text-[11px] font-bold text-zinc-300">
                Lvl {stats.level} <span className="text-[8.5px] text-zinc-500 font-normal">({stats.xp}/{stats.xpToNextLevel} xp)</span>
              </span>
            </div>

            {/* Coins balance with cool currency notation */}
            <div className="bg-zinc-900 border border-zinc-800 rounded px-3 py-1.5 flex items-center gap-2 relative">
              <Coins className="w-4 h-4 text-amber-500 animate-[spin_4s_linear_infinite]" />
              <div className="flex flex-col">
                <span className="text-[7px] text-zinc-500 uppercase">LIQUID FUNDS</span>
                <span className="text-[12px] font-extrabold text-amber-400 leading-tight">
                  {stats.coins.toLocaleString()} <span className="text-[8px] text-zinc-500 font-normal lowercase">v$</span>
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* 4. MAIN CENTRAL INTERCONNECTED CONSOLE GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start flex-1">
          
          {/* NAVIGATION SIDEBAR RAIL (SPANS 1 COLUMN ON DESKTOP) */}
          <nav className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0 lg:overflow-visible w-full font-mono bg-zinc-950/60 border border-zinc-900 rounded p-1.5 md:p-2.5 shadow-md">
            <button
              onClick={() => {
                voidAudio.playClick();
                setActiveTab('roll');
              }}
              className={`flex-1 lg:flex-none py-2.5 px-4 rounded text-xs text-center lg:text-left flex items-center justify-center lg:justify-start gap-3 transition-all cursor-pointer ${
                activeTab === 'roll' 
                  ? themeVars.activeTabStyle 
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
              }`}
            >
              <Play className="w-4 h-4" />
              <span className="hidden sm:inline font-bold">[ PLAY ]</span>
            </button>

            <button
              onClick={() => {
                voidAudio.playClick();
                setActiveTab('inventory');
              }}
              className={`flex-1 lg:flex-none py-2.5 px-4 rounded text-xs text-center lg:text-left flex items-center justify-center lg:justify-start gap-3 transition-all cursor-pointer ${
                activeTab === 'inventory' 
                  ? themeVars.activeTabStyle 
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
              }`}
            >
              <Backpack className="w-4 h-4" />
              <span className="hidden sm:inline font-bold">[ INVENTORY ]</span>
              {inventory.length > 0 && (
                <span className="bg-zinc-900 border border-zinc-805 text-zinc-400 text-[8px] px-1.5 py-0.5 rounded ml-auto">
                  {inventory.length}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                voidAudio.playClick();
                setActiveTab('fusion');
              }}
              className={`flex-1 lg:flex-none py-2.5 px-4 rounded text-xs text-center lg:text-left flex items-center justify-center lg:justify-start gap-3 transition-all cursor-pointer ${
                activeTab === 'fusion' 
                  ? themeVars.activeTabStyle 
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span className="hidden sm:inline font-bold">[ FUSION ]</span>
            </button>

            <button
              onClick={() => {
                voidAudio.playClick();
                setActiveTab('shop');
              }}
              className={`flex-1 lg:flex-none py-2.5 px-4 rounded text-xs text-center lg:text-left flex items-center justify-center lg:justify-start gap-3 transition-all cursor-pointer ${
                activeTab === 'shop' 
                  ? themeVars.activeTabStyle 
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span className="hidden sm:inline font-bold">[ SHOP ]</span>
            </button>

            <button
              onClick={() => {
                voidAudio.playClick();
                setActiveTab('stats');
              }}
              className={`flex-1 lg:flex-none py-2.5 px-4 rounded text-xs text-center lg:text-left flex items-center justify-center lg:justify-start gap-3 transition-all cursor-pointer ${
                activeTab === 'stats' 
                  ? themeVars.activeTabStyle 
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
              }`}
            >
              <BarChart4 className="w-4 h-4" />
              <span className="hidden sm:inline font-bold">[ STATS ]</span>
            </button>

            <button
              onClick={() => {
                voidAudio.playClick();
                setActiveTab('settings');
              }}
              className={`flex-1 lg:flex-none py-2.5 px-4 rounded text-xs text-center lg:text-left flex items-center justify-center lg:justify-start gap-3 transition-all cursor-pointer ${
                activeTab === 'settings' 
                  ? themeVars.activeTabStyle 
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50'
              }`}
            >
              <SettingsIcon className="w-4 h-4" />
              <span className="hidden sm:inline font-bold">[ SETTINGS ]</span>
            </button>

            {stats.julioModActive && (
              <button
                onClick={() => {
                  voidAudio.playClick();
                  setActiveTab('julio_mod');
                }}
                className={`flex-1 lg:flex-none py-2.5 px-4 rounded text-xs text-center lg:text-left flex items-center justify-center lg:justify-start gap-3 transition-all cursor-pointer animate-[pulse_1.5s_infinite] ${
                  activeTab === 'julio_mod' 
                    ? 'border-red-500 bg-red-950/35 text-red-400 font-extrabold shadow-[0_0_12px_rgba(239,68,68,0.5)]' 
                    : 'text-red-500 hover:text-red-400 hover:bg-neutral-900/20'
                }`}
              >
                <ShieldAlert className="w-4 h-4 text-red-500" />
                <span className="hidden sm:inline font-black">[ MENÚ JULIO ]</span>
              </button>
            )}
          </nav>

          {/* CORE BODY WRAP PANEL (SPANS 3 COLUMNS ON DESKTOP) */}
          <main className="lg:col-span-3 min-h-[500px] flex flex-col justify-start">
            {activeTab === 'roll' && (
              <RollDisplay
                luckMultiplier={stats.luckMultiplier}
                xpMultiplier={xpBonusMultiplier}
                sellPriceMultiplier={priceMultiplier}
                speedBoostLevel={currentSpeedLevel}
                onXPTrigger={handleXPTrigger}
                onEarnCoins={handleEarnCoins}
                onAddEntityToInventory={handleAddEntityToInventory}
                addTerminalLog={addTerminalLog}
                primaryColorClass={themeVars.textColor}
                theme={stats.selectedTheme}
              />
            )}

            {activeTab === 'inventory' && (
              <InventoryPanel
                inventory={inventory}
                onSellEntity={handleSellEntity}
                onBulkSell={handleBulkSell}
                sellPriceMultiplier={priceMultiplier}
              />
            )}

            {activeTab === 'fusion' && (
              <FusionPanel
                inventory={inventory}
                stats={stats}
                onXPTrigger={handleXPTrigger}
                onEarnCoins={handleEarnCoins}
                onAddEntityToInventory={handleAddEntityToInventory}
                onConsumeIngredients={handleConsumeIngredients}
                addTerminalLog={addTerminalLog}
                sellPriceMultiplier={priceMultiplier}
              />
            )}

            {activeTab === 'shop' && (
              <UpgradesPanel
                upgrades={upgrades}
                stats={stats}
                onPurchaseUpgrade={handlePurchaseUpgrade}
                onSelectTheme={handleSelectTheme}
                onUnlockTheme={handleUnlockTheme}
                unlockedThemes={unlockedThemes}
              />
            )}

            {activeTab === 'stats' && (
              <StatsPanel
                stats={stats}
                inventory={inventory}
                unlockedThemes={unlockedThemes}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsPanel
                stats={stats}
                onUpdateVolume={(vol) => setStats(prev => ({ ...prev, audioVolume: vol }))}
                onToggleSound={(enabled) => setStats(prev => ({ ...prev, soundEnabled: enabled }))}
                onToggleScanlines={(enabled) => setStats(prev => ({ ...prev, scanlinesEnabled: enabled }))}
                onToggleCurves={(enabled) => setStats(prev => ({ ...prev, crtCurvesEnabled: enabled }))}
                onClaimDailyReward={handleClaimDailyReward}
                onResetGame={handleResetGame}
                onSecretCheat={handleSecretCheat}
                addTerminalLog={addTerminalLog}
                
                user={user}
                signInLoading={signInLoading}
                syncStatus={syncStatus}
                onSignInGoogle={handleSignInGoogle}
                onSignOut={handleSignOut}
                onSyncCloud={handleSyncCloud}
              />
            )}

            {activeTab === 'julio_mod' && stats.julioModActive && (
              <JulioModPanel
                stats={stats}
                upgrades={upgrades}
                onUpdateStats={(newFields) => setStats(prev => ({ ...prev, ...newFields }))}
                onSpawnEntity={(entity) => {
                  const config = RARITIES[entity.rarity];
                  const resaleValue = Math.floor(entity.baseValue * config.coinMultiplier * priceMultiplier);
                  handleAddEntityToInventory(entity, resaleValue);
                  addTerminalLog(`HACK DE SPANWER: Inyectada entidad [${entity.name}] al inventario.`, 'warn', config.textColor);
                }}
                onUpdateUpgrades={setUpgrades}
                onSetUnlockedThemes={setUnlockedThemes}
                addTerminalLog={addTerminalLog}
              />
            )}
          </main>
        </div>

        {/* 5. BOTTOM TERMINAL LIVE LOGGER STATUS PANEL */}
        <footer className="bg-black/95 border border-zinc-900 rounded p-3 select-none flex flex-col gap-2 shadow-inner font-mono text-[10px] h-[120px] relative">
          <div className="absolute inset-0 bg-scanlines pointer-events-none opacity-5 z-20" />
          <div className="flex justify-between items-center text-zinc-600 font-bold border-b border-zinc-950 pb-1 w-full select-none">
            <span className="flex items-center gap-1">
              <Terminal className="w-3 h-3 text-emerald-500" />
              LIVE_SYSTEM_TELEMETRY.log
            </span>
            <span>INDEX: {terminalLogs.length} LINES</span>
          </div>

          <div className="flex-1 overflow-y-auto flex flex-col gap-1 pr-2 select-text selection:bg-emerald-500/20 selection:text-white">
            {terminalLogs.map((log) => (
              <div key={log.id} className="flex gap-2.5 items-start leading-none tracking-wide text-zinc-500">
                <span className="text-zinc-700 min-w-[50px] shrink-0 font-light select-none">({log.timestamp})</span>
                <span className="text-zinc-600 font-bold select-none">&gt;&gt;</span>
                <span 
                  className={`flex-1 break-words font-medium ${
                    log.type === 'success' ? 'text-emerald-400 font-bold' :
                    log.type === 'warn' ? 'text-yellow-500' :
                    log.type === 'error' ? 'text-rose-500 animate-pulse font-bold' : 
                    log.type === 'rarity' ? 'font-black drop-shadow-sm' : 
                    'text-zinc-400'
                  }`}
                  style={log.rarityColor ? { color: log.rarityColor } : undefined}
                >
                  {log.message}
                </span>
              </div>
            ))}
            <div ref={logsEndRef} />
          </div>
        </footer>

      </div>
    </div>
  );
}
