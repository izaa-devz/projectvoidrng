/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Trash2, ShieldAlert, ArrowRight, Activity, Ban } from 'lucide-react';
import { RarityType, Entity, ObtainedEntity, TerminalLog } from '../types';
import { rollEntity, RARITIES } from '../data/entities';
import { voidAudio } from '../utils/audio';

interface RollDisplayProps {
  luckMultiplier: number;
  xpMultiplier: number;
  sellPriceMultiplier: number;
  speedBoostLevel: number;
  onXPTrigger: (xpGained: number) => void;
  onEarnCoins: (amount: number) => void;
  onAddEntityToInventory: (entity: Entity, finalValue: number) => void;
  addTerminalLog: (msg: string, type: TerminalLog['type'], rarityColor?: string) => void;
  primaryColorClass: string;
  theme: string;
}

export const RollDisplay: React.FC<RollDisplayProps> = ({
  luckMultiplier,
  xpMultiplier,
  sellPriceMultiplier,
  speedBoostLevel,
  onXPTrigger,
  onEarnCoins,
  onAddEntityToInventory,
  addTerminalLog,
  primaryColorClass,
  theme
}) => {
  const [rollState, setRollState] = useState<'idle' | 'rolling' | 'completed'>('idle');
  const [progress, setProgress] = useState(0);
  const [currentLoaderMessage, setCurrentLoaderMessage] = useState('');
  const [activeRollEntity, setActiveRollEntity] = useState<Entity | null>(null);
  const [showIntro, setShowIntro] = useState(true);

  // Settings customizable in components
  const [autoRoll, setAutoRoll] = useState(false);
  const [autoSellBelow, setAutoSellBelow] = useState<'none' | 'common' | 'rare' | 'epic'>('none');

  const autoRollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Math for speed: Base delay is 800ms. Each level reduces it by 150ms. Level 5 reduces delay to 50ms (ultra-fast!)
  const getSpinDuration = () => {
    return Math.max(100, 1000 - speedBoostLevel * 180);
  };

  // Sound play utility for ticker
  const playRollTick = () => {
    const pitch = 250 + Math.random() * 150;
    voidAudio.playTick(pitch);
  };

  const executeRollLogic = () => {
    if (rollState === 'rolling') return;

    voidAudio.playClick();
    setRollState('rolling');
    setProgress(0);
    setActiveRollEntity(null);
    setShowIntro(false);

    const logs = [
      'INICIALIZANDO INYECTOR DE SEMILLAS...',
      'ENCRIPTANDO CAMPOS DE PROBABILIDAD...',
      'COSECHANDO CORREDOR CUÁNTICO...',
      'ESTABILIZANDO SEÑALES DEL VACÍO...',
      'LEYENDO CARGAS DIMENSIONALES...'
    ];

    addTerminalLog('ACCEDIENDO AL RE-ACTOR DEL VACÍO...', 'info');

    const duration = getSpinDuration();
    const steps = 10;
    const intervalTime = duration / steps;
    let stepCount = 0;

    const timer = setInterval(() => {
      stepCount++;
      const percent = Math.floor((stepCount / steps) * 100);
      setProgress(percent);

      // Random intermediate loading messages
      const msgIndex = Math.min(logs.length - 1, Math.floor(stepCount / (steps / logs.length)));
      setCurrentLoaderMessage(logs[msgIndex]);

      // Sound feedback
      playRollTick();

      // Temporarily cycle random entities to create animation excitement
      const mockResult = rollEntity(luckMultiplier);
      setActiveRollEntity(mockResult.entity);

      if (stepCount >= steps) {
        clearInterval(timer);
        finalizeRoll();
      }
    }, intervalTime);
  };

  const finalizeRoll = () => {
    // Determine target entity
    const rolled = rollEntity(luckMultiplier);
    const finalItem = rolled.entity;
    setActiveRollEntity(finalItem);

    // Calculate final coins resale value and XP gained
    const rarityConfig = RARITIES[finalItem.rarity];
    const baseVal = finalItem.baseValue;
    const resaleValue = Math.floor(baseVal * rarityConfig.coinMultiplier * sellPriceMultiplier);
    
    // XP gained increases based on rarity tier and XP multipliers
    const rarityXpMap: Record<RarityType, number> = {
      common: 10,
      rare: 25,
      epic: 60,
      legendary: 150,
      mythic: 400,
      divine: 1200,
      glitched: 3500
    };
    const baseXP = rarityXpMap[finalItem.rarity];
    const xpGained = Math.floor(baseXP * xpMultiplier);

    // Dynamic Sfx Trigger
    voidAudio.playRaritySfx(finalItem.rarity);

    // Update system log
    const rarityLabel = rarityConfig.label;
    addTerminalLog(
      `EXTRACCIÓN_EXITOSA: [${rarityLabel}] "${finalItem.name}" extraído. (+${xpGained} XP)`,
      finalItem.rarity === 'common' ? 'success' : 'rarity',
      rarityConfig.textColor
    );

    // Check Auto-Sell condition
    const autoSellActive = shouldAutoSell(finalItem.rarity);

    if (autoSellActive) {
      // Auto-sell immediately
      onEarnCoins(resaleValue);
      onXPTrigger(xpGained);
      addTerminalLog(`AUTO-VENTA ACTIVADA: se vendió "${finalItem.name}" por +${resaleValue} Monedas`, 'info');
      
      // Delay slightly before continuing auto-roll to allow user to visually parse
      setRollState('completed');
    } else {
      // Manual/standard keep
      onAddEntityToInventory(finalItem, resaleValue);
      onXPTrigger(xpGained);
      setRollState('completed');
    }
  };

  const shouldAutoSell = (rarity: RarityType): boolean => {
    if (autoSellBelow === 'none') return false;
    
    const priority: Record<RarityType, number> = {
      common: 0,
      rare: 1,
      epic: 2,
      legendary: 3,
      mythic: 4,
      divine: 5,
      glitched: 6
    };

    const thresholdMap: Record<'common' | 'rare' | 'epic', number> = {
      common: 0,
      rare: 1,
      epic: 2
    };

    const currentPriority = priority[rarity];
    const borderCutoff = thresholdMap[autoSellBelow];

    return currentPriority <= borderCutoff;
  };

  // Auto-roll handler effect
  useEffect(() => {
    if (autoRoll) {
      if (rollState === 'idle') {
        executeRollLogic();
      } else if (rollState === 'completed') {
        const delayTimer = setTimeout(() => {
          executeRollLogic();
        }, 350); // small delay to appreciate results
        return () => clearTimeout(delayTimer);
      }
    }
  }, [autoRoll, rollState]);

  // Clean-up timers on unmount
  useEffect(() => {
    return () => {
      if (autoRollIntervalRef.current) {
        clearInterval(autoRollIntervalRef.current);
      }
    };
  }, []);

  const getRarityGlowDetails = (rarity: RarityType) => {
    const config = RARITIES[rarity];
    return {
      border: config.color,
      textColor: config.textColor,
      glow: config.glowColor,
    };
  };

  // Generate ASCII drawing representing loader progress
  const getAsciiProgressBar = (pct: number) => {
    const totalBlocks = 10;
    const filledBlocks = Math.floor((pct / 100) * totalBlocks);
    const emptyBlocks = totalBlocks - filledBlocks;
    
    const bar = '█'.repeat(filledBlocks) + '▒'.repeat(emptyBlocks);
    return `[${bar}] ${pct}%`;
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto z-10" id="void-roll-module">
      
      {/* Simulation Controls HUD */}
      <div className="bg-zinc-950 border border-zinc-800 rounded px-4 py-3 flex flex-wrap gap-4 items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoRoll}
              onChange={(e) => {
                voidAudio.playClick();
                setAutoRoll(e.target.checked);
              }}
              className="accent-emerald-500 rounded border-zinc-700 bg-zinc-900 w-4 h-4 focus:ring-0 cursor-pointer"
            />
            <span className={autoRoll ? 'text-emerald-400 font-bold animate-pulse' : 'text-zinc-400'}>
              [ PROTOCOLO AUTO-ROLL ]
            </span>
          </label>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-zinc-500">Auto-Venta:</span>
          <select
            value={autoSellBelow}
            onChange={(e) => {
              voidAudio.playClick();
              setAutoSellBelow(e.target.value as any);
              addTerminalLog(`Umbral de auto-venta modificado a inferior a ${e.target.value.toUpperCase()}`, 'info');
            }}
            className="bg-black border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-300 focus:outline-none focus:border-emerald-500 cursor-pointer text-center font-semibold"
          >
            <option value="none" className="font-semibold text-zinc-500">CONSERVAR TODO</option>
            <option value="common">{"<= COMÚN"}</option>
            <option value="rare">{"<= RARO"}</option>
            <option value="epic">{"<= ÉPICO"}</option>
          </select>
        </div>
      </div>

      {/* Main Glass Screen Terminal Card */}
      <div className="border border-zinc-800 rounded bg-zinc-950/75 backdrop-blur-md relative overflow-hidden flex flex-col p-6 min-h-[380px] shadow-2xl">
        {/* CRT Scanline Overlay Effect */}
        <div className="absolute inset-0 bg-scanlines pointer-events-none opacity-8 mix-blend-overlay z-10" />

        {/* Console Header details */}
        <div className="flex justify-between items-center text-zinc-600 font-mono text-[9px] uppercase border-b border-zinc-900 pb-3 mb-4">
          <div className="flex items-center gap-1">
            <Activity className="w-3 h-3 animate-pulse text-rose-500" />
            <span>UNIDAD DE REACTOR: 0x9F3B</span>
          </div>
          <div>COMPRESIÓN DE VACÍO: ACTIVA</div>
          <div className="text-emerald-500 animate-pulse">● CONECTADO</div>
        </div>

        {/* Display screen logic */}
        <div className="flex-1 flex flex-col justify-center items-center font-mono my-4 relative">
          
          {showIntro && rollState === 'idle' && (
            <div className="text-center flex flex-col items-center gap-4 py-8 animate-fade-in">
              <pre className="text-emerald-600 text-[10px] md:text-xs leading-tight font-bold select-none text-center">
{` _   _  _____  _____ ______ 
| | | ||  _  ||_   _||  _  \\
| | | || | | |  | |  | | | |
| | | || | | |  | |  | | | |
\\ \\_/ /\\ \\_/ / _| |_ | |/ / 
 \\___/  \\___/  \\___/ |___/  `}
              </pre>
              <div className="text-zinc-400 text-xs mt-2 max-w-sm">
                Presiona <span className="text-emerald-400">[ EXTRAER ]</span> o activa el protocolo de auto-extracción para succionar cristales computacionales de alto valor de la matriz del vacío.
              </div>
              <div className="text-[10px] text-zinc-600">
                PROBABILIDADES DE ESCANEO: {luckMultiplier > 1 ? `x${luckMultiplier.toFixed(2)} Suerte Activada` : 'Probabilidad Base (1.0x)'}
              </div>
            </div>
          )}

          {rollState === 'rolling' && (
            <div className="flex flex-col items-center text-center gap-6 w-full">
              <div className="text-zinc-400 font-bold uppercase text-[10px] tracking-widest animate-pulse h-4">
                &gt; {currentLoaderMessage}
              </div>

              {/* Rolling Loader Indicator */}
              <div className="text-lg font-bold text-center select-none text-emerald-400 scale-[1.05]">
                {getAsciiProgressBar(progress)}
              </div>

              {/* Cycle through entities */}
              {activeRollEntity && (
                <div style={{ color: RARITIES[activeRollEntity.rarity].textColor }} className="transition-all duration-75 text-center mt-2 scale-90 opacity-40">
                  <pre className="text-[10px] leading-relaxed select-none font-semibold border border-dashed rounded p-3 min-w-[200px]">
                    {activeRollEntity.ascii}
                  </pre>
                  <div className="text-[10px] font-bold mt-1">
                    {activeRollEntity.name.toUpperCase()}
                  </div>
                </div>
              )}
            </div>
          )}

          {rollState === 'completed' && activeRollEntity && (
            <div className="w-full flex flex-col items-center animate-fade-in relative">
              {/* Outer Glow behind Entity card */}
              <div 
                className="absolute inset-0 w-48 h-48 rounded-full blur-[70px] opacity-20 mx-auto transition-all"
                style={{ backgroundColor: getRarityGlowDetails(activeRollEntity.rarity).glow }}
              />

              {/* Entity card wrapper with customizable color borders */}
              <div 
                className={`border rounded-lg p-5 flex flex-col items-center text-center gap-3 max-w-md w-full relative z-10 transition-all ${
                  getRarityGlowDetails(activeRollEntity.rarity).border
                }`}
              >
                {/* Rarity Header Badge */}
                <div className="text-[10px] font-mono tracking-widest font-extrabold px-3 py-0.5 rounded border border-current bg-black select-none">
                  {RARITIES[activeRollEntity.rarity].label}
                </div>

                {/* ASCII Panel with nice typography */}
                <pre className="text-xs md:text-sm font-bold leading-normal select-none py-4 px-8 min-h-[80px] flex items-center justify-center font-mono select-all">
                  {activeRollEntity.ascii}
                </pre>

                {/* Item Details */}
                <div className="flex flex-col gap-1 border-t border-zinc-900 pt-3 w-full">
                  <h3 className="text-base font-extrabold tracking-wider" style={{ color: getRarityGlowDetails(activeRollEntity.rarity).textColor }}>
                    {activeRollEntity.name}
                  </h3>
                  <p className="text-[10px] text-zinc-500 leading-relaxed px-4 break-words">
                    {activeRollEntity.description}
                  </p>
                </div>

                {/* Sell Worth indicator tag */}
                <div className="text-[10px] bg-black/40 border border-zinc-800 text-zinc-400 rounded-full px-3 py-1 font-mono mt-1">
                  Reventa Est.: <span className="text-amber-400 font-bold">{Math.floor(activeRollEntity.baseValue * RARITIES[activeRollEntity.rarity].coinMultiplier * sellPriceMultiplier)} Monedas</span>
                </div>
              </div>

              {/* Quick statistics about roll results */}
              <div className="text-[9px] text-zinc-600 font-semibold mt-4">
                Límite de probabilidad de reventa: 1 de cada {RARITIES[activeRollEntity.rarity].chanceStr.split(' ')[2]} extracciones.
              </div>
            </div>
          )}
        </div>

        {/* Play core actions footer */}
        <div className="border-t border-zinc-900 pt-4 mt-auto flex justify-center z-13">
          <button
            id="roll-trigger-button"
            onClick={executeRollLogic}
            disabled={rollState === 'rolling'}
            className={`w-full max-w-xs font-mono font-bold text-center tracking-widest text-sm relative border py-3 px-6 rounded shadow-lg overflow-hidden transition-all duration-200 ${
              rollState === 'rolling'
                ? 'bg-zinc-900 border-zinc-800 text-zinc-500 cursor-not-allowed'
                : 'bg-black text-emerald-400 border-emerald-500 hover:bg-emerald-950/20 active:scale-95 cursor-pointer hover:shadow-[0_0_15px_rgba(16,185,129,0.3)]'
            }`}
          >
            {rollState === 'rolling' ? (
              <span className="flex items-center justify-center gap-2">
                <span className="inline-block w-2.5 h-2.5 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
                EXTRAYENDO...
              </span>
            ) : (
              '/[ INICIAR EXTRACCIÓN ]'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
