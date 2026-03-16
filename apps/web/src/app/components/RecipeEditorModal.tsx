'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { IconX, IconChefHat, IconPlus, IconTrash, IconSearch } from '@tabler/icons-react';
import { RecipeIngredient, InventoryItem } from '../inventoryTypes';
import clsx from 'clsx';

interface RecipeEditorModalProps {
    isOpen: boolean;
    onClose: () => void;
    productName: string;
    existingIngredients: InventoryItem[]; // Raw materials available
    currentRecipe: RecipeIngredient[];
    onSave: (newRecipe: RecipeIngredient[]) => void;
}

export default function RecipeEditorModal({ isOpen, onClose, productName, existingIngredients, currentRecipe, onSave }: RecipeEditorModalProps) {
    const [recipe, setRecipe] = useState<RecipeIngredient[]>(currentRecipe || []);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedIngId, setSelectedIngId] = useState('');
    const [quantity, setQuantity] = useState('');

    useEffect(() => {
        setRecipe(currentRecipe || []);
    }, [currentRecipe, isOpen]);

    if (!isOpen) return null;

    const handleAdd = () => {
        if (!selectedIngId || !quantity) return;
        const ing = existingIngredients.find(i => i.id === selectedIngId);
        if (!ing) return;

        setRecipe(prev => [...prev, {
            itemId: selectedIngId,
            quantity: parseFloat(quantity),
            unit: ing.unit
        }]);
        setSelectedIngId('');
        setQuantity('');
        setSearchTerm('');
    };

    const handleRemove = (index: number) => {
        setRecipe(prev => prev.filter((_, i) => i !== index));
    };

    const filteredIngredients = existingIngredients.filter(i =>
        i.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-zinc-900 border border-zinc-700/50 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
                <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/50">
                    <div>
                        <div className="flex items-center gap-2 text-purple-400 mb-1">
                            <IconChefHat size={20} />
                            <span className="text-xs font-bold uppercase tracking-wider">Configurar Receta</span>
                        </div>
                        <h2 className="text-xl font-bold text-white">{productName}</h2>
                    </div>
                    <button onClick={onClose} className="text-zinc-500 hover:text-white"><IconX /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Current Recipe List */}
                    <div className="space-y-3">
                        <label className="text-sm font-medium text-zinc-400">Ingredientes Actuales ({recipe.length})</label>
                        {recipe.length === 0 ? (
                            <div className="p-8 text-center border-2 border-dashed border-zinc-800 rounded-xl bg-zinc-900/50">
                                <p className="text-zinc-500 text-sm">Este producto no tiene ingredientes definidos.</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {recipe.map((r, idx) => {
                                    const item = existingIngredients.find(i => i.id === r.itemId);
                                    return (
                                        <div key={idx} className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800 rounded-xl">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-500">
                                                    {(idx + 1).toString().padStart(2, '0')}
                                                </div>
                                                <div>
                                                    <p className="text-zinc-200 font-medium text-sm">{item?.name || 'Item desconcido'}</p>
                                                    <p className="text-xs text-zinc-500 capitalize">{item?.category || 'General'}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="text-emerald-400 font-bold text-sm bg-emerald-400/10 px-2 py-1 rounded-md">
                                                    {r.quantity} <span className="text-xs font-normal">{r.unit}</span>
                                                </span>
                                                <button onClick={() => handleRemove(idx)} className="text-zinc-600 hover:text-red-400">
                                                    <IconTrash size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    {/* Add New Ingredient */}
                    <div className="space-y-3 pt-6 border-t border-zinc-800">
                        <label className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                            <IconPlus size={16} className="text-emerald-500" />
                            Añadir Ingrediente
                        </label>

                        <div className="grid grid-cols-1 gap-3">
                            <div className="relative">
                                <IconSearch className="absolute left-3 top-2.5 text-zinc-500" size={16} />
                                <input
                                    type="text"
                                    placeholder="Buscar insumo (ej. Carne, Tortilla)..."
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                    className="w-full bg-zinc-800/50 border border-zinc-700 rounded-xl pl-9 p-2.5 text-sm text-white focus:border-emerald-500 outline-none"
                                />
                            </div>

                            {searchTerm && (
                                <div className="max-h-32 overflow-y-auto bg-zinc-900 border border-zinc-800 rounded-xl divide-y divide-zinc-800/50">
                                    {filteredIngredients.map(item => (
                                        <button
                                            key={item.id}
                                            onClick={() => {
                                                setSelectedIngId(item.id);
                                                setSearchTerm(item.name); // Set name to search box
                                            }}
                                            className="w-full text-left p-2.5 hover:bg-zinc-800 text-sm flex justify-between group"
                                        >
                                            <span className="text-zinc-300 group-hover:text-white">{item.name}</span>
                                            <span className="text-xs text-zinc-500">{item.unit}</span>
                                        </button>
                                    ))}
                                </div>
                            )}

                            {selectedIngId && (
                                <div className="flex gap-2 animate-in fade-in slide-in-from-top-2">
                                    <div className="flex-1 bg-zinc-800 rounded-xl p-2.5 text-sm text-emerald-400 border border-emerald-500/30 flex justify-between items-center">
                                        <span>{existingIngredients.find(i => i.id === selectedIngId)?.name}</span>
                                        <button onClick={() => setSelectedIngId('')}><IconX size={14} /></button>
                                    </div>
                                    <input
                                        type="number"
                                        placeholder="Cantidad"
                                        value={quantity}
                                        onChange={e => setQuantity(e.target.value)}
                                        className="w-24 bg-zinc-800 border border-zinc-700 rounded-xl p-2.5 text-sm text-white focus:border-emerald-500 outline-none"
                                    />
                                    <button
                                        onClick={handleAdd}
                                        className="p-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl transition-colors"
                                    >
                                        <IconPlus size={20} />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="p-6 border-t border-zinc-800 flex justify-end gap-3 bg-zinc-950/30">
                    <button onClick={onClose} className="px-5 py-2.5 rounded-xl text-zinc-400 hover:bg-zinc-900 transition-colors font-medium text-sm">Cancelar</button>
                    <button
                        onClick={() => { onSave(recipe); onClose(); }}
                        className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm shadow-lg shadow-purple-900/20"
                    >
                        Guardar Receta
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
