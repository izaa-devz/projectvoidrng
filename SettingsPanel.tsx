/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Coins, HelpCircle, Hammer, RefreshCw, Layers } from 'lucide-react';
import { ObtainedEntity, RarityType, GameStats } from '../types';
import { RARITIES, rollEntity, ENTITIES } from '../data/entities';
import { voidAudio } from '../utils/audio';

interface FusionPanelProps {
  inventory: ObtainedEntity[];
  stats: GameStats;
  onXPTrigger: (xp: number) => void;
  onEarnCoins: (amount: number) => void;
  onAddEntityToInventory: (entity: any, value: number) => void;
  onConsumeIngredients: (ids: string[], coinCost: number) => void;
  addTerminalLog: (message: string, type: 'info' | 'success' | 'warn' | 'error' | 'rarity', color?: string) => void;
  sellPriceMultiplier: number;
}

interface Recipe {
  id: string;
  sourceRarity: RarityType;
  targetRarity: RarityType;
  inputCount: number;
  coinCost: number;
  xpReward: number;
  label: string;
}

const RECIPES: Recipe[] = [
  { id: 'c-to-r', sourceRarity: 'common', targetRarity: 'rare', inputCount: 3, coinCost: 60, xpReward: 40, label: 'SINCRONIZADOR CÓSMICO (Común → Raro)' },
  { id: 'r-to-e', sourceRarity: 'rare', targetRarity: 'epic', inputCount: 3, coinCost: 150, xpReward: 90, label: 'SOBRECALENTADOR DE PLASMA (Raro → Épico)' },
  { id: 'e-to-l', sourceRarity: 'epic', targetRarity: 'legendary', inputCount: 3, coinCost: 450, xpReward: 250, label: 'COLISIONADOR DE SUPERNOVAS (Épico → Legendario)' },
  { id: 'l-to-m', sourceRarity: 'legendary', targetRarity: 'mythic', inputCount: 3, coinCost: 1500, xpReward: 700, label: 'INYECTOR DE SINGULARIDADES (Legendario → Mítico)' },
  { id: 'm-to-d', sourceRarity: 'mythic', targetRarity: 'divine', inputCount: 3, coinCost: 5000, xpReward: 2000, label: 'PROTOCOLO DE ARCÁNGEL (Mítico → Divino)' },
  { id: 'd-to-g', sourceRarity: 'divine', targetRarity: 'glitched', inputCount: 2, coinCost: 12000, xpReward: 5000, label: 'COMPILADOR DE ERRORES (Divino → Glitched)' }
];

export const FusionPanel: React.FC<FusionPanelProps> = ({
  inventory,
  stats,
  onXPTrigger,
  onEarnCoins,
  onAddEntityToInventory,
  onConsumeIngredients,
  addTerminalLog,
  sellPriceMultiplier
}) => {
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe>(RECIPES[0]);
  const [isFusing, setIsFusing] = useState(false);
  const [fusedResult, setFusedResult] = useState<any | null>(null);

  // Group inventory items by rarity
  const inventoryByRarity = RECIPES.reduce((acc, recipe) => {
    acc[recipe.sourceRarity] = inventory.filter(item => item.rarity === recipe.sourceRarity);
    return acc;
  }, {} as Record<RarityType, ObtainedEntity[]>);

  // Divine to Glitched uses Divine input (which isn't a source for other recipes)
  const d_items = inventory.filter(item => item.rarity === 'divine');
  inventoryByRarity['divine'] = d_items;

  const handleStartFusion = () => {
    const r = selectedRecipe;
    const availableItems = inventoryByRarity[r.sourceRarity] || [];

    if (availableItems.length < r.inputCount) {
      voidAudio.playBeep(200, 0.25, 'sawtooth');
      const labelStr = RARITIES[r.sourceRarity]?.label || r.sourceRarity.toUpperCase();
      alert(`MATERIALES INSUFICIENTES: Necesitas ${r.inputCount} ítems [${labelStr}]. Actualmente tienes: ${availableItems.length}`);
      return;
    }

    if (stats.coins < r.coinCost) {
      voidAudio.playBeep(200, 0.25, 'sawtooth');
      alert(`FONDOS INSUFICIENTES: El costo del reactor es de ${r.coinCost} Monedas. Actualmente tienes: ${stats.coins}`);
      return;
    }

    setIsFusing(true);
    setFusedResult(null);
    voidAudio.playBeep(600, 0.5, 'triangle');

    const labelSource = RARITIES[r.sourceRarity]?.label || r.sourceRarity.toUpperCase();
    addTerminalLog(`ARRANQUE DEL REACTOR: Comprimiendo ${r.inputCount} coordenadas de tipo [${labelSource}]...`, 'info');

    // Interactive countdown sound effects
    setTimeout(() => {
      voidAudio.playBeep(800, 0.1, 'sine');
    }, 500);
    setTimeout(() => {
      voidAudio.playBeep(1000, 0.1, 'sine');
    }, 1000);
    setTimeout(() => {
      voidAudio.playBeep(1200, 0.1, 'sine');
    }, 1500);

    // Final calculations after 2 seconds reactor sequence
    setTimeout(() => {
      // Pick ingredients to consume (oldest first or random)
      const ingredients = availableItems.slice(0, r.inputCount);
      const ingredientIds = ingredients.map(i => i.id);

      // Find all possible entities representing the target rarity
      const finalCandidates = ENTITIES.filter(e => e.rarity === r.targetRarity);
      if (finalCandidates.length === 0) {
        setIsFusing(false);
        return;
      }

      // Roll one item of the exact target rarity
      const craftedEntity = finalCandidates[Math.floor(Math.random() * finalCandidates.length)];
      
      // Calculate sell values
      const baseValue = craftedEntity.baseValue;
      const coinBonus = RARITIES[craftedEntity.rarity].coinMultiplier;
      const finalResaleValue = Math.floor(baseValue * coinBonus * sellPriceMultiplier);

      // Consume inputs and add result
      onConsumeIngredients(ingredientIds, r.coinCost);
      onAddEntityToInventory(craftedEntity, finalResaleValue);
      onXPTrigger(r.xpReward);

      // Save state
      setFusedResult({
        entity: craftedEntity,
        resaleValue: finalResaleValue
      });

      setIsFusing(false);

      // Play matching success sfx
      voidAudio.playRaritySfx(craftedEntity.rarity);
      addTerminalLog(`SÍNTESIS EXITOSA DEL REACTOR: Se compiló 1x [${craftedEntity.name}] de rango [${RARITIES[craftedEntity.rarity].label}]`, 'success', RARITIES[craftedEntity.rarity].textColor);

    }, 2000);
  };

  const currentRarityItems = inventoryByRarity[selectedRecipe.sourceRarity] || [];
  const canAfford = stats.coins >= selectedRecipe.coinCost && currentRarityItems.length >= selectedRecipe.inputCount;

  return (
    <div className="flex flex-col gap-6 w-full z-10" id="fusion-container">
      {/* HEADER BANNER */}
      <div className="bg-zinc-950 border border-zinc-900 rounded p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-950/40 p-2 border border-emerald-800 rounded">
            <Layers className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="flex flex-col">
            <h3 className="text-sm font-extrabold text-zinc-100 flex items-center gap-1.5 uppercase tracking-wider">
              REACTOR DE FUSIÓN DE COORDENADAS
            </h3>
            <p className="text-[10.5px] text-zinc-500 font-medium">
              Combina coordenadas duplicadas de bajo rango y consume monedas para forjar artefactos y códigos de frecuencias superiores.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* RECIPES LIST SELECTOR (SPANS 5 COLUMNS) */}
        <div className="lg:col-span-5 flex flex-col gap-3 bg-zinc-950/40 border border-zinc-900 rounded p-4">
          <h4 className="text-[10px] text-zinc-500 uppercase font-extrabold tracking-widest border-b border-zinc-900 pb-2 mb-1 flex items-center gap-2">
            <Hammer className="w-4 h-4 text-emerald-400" />
            Planos de Desencriptación
          </h4>

          <div className="flex flex-col gap-2">
            {RECIPES.map((recipe) => {
              const currentAvailable = inventoryByRarity[recipe.sourceRarity]?.length || 0;
              const hasIngredients = currentAvailable >= recipe.inputCount;
              const hasCoins = stats.coins >= recipe.coinCost;
              const isSelected = selectedRecipe.id === recipe.id;

              return (
                <button
                  key={recipe.id}
                  onClick={() => {
                    if (isFusing) return;
                    voidAudio.playClick();
                    setSelectedRecipe(recipe);
                    setFusedResult(null);
                  }}
                  disabled={isFusing}
                  className={`w-full p-3 rounded border text-left flex flex-col justify-between transition-all relative overflow-hidden cursor-pointer ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-950/15 shadow-[0_0_8px_rgba(16,185,129,0.15)]'
                      : 'border-zinc-900 bg-black/40 hover:border-zinc-800 hover:bg-zinc-950/30'
                  }`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="text-[10px] font-extrabold text-zinc-300 tracking-wide uppercase truncate max-w-[210px]">
                      {recipe.label.split(' (')[0]}
                    </span>
                    <span 
                      className="text-[9px] font-bold"
                      style={{ color: RARITIES[recipe.targetRarity].textColor }}
                    >
                      → {recipe.targetRarity.toUpperCase()}
                    </span>
                  </div>

                  <div className="flex justify-between items-center mt-2 pt-2 border-t border-zinc-900 text-[10px]">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[9px] font-bold ${hasIngredients ? 'text-emerald-400' : 'text-zinc-600'}`}>
                        [{currentAvailable}/{recipe.inputCount}] Ítems
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[9px] font-bold text-amber-500">
                      <Coins className="w-3 h-3" />
                      <span>{recipe.coinCost}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* REACTOR ACTIVE ACTION MODULE (SPANS 7 COLUMNS) */}
        <div className="lg:col-span-7 bg-zinc-950/60 border border-zinc-900 rounded p-6 flex flex-col justify-between items-center text-center min-h-[360px] relative overflow-hidden">
          <div className="absolute inset-0 bg-scanlines opacity-5 pointer-events-none" />

          {isFusing ? (
            /* ACTIVE REACTOR REBURNING */
            <div className="flex-1 flex flex-col justify-center items-center gap-6 py-6 animate-pulse">
              <RefreshCw className="w-12 h-12 text-emerald-400 animate-spin" />
              <div className="flex flex-col gap-1 items-center">
                <span className="text-xs font-black text-emerald-400 tracking-widest uppercase">
                  INTENSIDAD DEL REACTOR EN ACCIÓN
                </span>
                <span className="text-[10px] font-bold text-zinc-500 animate-[bounce_1s_infinite] uppercase">
                  Compilando enlaces moleculares de terminal...
                </span>
              </div>

              {/* Ascii visual scan bar */}
              <div className="font-mono text-[9px] text-emerald-600 max-w-xs border border-zinc-900 bg-black/60 p-2.5 rounded tracking-widest text-left select-none">
                <div>[SISTEMA] MONTAR FRAGMENTOS: OK</div>
                <div>[QUEMADOR] ATOMIC DEPTH_X: 104V</div>
                <div className="text-emerald-400">[MUTACIÓN] ROMPIENDO SEMILLAS DE PROBABILIDAD...</div>
              </div>
            </div>
          ) : fusedResult ? (
            /* FUSION COMPILER RESOLVED RESULT display info */
            <div className="flex-1 flex flex-col justify-center items-center gap-5 py-2 w-full">
              <span className="text-[9px] font-extrabold tracking-widest text-emerald-500 bg-emerald-950/30 border border-emerald-900 rounded px-2 py-0.5 animate-bounce">
                ¡SÍNTESIS COMPLETADA!
              </span>

              <h4 
                className="text-base font-black truncate max-w-full drop-shadow-[0_0_12px_rgba(255,255,255,0.15)] uppercase"
                style={{ color: RARITIES[fusedResult.entity.rarity].textColor }}
              >
                {fusedResult.entity.name}
              </h4>

              {/* ASCII graphics window */}
              <pre className="text-[10px] font-black leading-none select-none p-4 max-w-xs w-full text-center border rounded bg-black/60 shadow-lg"
                   style={{ borderColor: RARITIES[fusedResult.entity.rarity].textColor, color: RARITIES[fusedResult.entity.rarity].textColor }}>
                {fusedResult.entity.ascii}
              </pre>

              <div className="text-[10.5px] text-zinc-400 max-w-sm italic leading-normal px-2">
                &ldquo;{fusedResult.entity.description}&rdquo;
              </div>

              <div className="flex justify-between items-center w-full max-w-xs border-t border-zinc-900 pt-3">
                <span className="text-[9px] text-zinc-550 uppercase">RANGO FORJADO</span>
                <span className="font-extrabold text-[10px] uppercase" style={{ color: RARITIES[fusedResult.entity.rarity].textColor }}>
                  {RARITIES[fusedResult.entity.rarity]?.label || fusedResult.entity.rarity}
                </span>
              </div>
              <div className="flex justify-between items-center w-full max-w-xs text-[10px]">
                <span className="text-zinc-550 uppercase text-[9px]">XP OBTENIDA</span>
                <span className="font-extrabold text-emerald-400">+{selectedRecipe.xpReward} XP</span>
              </div>

              <button
                onClick={() => setFusedResult(null)}
                className="mt-2 px-5 py-2 rounded text-[10px] font-extrabold tracking-widest border border-zinc-800 bg-zinc-900 hover:bg-zinc-950 text-zinc-350 cursor-pointer uppercase transition-colors"
              >
                CERRAR REGISTRO: CONTINUAR
              </button>
            </div>
          ) : (
            /* CONSOLE STANDBY PREPARING DATA */
            <div className="flex-1 flex flex-col justify-between items-center w-full py-2">
              <div className="flex flex-col items-center gap-2">
                <Layers className="w-10 h-10 text-zinc-700 mt-2" />
                <h5 className="text-xs font-bold text-zinc-300 mt-1 uppercase">
                  EN ESPERA... CALIBRANDO MATRIZ DE ENTRADA
                </h5>
                <p className="text-[10px] text-zinc-650 max-w-xs leading-normal">
                  Selecciona una receta de síntesis de la izquierda para calibrar las bobinas de la cámara local.
                </p>
              </div>

              {/* Dynamic visual preview of input -> output */}
              <div className="flex items-center gap-6 my-4 select-none">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded border border-dashed border-zinc-800 flex items-center justify-center font-bold text-zinc-600 text-xs">
                    {selectedRecipe.inputCount}x
                  </div>
                  <span className="text-[8.5px] text-zinc-500 uppercase">{RARITIES[selectedRecipe.sourceRarity]?.label || selectedRecipe.sourceRarity}</span>
                </div>

                <span className="text-lg text-zinc-700 animate-pulse font-bold">&gt;&gt;&gt;</span>

                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded border flex items-center justify-center font-black animate-pulse"
                       style={{ borderColor: RARITIES[selectedRecipe.targetRarity].textColor, color: RARITIES[selectedRecipe.targetRarity].textColor, backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
                    1x
                  </div>
                  <span className="text-[8.5px] uppercase" style={{ color: RARITIES[selectedRecipe.targetRarity].textColor }}>
                    {RARITIES[selectedRecipe.targetRarity]?.label || selectedRecipe.targetRarity}
                  </span>
                </div>
              </div>

              {/* Requirement details checks lists */}
              <div className="w-full max-w-sm border border-zinc-900 bg-black/30 p-3 rounded text-[10px] flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 uppercase">Inventario de Entrada:</span>
                  <span className={currentRarityItems.length >= selectedRecipe.inputCount ? 'text-emerald-400 font-bold' : 'text-rose-500 font-bold'}>
                    {currentRarityItems.length} / {selectedRecipe.inputCount} obtenidos
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 uppercase">Costo de Energía:</span>
                  <span className={stats.coins >= selectedRecipe.coinCost ? 'text-amber-400 font-bold' : 'text-rose-500 font-bold'}>
                    {selectedRecipe.coinCost} Monedas ({stats.coins} disponibles)
                  </span>
                </div>
              </div>

              <button
                onClick={handleStartFusion}
                disabled={!canAfford}
                className={`w-full max-w-sm mt-4 py-3 rounded text-center tracking-widest font-black transition-all border outline-none text-xs uppercase cursor-pointer ${
                  canAfford
                    ? 'border-emerald-500 text-emerald-400 bg-emerald-950/25 hover:bg-emerald-950/40 shadow-[0_0_12px_rgba(52,211,153,0.15)]'
                    : 'border-zinc-800 text-zinc-650 bg-zinc-900/10 cursor-not-allowed'
                }`}
              >
                {canAfford ? 'EJECUTAR CÁMARA DE SÍNTESIS' : 'BOBINAS OFFLINE: MATERIALES INSUFICIENTES'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
