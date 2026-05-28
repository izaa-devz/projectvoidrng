/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, DollarSign, Filter, Grid, List, Trash2, Zap, HelpCircle } from 'lucide-react';
import { ObtainedEntity, RarityType } from '../types';
import { RARITIES } from '../data/entities';
import { voidAudio } from '../utils/audio';

interface InventoryPanelProps {
  inventory: ObtainedEntity[];
  onSellEntity: (id: string, value: number) => void;
  onBulkSell: (rarities: RarityType[]) => void;
  sellPriceMultiplier: number;
}

export const InventoryPanel: React.FC<InventoryPanelProps> = ({
  inventory,
  onSellEntity,
  onBulkSell,
  sellPriceMultiplier
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | RarityType>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortOrder, setSortOrder] = useState<'newest' | 'value-high' | 'value-low' | 'rarity-high'>('newest');

  const handleSell = (item: ObtainedEntity) => {
    voidAudio.playClick();
    onSellEntity(item.id, item.value);
  };

  const handleBulkSellClick = (tier: 'common' | 'rare' | 'epic') => {
    voidAudio.playClick();
    if (confirm(`¿Estás seguro de que deseas vender TODAS las entidades de rareza ${tier.toUpperCase()}?`)) {
      onBulkSell([tier]);
    }
  };

  const handleBulkSellDuplicates = () => {
    voidAudio.playClick();
    // Bulk resell logic for duplicates
    // We determine duplicates by matching names. We keep the newest or oldest one and sell the rest.
    const counts: Record<string, number> = {};
    const toSell: ObtainedEntity[] = [];

    // Let's sweep inventory to mark duplicates
    inventory.forEach((item) => {
      if (!counts[item.name]) {
        counts[item.name] = 1;
      } else {
        counts[item.name]++;
        toSell.push(item);
      }
    });

    if (toSell.length === 0) {
      alert('¡No se encontraron entidades duplicadas! Todas tus unidades en el inventario son únicas.');
      return;
    }

    const totalResaleValue = toSell.reduce((sum, item) => sum + item.value, 0);

    if (confirm(`Se encontraron ${toSell.length} entidades duplicadas. Su valor de liquidación total es de +${totalResaleValue} Monedas. ¿Proceder con la venta masiva?`)) {
      toSell.forEach((item) => {
        onSellEntity(item.id, item.value);
      });
      addNotification(`Se vendieron ${toSell.length} duplicados por +${totalResaleValue} Monedas.`);
    }
  };

  const [notification, setNotification] = useState('');
  const addNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3000);
  };

  // Filter and process list
  const filteredInventory = inventory.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = selectedFilter === 'all' ? true : item.rarity === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  // Sort list
  const sortedInventory = [...filteredInventory].sort((a, b) => {
    switch (sortOrder) {
      case 'value-high':
        return b.value - a.value;
      case 'value-low':
        return a.value - b.value;
      case 'rarity-high':
        const priority: Record<RarityType, number> = {
          common: 0,
          rare: 1,
          epic: 2,
          legendary: 3,
          mythic: 4,
          divine: 5,
          glitched: 6
        };
        return priority[b.rarity] - priority[a.rarity];
      case 'newest':
      default:
        return new Date(b.rolledAt).getTime() - new Date(a.rolledAt).getTime();
    }
  });

  const getRarityBadgeStyle = (rarity: RarityType) => {
    const config = RARITIES[rarity];
    return {
      border: config.color,
      textColor: config.textColor,
    };
  };

  const totalValue = inventory.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="flex flex-col gap-6 w-full z-10" id="inventory-container">
      {/* HUD Bar details */}
      <div className="bg-zinc-950 border border-zinc-900 rounded p-4 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between font-mono">
        <div className="flex flex-col">
          <span className="text-[10px] text-zinc-500 uppercase">CAPACIDAD DE INVENTARIO</span>
          <span className="text-sm font-bold text-emerald-400">
            {inventory.length} COORDENADAS DESBLOQUEADAS
          </span>
        </div>

        <div className="flex flex-col">
          <span className="text-[10px] text-zinc-500 uppercase">VALOR TOTAL DE LIQUIDACIÓN</span>
          <span className="text-sm font-bold text-amber-400">
            {totalValue.toLocaleString()} Monedas
          </span>
        </div>

        {/* Bulk action buttons */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleBulkSellClick('common')}
            disabled={!inventory.some((i) => i.rarity === 'common')}
            className="px-3 py-1.5 rounded border border-zinc-800 bg-zinc-900 hover:bg-zinc-950 hover:text-rose-500 disabled:opacity-30 disabled:text-zinc-600 disabled:bg-transparent text-[10px] uppercase font-bold cursor-pointer transition-colors"
          >
            Desechar Comunes
          </button>
          <button
            onClick={() => handleBulkSellClick('rare')}
            disabled={!inventory.some((i) => i.rarity === 'rare')}
            className="px-3 py-1.5 rounded border border-zinc-800 bg-zinc-900 hover:bg-zinc-950 hover:text-rose-500 disabled:opacity-30 disabled:text-zinc-600 disabled:bg-transparent text-[10px] uppercase font-bold cursor-pointer transition-colors"
          >
            Vender Raros
          </button>
          <button
            onClick={handleBulkSellDuplicates}
            disabled={inventory.length <= 1}
            className="px-3 py-1.5 rounded border border-cyan-800 bg-cyan-950/20 text-cyan-400 hover:bg-cyan-950/50 disabled:opacity-30 disabled:text-zinc-600 disabled:bg-transparent text-[10px] uppercase font-bold cursor-pointer transition-colors"
          >
            Vender Duplicados
          </button>
        </div>
      </div>

      {notification && (
        <div className="bg-emerald-950/40 border-l-4 border-emerald-500 text-emerald-400 p-3 rounded text-xs font-mono animate-pulse">
          &gt; {notification}
        </div>
      )}

      {/* Toolbar filters and searches */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center font-mono">
        {/* Search Input */}
        <div className="relative w-full lg:w-72">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Buscar señal cosechada..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-4 py-2 w-full bg-zinc-950 border border-zinc-800 rounded text-xs text-zinc-300 focus:outline-none focus:border-emerald-500 placeholder-zinc-600 focus:shadow-[0_0_8px_rgba(52,211,153,0.1)]"
          />
        </div>

        {/* Filters bar */}
        <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto">
          <Filter className="w-3.5 h-3.5 text-zinc-500 mr-2" />
          {['all', 'common', 'rare', 'epic', 'legendary', 'mythic', 'divine', 'glitched'].map((filter) => (
            <button
              key={filter}
              onClick={() => {
                voidAudio.playClick();
                setSelectedFilter(filter as any);
              }}
              className={`px-2.5 py-1 text-[9px] uppercase font-bold rounded border transition-all cursor-pointer ${
                selectedFilter === filter
                  ? 'border-emerald-500 bg-emerald-950/30 text-emerald-400 font-extrabold'
                  : 'border-zinc-800 text-zinc-500 hover:text-zinc-300 bg-zinc-950/30'
              }`}
            >
              {filter === 'all' ? 'TODOS' : RARITIES[filter as RarityType]?.label || filter}
            </button>
          ))}
        </div>

        {/* View adjustments */}
        <div className="flex items-center gap-2">
          <select
            value={sortOrder}
            onChange={(e) => {
              voidAudio.playClick();
              setSortOrder(e.target.value as any);
            }}
            className="bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1.5 text-[10px] text-zinc-400 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="newest">Cosecha Reciente</option>
            <option value="value-high">Reventa: Mayor a Menor</option>
            <option value="value-low">Reventa: Menor a Mayor</option>
            <option value="rarity-high">Rareza: Mayor a Menor</option>
          </select>

          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded border cursor-pointer ${viewMode === 'grid' ? 'border-emerald-500 text-emerald-400 bg-emerald-950/20' : 'border-zinc-800 text-zinc-500'}`}
          >
            <Grid className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded border cursor-pointer ${viewMode === 'list' ? 'border-emerald-500 text-emerald-400 bg-emerald-950/20' : 'border-zinc-800 text-zinc-500'}`}
          >
            <List className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {sortedInventory.length === 0 ? (
        <div className="border border-zinc-900 rounded-lg p-16 text-center font-mono text-zinc-650 flex flex-col items-center gap-2 max-w-lg mx-auto w-full">
          <HelpCircle className="w-8 h-8 text-zinc-650 mb-1" />
          <div className="text-xs uppercase font-extrabold tracking-wider text-zinc-500">Inventario Agotado</div>
          <p className="text-[10px] text-zinc-600">
            Ninguna señal coincide con la telemetría especificada. Inicia una extracción del vacío para adquirir ítems.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid list */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedInventory.map((item) => {
            const styles = getRarityBadgeStyle(item.rarity);
            return (
              <div
                key={item.id}
                className={`border rounded bg-zinc-950/60 p-4 font-mono flex flex-col justify-between items-stretch shadow-md transition-all relative overflow-hidden group hover:scale-[1.01] ${styles.border}`}
              >
                <div className="absolute inset-0 bg-scanlines opacity-5 pointer-events-none" />

                {/* Header card */}
                <div className="flex justify-between items-start gap-2 border-b border-zinc-900 pb-2 mb-3">
                  <div className="flex flex-col">
                    <span 
                      className="text-[9px] uppercase font-extrabold tracking-widest"
                      style={{ color: styles.textColor }}
                    >
                      {item.rarity}
                    </span>
                    <h4 className="text-xs font-bold text-zinc-200 mt-0.5 truncate max-w-[130px] group-hover:text-white">
                      {item.name}
                    </h4>
                  </div>
                  
                  {/* Timestamp */}
                  <span className="text-[8px] text-zinc-600 self-center">
                    {new Date(item.rolledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>

                {/* Small ASCII box */}
                <pre className="text-[9px] font-bold leading-normal select-none py-2 text-center border border-zinc-900 rounded bg-black/40 min-h-[60px] flex items-center justify-center mb-4 text-zinc-300 font-mono">
                  {item.ascii}
                </pre>

                {/* Value tag */}
                <div className="flex justify-between items-center mt-auto pt-2 border-t border-zinc-900">
                  <div className="flex flex-col">
                    <span className="text-[7px] text-zinc-500 uppercase">VALOR LÍQUIDO</span>
                    <span className="text-xs font-semibold text-amber-400 flex items-center">
                      {item.value} <span className="text-[8px] text-zinc-500 ml-0.5 font-normal">Monedas</span>
                    </span>
                  </div>

                  <button
                    onClick={() => handleSell(item)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded border border-amber-500 bg-amber-950/10 hover:bg-amber-950/30 text-amber-400 hover:text-amber-300 text-[10px] font-bold cursor-pointer transition-all"
                  >
                    <DollarSign className="w-3 h-3" />
                    VENDER
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List mode table */
        <div className="border border-zinc-850 rounded bg-zinc-950/60 overflow-x-auto font-mono text-xs">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-zinc-900 text-[9px] uppercase bg-zinc-950 text-zinc-500 font-semibold">
                <th className="py-3 px-4">Metadatos de Entidad</th>
                <th className="py-3 px-4">Rango de Rareza</th>
                <th className="py-3 px-4 text-center">Signo Visual</th>
                <th className="py-3 px-4">Hora de Adquisición</th>
                <th className="py-3 px-4 text-right">Valor (Monedas)</th>
                <th className="py-3 px-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {sortedInventory.map((item) => {
                const styles = getRarityBadgeStyle(item.rarity);
                return (
                  <tr key={item.id} className="hover:bg-zinc-900/30 transition-colors group">
                    <td className="py-2.5 px-4 font-bold text-zinc-200">{item.name}</td>
                    <td className="py-2.5 px-4 font-semibold uppercase text-[9px] tracking-wider" style={{ color: styles.textColor }}>
                      {RARITIES[item.rarity]?.label || item.rarity}
                    </td>
                    <td className="py-2.5 px-4 text-center font-mono">
                      <code className="text-[8px] bg-black/50 border border-zinc-950 px-1 py-0.5 rounded text-zinc-400">
                        {item.ascii.replace(/\n/g, ' ')}
                      </code>
                    </td>
                    <td className="py-2.5 px-4 text-zinc-500 text-[10px]">
                      {new Date(item.rolledAt).toLocaleDateString()} {new Date(item.rolledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-2.5 px-4 text-right font-bold text-amber-400">{item.value}</td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        onClick={() => handleSell(item)}
                        className="px-2.5 py-1 text-[9px] font-bold border border-amber-500 rounded text-amber-400 hover:bg-amber-950/20 hover:text-amber-300 cursor-pointer transition-all"
                      >
                        VENDER
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
