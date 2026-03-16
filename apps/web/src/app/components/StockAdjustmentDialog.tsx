'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { IconX, IconCheck, IconArrowUpRight, IconArrowDownRight, IconEdit, IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { InventoryItem } from '../inventoryTypes';
import { Button } from '@/components/ui/button';
import clsx from 'clsx';

type AdjustmentType = 'add' | 'remove' | 'set';

interface StockAdjustmentDialogProps {
    isOpen: boolean;
    onClose: () => void;
    item: InventoryItem;
    onConfirm: (itemId: string, newStock: number, reason: string) => void;
}

export default function StockAdjustmentDialog({ isOpen, onClose, item, onConfirm }: StockAdjustmentDialogProps) {
    const [type, setType] = useState<AdjustmentType>('add');
    const [amount, setAmount] = useState('');
    const [reason, setReason] = useState('');

    const handleConfirm = () => {
        const val = parseFloat(amount);
        if (isNaN(val)) return;

        let newStock = item.currentStock;
        if (type === 'add') newStock += val;
        else if (type === 'remove') newStock -= val;
        else if (type === 'set') newStock = val;

        // Prevent negative stock
        if (newStock < 0) newStock = 0;

        onConfirm(item.id, newStock, reason);
        onClose();
        setAmount('');
        setReason('');
        setType('add');
    };

    const adjustAmount = (delta: number) => {
        const current = parseFloat(amount) || 0;
        const newVal = Math.max(0, current + delta);
        // Round to 2 decimals to avoid floating point errors
        setAmount(String(Math.round(newVal * 100) / 100));
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-zinc-900 border border-zinc-700/50 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
            >
                {/* Header */}
                <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-800/50">
                    <div>
                        <h3 className="font-bold text-white text-lg">Ajustar Stock</h3>
                        <p className="text-zinc-400 text-sm">{item.name}</p>
                    </div>
                    <button onClick={onClose} className="p-1.5 hover:bg-zinc-700 rounded-lg text-zinc-500 hover:text-white transition-colors">
                        <IconX size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-6">

                    {/* Type Selector */}
                    <div className="grid grid-cols-3 gap-2 bg-zinc-950 p-1 rounded-xl">
                        {[
                            { id: 'add', label: 'Entrada', icon: IconArrowUpRight, color: 'text-emerald-400' },
                            { id: 'remove', label: 'Salida', icon: IconArrowDownRight, color: 'text-red-400' },
                            { id: 'set', label: 'Corregir', icon: IconEdit, color: 'text-blue-400' }
                        ].map(opt => (
                            <button
                                key={opt.id}
                                onClick={() => setType(opt.id as AdjustmentType)}
                                className={clsx(
                                    "flex flex-col items-center gap-1 py-2 rounded-lg text-sm font-medium transition-all",
                                    type === opt.id
                                        ? "bg-zinc-800 text-white shadow-sm"
                                        : "text-zinc-500 hover:text-zinc-300"
                                )}
                            >
                                <opt.icon size={18} className={type === opt.id ? opt.color : ''} />
                                {opt.label}
                            </button>
                        ))}
                    </div>

                    {/* Amount Input */}
                    <div>
                        <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                            {type === 'set' ? 'Nuevo Stock Total' : 'Cantidad'}
                        </label>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => adjustAmount(-1)}
                                className="p-3 rounded-xl bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 hover:border-zinc-600 hover:text-white text-zinc-400 transition-all active:scale-95"
                            >
                                <IconChevronLeft size={24} />
                            </button>

                            <div className="relative flex-1">
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="0.00"
                                    className="w-full bg-zinc-800 border-2 border-zinc-700 focus:border-emerald-500 rounded-xl px-4 py-3 text-2xl font-bold text-white outline-none transition-colors text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                    autoFocus
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 font-medium pointer-events-none">
                                    {item.unit}
                                </span>
                            </div>

                            <button
                                onClick={() => adjustAmount(1)}
                                className="p-3 rounded-xl bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 hover:border-zinc-600 hover:text-white text-zinc-400 transition-all active:scale-95"
                            >
                                <IconChevronRight size={24} />
                            </button>
                        </div>
                        {type !== 'set' && (
                            <p className="text-xs text-zinc-500 mt-2 text-right">
                                Resultante: <span className="text-white font-bold">
                                    {type === 'add'
                                        ? (item.currentStock + (parseFloat(amount) || 0))
                                        : Math.max(0, item.currentStock - (parseFloat(amount) || 0))
                                    } {item.unit}
                                </span>
                            </p>
                        )}
                    </div>

                    {/* Reason Input */}
                    <div>
                        <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                            Motivo
                        </label>
                        <input
                            type="text"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Ej. Compra, Merma, Conteo físico..."
                            className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-white focus:border-zinc-500 outline-none transition-colors"
                        />
                    </div>

                </div>

                {/* Footer */}
                <div className="p-4 border-t border-zinc-800 bg-zinc-800/30 flex justify-end gap-3">
                    <Button
                        variant="app-secondary"
                        onClick={onClose}
                    >
                        Cancelar
                    </Button>
                    <Button
                        variant="app-success"
                        onClick={handleConfirm}
                        disabled={!amount}
                    >
                        <IconCheck size={18} />
                        Guardar
                    </Button>
                </div>
            </motion.div>
        </div>
    );
}
