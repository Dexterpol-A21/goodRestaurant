'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IconX, IconSearch, IconPlus, IconTruck, IconCheck } from '@tabler/icons-react';
import { InventoryItem } from '../inventoryTypes';
import clsx from 'clsx';

interface QuickRestockModalProps {
    isOpen: boolean;
    onClose: () => void;
    items: InventoryItem[];
    onConfirmRestock: (updates: { itemId: string; quantity: number }[]) => void;
}

export default function QuickRestockModal({ isOpen, onClose, items, onConfirmRestock }: QuickRestockModalProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedItems, setSelectedItems] = useState<Map<string, number>>(new Map());

    // Derived search results (exclude already selected items)
    const searchResults = useMemo(() => {
        if (!searchQuery) return [];
        return items
            .filter(item =>
                !selectedItems.has(item.id) &&
                item.name.toLowerCase().includes(searchQuery.toLowerCase())
            )
            .slice(0, 5); // Limit results
    }, [items, searchQuery, selectedItems]);

    const handleAddItem = (item: InventoryItem) => {
        const newMap = new Map(selectedItems);
        newMap.set(item.id, 0); // Start with 0 or default package size logic
        setSelectedItems(newMap);
        setSearchQuery(''); // Clear search
    };

    const handleRemoveItem = (itemId: string) => {
        const newMap = new Map(selectedItems);
        newMap.delete(itemId);
        setSelectedItems(newMap);
    };

    const handleQuantityChange = (itemId: string, val: string) => {
        const num = parseFloat(val);
        const newMap = new Map(selectedItems);
        newMap.set(itemId, isNaN(num) ? 0 : num);
        setSelectedItems(newMap);
    };

    const handleConfirm = () => {
        const updates = Array.from(selectedItems.entries()).map(([itemId, quantity]) => ({
            itemId,
            quantity
        }));
        onConfirmRestock(updates);
        setSelectedItems(new Map()); // Reset
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-zinc-900 border border-zinc-700/50 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl"
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-zinc-800">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                            <IconTruck size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Recepción Rápida</h2>
                            <p className="text-sm text-zinc-400">Ingresa la mercancía que acaba de llegar</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-zinc-500 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors">
                        <IconX size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Search Section */}
                    <div className="relative z-20">
                        <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 block">
                            Agregar Productos
                        </label>
                        <div className="relative">
                            <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                            <input
                                type="text"
                                placeholder="Escribe para buscar (ej. Limones)..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-zinc-800 border-2 border-zinc-700 focus:border-emerald-500 rounded-xl pl-10 pr-4 py-3 text-white outline-none transition-colors"
                                autoFocus
                            />
                        </div>

                        {/* Search Results Dropdown */}
                        {searchResults.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-800 border border-zinc-600 rounded-xl overflow-hidden shadow-xl z-50">
                                {searchResults.map(item => (
                                    <button
                                        key={item.id}
                                        onClick={() => handleAddItem(item)}
                                        className="w-full flex items-center justify-between px-4 py-3 hover:bg-zinc-700 text-left transition-colors group"
                                    >
                                        <span className="font-medium text-zinc-200">{item.name}</span>
                                        <span className="text-xs text-zinc-500 group-hover:text-emerald-400 flex items-center gap-1">
                                            Agregar <IconPlus size={14} />
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Pending List */}
                    <div className="space-y-3">
                        <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
                            Lista de Entrada ({selectedItems.size})
                        </label>

                        {selectedItems.size === 0 ? (
                            <div className="border-2 border-dashed border-zinc-800 rounded-xl p-8 text-center text-zinc-500">
                                <p>No hay productos en la lista aún.</p>
                                <p className="text-xs opacity-60 mt-1">Busca arriba para agregar.</p>
                            </div>
                        ) : (
                            <div className="grid gap-3">
                                {Array.from(selectedItems.keys()).map(itemId => {
                                    const item = items.find(i => i.id === itemId);
                                    if (!item) return null;

                                    return (
                                        <div key={itemId} className="flex items-center gap-4 bg-zinc-800/50 p-3 rounded-xl border border-zinc-700/50">
                                            <div className="flex-1">
                                                <p className="font-bold text-white">{item.name}</p>
                                                <p className="text-xs text-zinc-500">Actual: {item.currentStock} {item.unit}</p>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.1"
                                                    placeholder="0"
                                                    value={selectedItems.get(itemId) || ''}
                                                    onChange={(e) => handleQuantityChange(itemId, e.target.value)}
                                                    className="w-24 bg-zinc-900 border border-zinc-600 rounded-lg px-2 py-2 text-right text-white font-mono font-bold focus:border-emerald-500 outline-none"
                                                />
                                                <span className="text-sm text-zinc-400 w-8">{item.unit}</span>
                                            </div>

                                            <button
                                                onClick={() => handleRemoveItem(itemId)}
                                                className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                                            >
                                                <IconX size={18} />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-zinc-800 bg-zinc-900/50 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-6 py-3 rounded-xl font-medium text-zinc-400 hover:bg-zinc-800 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleConfirm}
                        disabled={selectedItems.size === 0}
                        className="px-6 py-3 rounded-xl font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-900/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all active:scale-95"
                    >
                        <IconCheck size={20} />
                        Confirmar Entrada
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
