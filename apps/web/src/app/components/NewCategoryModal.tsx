'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { IconX, IconCategory, IconCheck } from '@tabler/icons-react';
import IconPicker from './IconPicker';
import { MenuIconName } from '../menuEditorTypes';
import { Button } from '@/components/ui/button';

interface NewCategoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (label: string, icon: string) => void;
    defaultName?: string;
}

export default function NewCategoryModal({ isOpen, onClose, onConfirm, defaultName = '' }: NewCategoryModalProps) {
    const [label, setLabel] = useState(defaultName);
    const [icon, setIcon] = useState<MenuIconName>('bowl');

    if (!isOpen) return null;

    const handleSubmit = () => {
        if (!label) return;
        onConfirm(label, icon);
        onClose();
        setLabel('');
        setIcon('bowl');
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-zinc-900 border border-zinc-700/50 rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden"
            >
                <div className="flex items-center justify-between p-6 border-b border-zinc-800">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <IconCategory className="text-emerald-500" />
                        Nueva Categoría
                    </h2>
                    <button onClick={onClose} className="p-1 text-zinc-500 hover:text-white">
                        <IconX size={20} />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    {/* Icon and Name in row */}
                    <div className="flex items-start gap-4">
                        <div>
                            <label className="block text-xs font-medium text-zinc-400 mb-1">Ícono</label>
                            <IconPicker
                                value={icon}
                                onChange={setIcon}
                                color="text-emerald-400"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs font-medium text-zinc-400 mb-1">Nombre</label>
                            <input
                                type="text"
                                value={label}
                                onChange={e => setLabel(e.target.value)}
                                placeholder="Ej. Carnes, Lácteos..."
                                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-2.5 text-white focus:border-emerald-500 outline-none"
                                autoFocus
                            />
                        </div>
                    </div>
                </div>

                <div className="p-6 pt-0 flex justify-end gap-3">
                    <Button variant="app-secondary" onClick={onClose}>
                        Cancelar
                    </Button>
                    <Button
                        variant="app-success"
                        onClick={handleSubmit}
                        disabled={!label}
                    >
                        <IconCheck size={16} />
                        Crear Categoría
                    </Button>
                </div>
            </motion.div>
        </div>
    );
}
