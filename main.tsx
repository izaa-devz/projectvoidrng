/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Target, Trophy, Award, TrendingUp, Cpu, Flame, BarChart2, ShieldAlert } from 'lucide-react';
import { GameStats, ObtainedEntity, RarityType } from '../types';
import { RARITIES } from '../data/entities';
import { voidAudio } from '../utils/audio';

interface StatsPanelProps {
  stats: GameStats;
  inventory: ObtainedEntity[];
  unlockedThemes: string[];
  onAscend?: () => void;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ stats, inventory, unlockedThemes, onAscend }) => {
  // Achievements specs translated to Spanish
  const achievements = [
    {
      id: 'a1',
      name: 'Colisión Inicial',
      desc: 'Completa tu primera extracción de compresión en el Portal del Vacío.',
      check: () => stats.totalRolls >= 1,
      icon: <Award className="w-4 h-4 text-zinc-400" />
    },
    {
      id: 'a2',
      name: 'Velocidad de Distorsión',
      desc: 'Desbloquea mejoras de velocidad y minimiza la demora de animación al mínimo.',
      check: () => stats.rollSpeedMultiplier > 1 || stats.totalRolls >= 50,
      icon: <Flame className="w-4 h-4 text-fuchsia-400" />
    },
    {
      id: 'a3',
      name: 'Resonador de Rarezas',
      desc: 'Sintoniza y almacena una entidad de rango Legendario o superior en el inventario activo.',
      check: () => inventory.some((i) => ['legendary', 'mythic', 'divine', 'glitched'].includes(i.rarity)),
      icon: <Cpu className="w-4 h-4 text-yellow-500" />
    },
    {
      id: 'a4',
      name: 'Gran Coleccionista',
      desc: 'Acumula un saldo de 5,000 o más Monedas de Vacío de forma simultánea.',
      check: () => stats.coins >= 5000,
      icon: <TrendingUp className="w-4 h-4 text-amber-500" />
    },
    {
      id: 'a5',
      name: 'Explotación de Servidor',
      desc: 'Efectúa la desencriptación de tres o más esquemas de color de pantalla.',
      check: () => unlockedThemes.length >= 3,
      icon: <Target className="w-4 h-4 text-cyan-400" />
    },
    {
      id: 'a6',
      name: 'Infiltrado de Glitch',
      desc: 'Extrae un ítem con anomalía Glitched, o incrementa tu nivel de suerte sobre 2.5x.',
      check: () => inventory.some((i) => i.rarity === 'glitched') || stats.luckMultiplier >= 2.5,
      icon: <Trophy className="w-4 h-4 text-emerald-400" />
    }
  ];

  // Convert stats XP to a neat visual block loading representation
  const getXpProgressBlock = (xp: number, needed: number) => {
    const totalBlocks = 15;
    const fraction = needed > 0 ? xp / needed : 0;
    const filled = Math.min(totalBlocks, Math.floor(fraction * totalBlocks));
    const empty = totalBlocks - filled;
    return {
      bar: '█'.repeat(filled) + '░'.repeat(empty),
      percentage: Math.floor(fraction * 100)
    };
  };

  const xpStats = getXpProgressBlock(stats.xp, stats.xpToNextLevel);

  const getRarityCount = (rarity: RarityType) => {
    return inventory.filter((i) => i.rarity === rarity).length;
  };

  const unlockedCount = achievements.filter((a) => a.check()).length;
  const numAscensions = stats.ascensions || 0;

  return (
    <div className="flex flex-col gap-8 w-full z-10" id="statistics-hub">

      {/* ASCENSION BANNER */}
      {stats.level >= 10 && onAscend && (
        <div className="bg-gradient-to-r from-teal-950/40 via-emerald-950/20 to-zinc-950 border-2 border-emerald-500/80 rounded-lg p-5 flex flex-col md:flex-row items-center justify-between gap-4 font-mono animate-pulse">
          <div className="flex items-center gap-4.5">
            <ShieldAlert className="w-8 h-8 text-emerald-400 shrink-0" />
            <div className="flex flex-col">
              <span className="text-[10px] text-emerald-400 font-extrabold tracking-widest leading-none">
                ★ SECUENCIA DE ASCENSIÓN DE REACTOR DETECTADA ★
              </span>
              <h4 className="text-sm font-black text-zinc-100 mt-1 uppercase">
                Iniciar Prestigio Nivel {numAscensions + 1}
              </h4>
              <p className="text-[10px] text-zinc-550 max-w-xl mt-1 leading-normal">
                Reiniciará tu nivel, monedas e inventario regular, pero registrará de forma persistente tu nivel de Ascensión. ¡Otorga un <span className="text-emerald-400 font-bold">+50% de suerte base permanente por nivel!</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              voidAudio.playBeep(440, 0.4, 'sawtooth');
              if (confirm('¿Proceder con la ASCENSIÓN DE REACTOR? Tu inventario regular, upgrades ordinarios y nivel volverán a su estado común, pero potenciarás tu nivel de suerte cuántica permanentemente.')) {
                onAscend();
              }
            }}
            className="px-5 py-2.5 rounded border border-emerald-500 bg-emerald-950/40 hover:bg-emerald-950/80 text-emerald-400 hover:text-white font-extrabold text-xs uppercase tracking-wider cursor-pointer active:scale-95 transition-all text-center shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
          >
            Aceptar Ascensión
          </button>
        </div>
      )}
      
      {/* LEVEL EXP BLOCK BAR */}
      <div className="bg-zinc-950/60 border border-zinc-900 rounded p-6 font-mono flex flex-col md:flex-row items-center gap-6 justify-between relative overflow-hidden">
        <div className="absolute inset-0 bg-scanlines opacity-5 pointer-events-none" />

        <div className="flex items-center gap-4">
          <div className="w-16 h-16 border-2 border-dashed border-emerald-500 bg-emerald-950/20 text-emerald-400 font-extrabold flex items-center justify-center rounded-lg text-2xl select-none relative">
            {stats.level}
            {numAscensions > 0 && (
              <span className="absolute -top-2.5 -right-2.5 bg-emerald-500 text-black text-[9px] font-extrabold px-1 rounded border border-white animate-pulse">
                ★{numAscensions}
              </span>
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-zinc-500 uppercase tracking-widest">NIVEL DE SECTOR ACTUAL</span>
            <div className="text-sm font-extrabold text-zinc-200 mt-0.5">
              ESTADO DEL NODO: {stats.level >= 10 ? 'NÚCLEO ÉLITE' : 'COLABORADOR DEL SISTEMA'}
              {numAscensions > 0 && ` [ASCENSIÓN x${numAscensions}]`}
            </div>
            <div className="text-zinc-650 text-[10px] lowercase">coordenadas verificadas en el índice 0x92f...</div>
          </div>
        </div>

        {/* XP PROGRESS */}
        <div className="flex flex-col items-center md:items-end flex-1 max-w-md w-full">
          <div className="flex justify-between items-center w-full mb-1 text-[10px] text-zinc-500 uppercase font-semibold">
            <span>SISTEMA EXP: {stats.xp} / {stats.xpToNextLevel}</span>
            <span>{xpStats.percentage}% SINCRO</span>
          </div>
          <div className="text-sm font-bold text-center select-none tracking-widest text-emerald-400 bg-black/40 border border-zinc-900 px-3 py-1.5 rounded w-full text-[13px] overflow-hidden truncate">
            {xpStats.bar}
          </div>
        </div>
      </div>

      {/* CORE STATS GRID */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-xs">
        <div className="bg-zinc-950/50 border border-zinc-900 rounded p-4 flex flex-col justify-between">
          <span className="text-[10px] text-zinc-550 uppercase">Extraciones Totales</span>
          <span className="text-lg font-bold text-zinc-200 mt-1">{stats.totalRolls.toLocaleString()}</span>
        </div>
        <div className="bg-zinc-950/50 border border-zinc-900 rounded p-4 flex flex-col justify-between">
          <span className="text-[10px] text-zinc-550 uppercase">Monedas Obtenidas</span>
          <span className="text-lg font-bold text-amber-500 mt-1">{stats.coinsEarned.toLocaleString()}</span>
        </div>
        <div className="bg-zinc-950/50 border border-zinc-900 rounded p-4 flex flex-col justify-between">
          <span className="text-[10px] text-zinc-550 uppercase">Factor de Suerte</span>
          <span className="text-lg font-bold text-cyan-400 mt-1">
            {(stats.luckMultiplier * (1 + numAscensions * 0.50)).toFixed(2)}x
            {numAscensions > 0 && <span className="text-[9px] text-emerald-400 md:block ml-1 font-semibold">(★ +{(numAscensions * 50)}%)</span>}
          </span>
        </div>
        <div className="bg-zinc-950/50 border border-zinc-900 rounded p-4 flex flex-col justify-between">
          <span className="text-[10px] text-zinc-550 uppercase">Rango Máximo Extraído</span>
          <span className="text-lg font-extrabold text-rose-500 mt-1 uppercase text-ellipsis overflow-hidden whitespace-nowrap">
            {stats.maxRarityRolled === 'common' ? 'NINGUNO' : RARITIES[stats.maxRarityRolled]?.label || stats.maxRarityRolled}
          </span>
        </div>
      </div>

      {/* INVENTORY DISTRIBUTION & ACHIEVEMENTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono text-xs">
        
        {/* RARITY DISTRIBUTION */}
        <div className="bg-zinc-950/30 border border-zinc-900 rounded p-5 flex flex-col gap-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5 border-b border-zinc-900 pb-2">
            <BarChart2 className="w-4 h-4" />
            Rangos de Inventario
          </h4>

          <div className="flex flex-col gap-2.5">
            {(['common', 'rare', 'epic', 'legendary', 'mythic', 'divine', 'glitched'] as RarityType[]).map((rarity) => {
              const count = getRarityCount(rarity);
              const config = RARITIES[rarity];
              
              return (
                <div key={rarity} className="flex justify-between items-center text-[11px]">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: config.textColor }} />
                    <span className="capitalize text-zinc-350">{config.label}</span>
                  </span>
                  <span className="font-bold text-zinc-200">
                    {count} <span className="font-normal text-zinc-600 text-[10px]">unidades</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ACHIEVEMENTS BLOCK (SPAN 2) */}
        <div className="lg:col-span-2 bg-zinc-950/30 border border-zinc-900 rounded p-5 flex flex-col gap-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5 border-b border-zinc-900 pb-2 justify-between">
            <span className="flex items-center gap-1.5">
              <Trophy className="w-4 h-4" />
              Logros Desencriptados
            </span>
            <span className="text-[10px] font-normal text-zinc-500">
              {unlockedCount} / {achievements.length} DESBLOQUEADOS
            </span>
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {achievements.map((a) => {
              const isUnlocked = a.check();
              return (
                <div
                  key={a.id}
                  className={`border rounded p-3 flex gap-3 items-center transition-all ${
                    isUnlocked
                      ? 'border-emerald-950 bg-emerald-950/10 text-zinc-200 shadow-[0_0_8px_rgba(16,185,129,0.05)]'
                      : 'border-zinc-900 bg-zinc-950/20 text-zinc-650 opacity-55'
                  }`}
                >
                  <div className={`p-2 rounded border ${isUnlocked ? 'border-emerald-800 bg-emerald-950/10' : 'border-zinc-900'}`}>
                    {a.icon}
                  </div>
                  <div className="flex flex-col select-none">
                    <span className={`text-[11px] font-extrabold ${isUnlocked ? 'text-zinc-200' : 'text-zinc-600'}`}>
                      {a.name}
                    </span>
                    <span className="text-[8px] text-zinc-500 leading-normal mt-0.5 max-w-[190px]">
                      {a.desc}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
