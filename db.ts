/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Entity, RarityConfig, RarityType } from '../types';

export const RARITIES: Record<RarityType, RarityConfig> = {
  common: {
    name: 'common',
    label: 'COMÚN',
    color: 'border-zinc-700 bg-zinc-950/40 text-zinc-400 shadow-[0_0_8px_rgba(113,113,122,0.1)]',
    glowColor: 'rgba(161,161,170,0.15)',
    probability: 0.52, // 52% chance
    chanceStr: '1 de 2',
    coinMultiplier: 1,
    textColor: '#a1a1aa'
  },
  rare: {
    name: 'rare',
    label: 'RARO',
    color: 'border-cyan-800 bg-cyan-950/20 text-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)]',
    glowColor: 'rgba(34,211,238,0.35)',
    probability: 0.82, // 30% chance
    chanceStr: '1 de 3',
    coinMultiplier: 2.2,
    textColor: '#22d3ee'
  },
  epic: {
    name: 'epic',
    label: 'ÉPICO',
    color: 'border-fuchsia-800 bg-fuchsia-950/20 text-fuchsia-400 shadow-[0_0_15px_rgba(232,121,249,0.25)]',
    glowColor: 'rgba(232,121,249,0.45)',
    probability: 0.95, // 13% chance
    chanceStr: '1 de 8',
    coinMultiplier: 5.5,
    textColor: '#e879f9'
  },
  legendary: {
    name: 'legendary',
    label: 'LEGENDARIO',
    color: 'border-amber-800 bg-amber-950/20 text-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.3)]',
    glowColor: 'rgba(251,191,36,0.5)',
    probability: 0.988, // 3.8% chance
    chanceStr: '1 de 26',
    coinMultiplier: 14.0,
    textColor: '#fbbf24'
  },
  mythic: {
    name: 'mythic',
    label: 'MÍTICO',
    color: 'border-rose-900 bg-rose-950/30 text-rose-500 shadow-[0_0_25px_rgba(244,63,94,0.4)] animate-pulse',
    glowColor: 'rgba(244,63,94,0.6)',
    probability: 0.9982, // 1.02% chance
    chanceStr: '1 de 98',
    coinMultiplier: 35.0,
    textColor: '#f43f5e'
  },
  divine: {
    name: 'divine',
    label: 'DIVINO',
    color: 'border-slate-300 bg-slate-900/60 text-slate-100 shadow-[0_0_35px_rgba(255,255,255,0.7)] font-bold animate-pulse',
    glowColor: 'rgba(255,255,255,0.85)',
    probability: 0.9997, // 0.15% chance
    chanceStr: '1 de 666',
    coinMultiplier: 100.0,
    textColor: '#f1f5f9'
  },
  glitched: {
    name: 'glitched',
    label: 'GLITCHED',
    color: 'border-green-500 bg-black text-green-400 font-mono shadow-[0_0_35px_rgba(34,197,94,0.8)] font-extrabold ring-1 ring-emerald-500 animate-[pulse_1.5s_infinite] uppercase overflow-hidden',
    glowColor: 'rgba(52,211,153,0.92)',
    probability: 1.0, // 0.03% chance
    chanceStr: '1 de 3.333',
    coinMultiplier: 350.0,
    textColor: '#4ade80'
  }
};

export const ENTITIES: Entity[] = [
  // --- COMMON ---
  {
    id: 'c1',
    name: 'Void Dust',
    rarity: 'common',
    ascii: `   .  *  .
 *   :   *
   .  *  .`,
    description: 'Microscopic spatial carbon atoms floating in terminal orbit. Totally harmless... or is it?',
    baseValue: 12
  },
  {
    id: 'c2',
    name: 'Scrap Cap',
    rarity: 'common',
    ascii: `  [|===|]
  ( o.o )
  =======`,
    description: 'An old cybernetic capacitor stripped of its gold filaments. Emits a tiny faint hum.',
    baseValue: 16
  },
  {
    id: 'c3',
    name: 'Rusty Dagger',
    rarity: 'common',
    ascii: `   /\\
  |  |
  |__|
   ||
   ||`,
    description: 'An ancient short sword made of unpolished dark iron. Found stuck in a database registry.',
    baseValue: 20
  },
  {
    id: 'c4',
    name: 'Defunct Node',
    rarity: 'common',
    ascii: `   ___
  | X |
  '---'`,
    description: 'A structural circuit node that failed self-actualization. Scrap metal buyers love this.',
    baseValue: 25
  },

  // --- RARE ---
  {
    id: 'r1',
    name: 'Chrono Spark',
    rarity: 'rare',
    ascii: `   _._
 -(=Ø=)-
   '~'`,
    description: 'A tiny bended coordinate of pure spacetime. Rattles like a metallic bead inside its cage.',
    baseValue: 45
  },
  {
    id: 'r2',
    name: 'Neon Prism',
    rarity: 'rare',
    ascii: `    /\\
   /==\\
  /====\\
 /======\\`,
    description: 'An equilateral cyber crystals that refracts cathode lasers into hyper-vivid hues.',
    baseValue: 55
  },
  {
    id: 'r3',
    name: 'Cyber Beetle',
    rarity: 'rare',
    ascii: `  .-"-"-.
 / o ^ o \\
| \\-=-/ |
 '-"---"-'`,
    description: 'Sentient microelectronic insectoid engineered for automated directory maintenance.',
    baseValue: 65
  },
  {
    id: 'r4',
    name: 'Drift Capacitor',
    rarity: 'rare',
    ascii: ` [|-+-|]
 ==[o]==
 [|-+-|]`,
    description: 'A temporal fuel gauge that stabilizes sub-light engines during dimensional drifts.',
    baseValue: 75
  },

  // --- EPIC ---
  {
    id: 'e1',
    name: 'Plasma Carbine',
    rarity: 'epic',
    ascii: ` _ _________________
[_#_]-=__=-_[-] [H]]
 ||  / /     
 \\| /_/`,
    description: 'Compact energy rifle discharging high-velocity explosive atomic particles. Still active.',
    baseValue: 140
  },
  {
    id: 'e2',
    name: 'Cosmic Jelly',
    rarity: 'epic',
    ascii: `   .---.
  ( ~~~ )
  /|/|\\|\\
  |||||||`,
    description: 'An astral entity of bioluminescent plasma drifting gracefully in deep databases.',
    baseValue: 160
  },
  {
    id: 'e3',
    name: 'Shadow Mask',
    rarity: 'epic',
    ascii: ` .--------.
/ \\\\ ## // \\
|  [O..O]  |
\\   ~~   /
 '------'`,
    description: 'A facial armor forged of hardened obsidian, worn by the cybernetic void hunters.',
    baseValue: 180
  },
  {
    id: 'e4',
    name: 'Hyper Oscillator',
    rarity: 'epic',
    ascii: `  /\\/\\/\\/\\
<==[##]==>
  \\/\\/\\/\\/`,
    description: 'Synthesizes electromagnetic vibrations capable of vibrating molecules out of real state.',
    baseValue: 210
  },

  // --- LEGENDARY ---
  {
    id: 'l1',
    name: 'Void Harvester',
    rarity: 'legendary',
    ascii: `      /\\
  __ /__\\ __
 /  \\[OO]/  \\
[()===\\/===()]
  | ||  || |
  /_\\    /_\\`,
    description: 'Heavy automated drone designed to mine volatile dark matter from terminal fractures.',
    baseValue: 450
  },
  {
    id: 'l2',
    name: 'Eclipse Blade',
    rarity: 'legendary',
    ascii: `       /\\
      /  \\
     / || \\
===={ [=] }====
     | || |
     | || |
     | || |
     \\_||_/`,
    description: 'A stellar broadsword forged during a triple system occlusion. Absorbs incoming light beams.',
    baseValue: 480
  },
  {
    id: 'l3',
    name: 'Neon Phoenix',
    rarity: 'legendary',
    ascii: `   _  /\\  _
  \\\\\\//\\\\//
  _\\\\////_
 <   \\//   >
    //\\\\`,
    description: 'A rare localized thermal construct imitating an organic bird. Emits blinding golden arcs.',
    baseValue: 520
  },
  {
    id: 'l4',
    name: 'Supernova Core',
    rarity: 'legendary',
    ascii: `    \\ | /
   .-'"'-.
  -= (O) =-
   '-...-'
    / | \\`,
    description: 'The dense containment grid of an artificial star. Vibrates with the power of infinite solar loops.',
    baseValue: 600
  },

  // --- MYTHIC ---
  {
    id: 'm1',
    name: 'Void Seraph',
    rarity: 'mythic',
    ascii: `    _  /\\  _
   / \\/  \\/ \\
  |  [o__o]  |
 _\\\\/ \\__/ \\//_
/ / /====\\ \\ \\`,
    description: 'An eldritch cyber-angel guarding the boundary blocks of deep memory space. Unmatched presence.',
    baseValue: 1200
  },
  {
    id: 'm2',
    name: 'Null Singularity',
    rarity: 'mythic',
    ascii: `   .---.   
 /   _   \\ 
|  ( (O) )  |
 \\   ~   / 
   '---'   `,
    description: 'A mathematical anomaly that pulls space and terminal threads into a single dense zero value.',
    baseValue: 1400
  },
  {
    id: 'm3',
    name: 'Gatekeeper AI',
    rarity: 'mythic',
    ascii: `  [-_-_-_-_-_]
  [  _    _  ]
  [ [O]  [O] ]
  [    __    ]
   \\________/`,
    description: 'Ancient defensive protocols left behind by early developers to quarantine divine artifacts.',
    baseValue: 1650
  },

  // --- DIVINE ---
  {
    id: 'd1',
    name: 'Omnis Archangel',
    rarity: 'divine',
    ascii: `    _   /\\   _
   / \\ [╬╬] / \\
  /   \\\\||//   \\
 <=====[╬]=====>
  \\   //||\\\\   /
   \\_/ [╬╬] \\_/
        \\/`,
    description: 'A magnificent mechanical construct built to enforce order within the chaotic void coordinates.',
    baseValue: 4000
  },
  {
    id: 'd2',
    name: 'Infinite Logic',
    rarity: 'divine',
    ascii: `    ______
   /|    |\\
  / |[()]| \\
 <  |====|  >
  \\ |[()]| /
   \\|____|/`,
    description: 'A structural crystalline drive that holds the logic matrix of the universe. Flawless perfection.',
    baseValue: 5000
  },

  // --- GLITCHED ---
  {
    id: 'g1',
    name: 'ERROR_404',
    rarity: 'glitched',
    ascii: `[XX ██████ XX]
[XX  404   XX]
[XX CORES  XX]
[XX ██████ XX]`,
    description: 'A self-replicating structural hazard in the directory path. Causes visual tearing when clicked.',
    baseValue: 12000
  },
  {
    id: 'g2',
    name: 'SYSTEM_OVERRIDE.exe',
    rarity: 'glitched',
    ascii: ` <!!!===!!!>
  !- OVER -!
  !- RIDE -!
 <!!!===!!!>`,
    description: 'A malware compilation that bypasses local currency checks, releasing limitless energy streams.',
    baseValue: 15000
  }
];

export const THEMES = [
  { id: 'matrix', name: 'Matrix terminal', primary: 'text-emerald-400', secondary: 'border-emerald-600', textGlow: 'shadow-[0_0_10px_rgba(16,185,129,0.3)]', bg: 'bg-black', accent: 'bg-emerald-950/40 text-emerald-300' },
  { id: 'neon', name: 'Cyberpunk Purple', primary: 'text-fuchsia-500', secondary: 'border-fuchsia-600', textGlow: 'shadow-[0_0_10px_rgba(217,70,239,0.3)]', bg: 'bg-black', accent: 'bg-fuchsia-950/40 text-fuchsia-300' },
  { id: 'glitch', name: 'Savage Red', primary: 'text-red-500', secondary: 'border-red-600', textGlow: 'shadow-[0_0_10px_rgba(239,68,68,0.3)]', bg: 'bg-black', accent: 'bg-red-950/40 text-red-300' },
  { id: 'classic', name: 'Amber Monitor', primary: 'text-amber-500', secondary: 'border-amber-600', textGlow: 'shadow-[0_0_10px_rgba(245,158,11,0.3)]', bg: 'bg-black', accent: 'bg-amber-950/40 text-amber-300' },
  { id: 'divine-theme', name: 'Pure Celestial', primary: 'text-slate-100', secondary: 'border-slate-300', textGlow: 'shadow-[0_0_10px_rgba(255,255,255,0.4)]', bg: 'bg-zinc-950', accent: 'bg-slate-900 text-slate-100' },
  { id: 'julio', name: 'Espectro de Julio', primary: 'text-red-500', secondary: 'border-red-800', textGlow: 'shadow-[0_0_15px_rgba(220,38,38,0.5)]', bg: 'bg-neutral-950', accent: 'bg-red-950/50 text-red-400' }
];

export const SHOP_UPGRADES = [
  {
    id: 'luck',
    name: 'Matrix Singularity',
    description: 'Increases local scanning fortunes (multiplies roll luck value directly).',
    cost: 150,
    level: 1,
    maxLevel: 20,
    multiplier: 1.15, // 15% increase per level
    icon: 'Sparkles'
  },
  {
    id: 'multiplier',
    name: 'XP Replicator',
    description: 'Overclocks XP gains from each void harvest (+25% XP multiplier).',
    cost: 200,
    level: 1,
    maxLevel: 15,
    multiplier: 1.25,
    icon: 'Zap'
  },
  {
    id: 'sell_value',
    name: 'Scrap Negotiator',
    description: 'Modulates signal channels to command +15% higher selling price.',
    cost: 250,
    level: 1,
    maxLevel: 15,
    multiplier: 1.15,
    icon: 'Coins'
  },
  {
    id: 'speed_boost',
    name: 'Terminal Overheat',
    description: 'Grants continuous passive roll buffs that skip rolling text delay.',
    cost: 400,
    level: 1,
    maxLevel: 5,
    multiplier: 1.2,
    icon: 'Gauge'
  }
];

export function rollEntity(luckMultiplier: number): { rarity: RarityType; entity: Entity } {
  // We determine a random number.
  // Standard Luck: roll is math.random()
  // With luckMultiplier: we can shift the luck towards rarer classes.
  // One clean way is raising the random value to a power, or shifting bounds.
  // Let's use:
  // float luckRoll = Math.random() ** (1 + (luckMultiplier - 1) * 0.08); // makes roll shift upwards
  // Better yet, we can do dynamic scaling:
  const randomValue = Math.random();
  // To implement luck multiplier: we make luck reduce the chance of getting common/rare, or we scale the roll value.
  // A perfect luck adjustment:
  // e.g. adjustedRoll = 1 - (1 - randomValue) * (1 / luckMultiplier); // shifts towards 1.0!
  // Let's protect bounds so it stays between 0 and 1.
  const adjustedRollPre = 1 - Math.pow(1 - randomValue, 1 + (luckMultiplier - 1) * 0.1);
  const adjustedRoll = Math.max(0, Math.min(0.99999, adjustedRollPre));

  let selectedRarity: RarityType = 'common';
  const keys = Object.keys(RARITIES) as RarityType[];
  
  // Find which rarity bracket our adjustedRoll falls under
  for (const rarityKey of keys) {
    const config = RARITIES[rarityKey];
    if (adjustedRoll <= config.probability) {
      selectedRarity = rarityKey;
      break;
    }
  }

  // Filter entities by chosen rarity
  const available = ENTITIES.filter((e) => e.rarity === selectedRarity);
  if (available.length === 0) {
    // Fallback if none (should not happen)
    return { rarity: 'common', entity: ENTITIES[0] };
  }

  const selectedEntity = available[Math.floor(Math.random() * available.length)];
  return { rarity: selectedRarity, entity: selectedEntity };
}
