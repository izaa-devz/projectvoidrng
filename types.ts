/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles, Zap, Coins, Gauge, Palette, CheckCircle2, Lock } from 'lucide-react';
import { Upgrade, GameStats } from '../types';
import { THEMES } from '../data/entities';
import { voidAudio } from '../utils/audio';

interface UpgradesPanelProps {
  upgrades: Upgrade[];
  stats: GameStats;
  onPurchaseUpgrade: (id: string, cost: number) => void;
  onSelectTheme: (id: string) => void;
  onUnlockTheme: (id: string, cost: number) => void;
  unlockedThemes: string[];
}

export const UpgradesPanel: React.FC<UpgradesPanelProps> = ({
  upgrades,
  stats,
  onPurchaseUpgrade,
  onSelectTheme,
  onUnlockTheme,
  unlockedThemes
}) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Sparkles':
        return <Sparkles className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />;
      case 'Zap':
        return <Zap className="w-5 h-5 text-fuchsia-400 group-hover:scale-110 transition-transform" />;
      case 'Coins':
        return <Coins className="w-5 h-5 text-yellow-500 group-hover:scale-110 transition-transform" />;
      case 'Gauge':
      default:
        return <Gauge className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />;
    }
  };

  const handlePurchaseUpgrade = (id: string, cost: number) => {
    if (stats.coins < cost) {
      alert('¡Monedas de Vacío insuficientes para proceder con la inyección!');
      return;
    }
    voidAudio.playClick();
    onPurchaseUpgrade(id, cost);
  };

  const handleThemePurchase = (themeId: string, cost: number, requiredLevel: number) => {
    if (stats.level < requiredLevel) {
      alert(`Bloqueo de Seguridad del Sistema: ¡Requiere Nivel ${requiredLevel} para desencriptar este espectro de color!`);
      return;
    }
    if (stats.coins < cost) {
      alert('¡Monedas de Vacío insuficientes para desencriptar este espectro!');
      return;
    }
    voidAudio.playClick();
    onUnlockTheme(themeId, cost);
  };

  const handleApplyTheme = (themeId: string) => {
    voidAudio.playClick();
    onSelectTheme(themeId);
  };

  // Level required for specific themes
  const getThemeRequirements = (themeId: string) => {
    switch (themeId) {
      case 'classic':
        return { cost: 350, level: 1 };
      case 'neon':
        return { cost: 1200, level: 3 };
      case 'glitch':
        return { cost: 2500, level: 6 };
      case 'divine-theme':
        return { cost: 7500, level: 10 };
      case 'matrix':
      default:
        return { cost: 0, level: 1 };
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full z-10" id="upgrades-shop">
      
      {/* SECTION 1: SYSTEM UPGRADES */}
      <div className="flex flex-col gap-4">
        <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
          <Zap className="w-4 h-4 animate-pulse" />
          /[ MEJORAS DE HARDWARE DEL SISTEMA ]
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {upgrades.map((upgrade) => {
            const isMax = upgrade.level >= upgrade.maxLevel;
            const currentMultiplier = 1 + (upgrade.level - 1) * (upgrade.multiplier - 1);
            const nextMultiplier = 1 + upgrade.level * (upgrade.multiplier - 1);

            return (
              <div
                key={upgrade.id}
                className="bg-zinc-950/50 border border-zinc-900 rounded p-5 flex flex-col justify-between items-stretch font-mono group hover:border-zinc-850 hover:bg-zinc-950/80 transition-all relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-2 text-[8px] text-zinc-700 font-bold">
                  ID: {upgrade.id.toUpperCase()}
                </div>

                <div className="flex gap-4 items-start mb-4">
                  <div className="p-2 bg-zinc-900 border border-zinc-850 rounded">
                    {getIcon(upgrade.icon)}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-zinc-200 group-hover:text-emerald-400 transition-colors">
                        {upgrade.name}
                      </h4>
                      <span className="text-[10px] text-zinc-500 font-semibold">
                        LV {upgrade.level} / {upgrade.maxLevel}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-500 leading-relaxed mt-1">
                      {upgrade.description}
                    </p>
                  </div>
                </div>

                {/* Progress Mini bar */}
                <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden mb-4 relative border border-zinc-950">
                  <div
                    className="bg-gradient-to-r from-teal-500 to-emerald-500 h-full transition-all duration-300"
                    style={{ width: `${(upgrade.level / upgrade.maxLevel) * 100}%` }}
                  />
                </div>

                {/* Values & Action triggers */}
                <div className="flex justify-between items-center mt-auto pt-3 border-t border-zinc-900">
                  <div className="flex flex-col text-[10px]">
                    <span className="text-zinc-650 uppercase">EFECTO ACTUAL</span>
                    <span className="font-bold text-zinc-300 mt-0.5">
                      {upgrade.id === 'speed_boost' 
                        ? `-${Math.min(900, upgrade.level * 180)}ms de Demora` 
                        : `x${currentMultiplier.toFixed(2)} Tasa Base`
                      }
                    </span>
                    {!isMax && (
                      <span className="text-zinc-500 text-[8px]">
                        Siguiente: {upgrade.id === 'speed_boost' 
                          ? `-${Math.min(900, (upgrade.level + 1) * 180)}ms` 
                          : `x${nextMultiplier.toFixed(2)}`
                        }
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handlePurchaseUpgrade(upgrade.id, upgrade.cost)}
                    disabled={isMax || stats.coins < upgrade.cost}
                    className={`px-3 py-2 rounded text-xs font-extrabold tracking-wider transition-all border outline-none select-none cursor-pointer ${
                      isMax
                        ? 'border-zinc-800 bg-zinc-900 text-zinc-600 cursor-not-allowed'
                        : stats.coins >= upgrade.cost
                        ? 'border-emerald-500 text-emerald-400 bg-emerald-950/20 hover:bg-emerald-950/40 hover:shadow-[0_0_12px_rgba(52,211,153,0.2)]'
                        : 'border-zinc-900 text-zinc-600 bg-transparent cursor-not-allowed'
                    }`}
                  >
                    {isMax ? 'NIVEL MÁXIMO' : `${upgrade.cost.toLocaleString()} MONEDAS`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: SPEC SYSTEM THEMES */}
      <div className="flex flex-col gap-4 border-t border-zinc-900 pt-8">
        <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
          <Palette className="w-4 h-4" />
          /[ ESQUEMAS DE COLOR DEL TERMINAL ]
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {THEMES.map((themeSpec) => {
            const reqs = getThemeRequirements(themeSpec.id);
            const isUnlocked = unlockedThemes.includes(themeSpec.id);
            const isSelected = stats.selectedTheme === themeSpec.id;

            return (
              <div
                key={themeSpec.id}
                className={`bg-zinc-950/50 border rounded p-4 font-mono flex flex-col justify-between items-stretch transition-all hover:bg-zinc-950/80 ${
                  isSelected ? 'border-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.15)]' : 'border-zinc-900'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex flex-col">
                    <h4 className="text-xs font-extrabold text-zinc-200">{themeSpec.name}</h4>
                    <span className="text-[8px] text-zinc-500 mt-0.5 lowercase">spectrum: {themeSpec.id}</span>
                  </div>

                  <div className="flex gap-1.5">
                    {/* Visual representation dot */}
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      themeSpec.id === 'matrix' ? 'bg-emerald-500' :
                      themeSpec.id === 'neon' ? 'bg-fuchsia-500' :
                      themeSpec.id === 'glitch' ? 'bg-red-500' :
                      themeSpec.id === 'classic' ? 'bg-amber-500' : 'bg-slate-100'
                    }`} />
                  </div>
                </div>

                {/* Description of limits */}
                <p className="text-[10px] text-zinc-500 leading-relaxed mb-4">
                  {themeSpec.id === 'matrix' ? 'El tema original verde radiactivo de hackers de la matriz digital.' :
                   themeSpec.id === 'classic' ? 'La acogedora pantalla retro de fósforo ámbar clásico.' :
                   themeSpec.id === 'neon' ? 'Estética vaporwave con elegantes líneas violetas y fucsias de neón.' :
                   themeSpec.id === 'glitch' ? 'Estilo de terminal rojo agresivo que indica un riesgo extremo en el sistema.' :
                   themeSpec.id === 'julio' ? 'El Espectro de color inyectado de Julio. Un rojo incandescente de máximo control.' :
                   'Espacio inmaculado de lógica de datos bañado en tonos divinos y estrellas de alta pureza.'
                  }
                </p>

                {/* Bottom line trigger */}
                <div className="mt-auto pt-3 border-t border-zinc-900 flex justify-between items-center text-[10px]">
                  <div className="flex flex-col text-zinc-650">
                    <span>REQUISITO DE NIVEL</span>
                    <span className={stats.level >= reqs.level ? 'text-zinc-400 font-bold' : 'text-rose-500 font-bold'}>
                      NIVEL {reqs.level}
                    </span>
                  </div>

                  {isSelected ? (
                    <span className="text-emerald-400 font-extrabold text-[10px] uppercase flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      ACTIVO
                    </span>
                  ) : isUnlocked ? (
                    <button
                      onClick={() => handleApplyTheme(themeSpec.id)}
                      className="px-2.5 py-1.5 border border-zinc-700 hover:border-emerald-500 hover:text-emerald-400 rounded text-[9px] uppercase font-extrabold cursor-pointer transition-colors"
                    >
                      APLICAR
                    </button>
                  ) : (
                    <button
                      onClick={() => handleThemePurchase(themeSpec.id, reqs.cost, reqs.level)}
                      disabled={stats.coins < reqs.cost || stats.level < reqs.level}
                      className={`px-2.5 py-1.5 rounded text-[9px] uppercase font-extrabold flex items-center gap-1 transition-all border outline-none cursor-pointer ${
                        stats.coins >= reqs.cost && stats.level >= reqs.level
                          ? 'border-yellow-600 bg-yellow-950/20 text-yellow-500 hover:bg-yellow-950/40'
                          : 'border-zinc-900 text-zinc-600 bg-transparent cursor-not-allowed'
                      }`}
                    >
                      <Lock className="w-3 h-3" />
                      COMPRAR {reqs.cost.toLocaleString()}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
