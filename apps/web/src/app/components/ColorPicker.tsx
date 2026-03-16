'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import { MenuColorName, MENU_COLORS, COLOR_CLASSES } from '../menuEditorTypes';

interface ColorPickerProps {
    value: MenuColorName;
    onChange: (color: MenuColorName) => void;
}

export default function ColorPicker({ value, onChange }: ColorPickerProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative">
            {/* Trigger */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={clsx(
                    "w-12 h-12 rounded-xl border-2 border-zinc-700 flex items-center justify-center",
                    "hover:border-zinc-600 transition-colors",
                    COLOR_CLASSES[value].bg
                )}
            />

            {/* Dropdown */}
            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-[90] bg-black/50"
                        onClick={() => setIsOpen(false)}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[100] w-56 bg-zinc-900 border border-zinc-700 rounded-xl p-4 shadow-2xl"
                    >
                        <p className="text-sm text-zinc-400 mb-3 font-medium">Elige un color</p>
                        <div className="grid grid-cols-4 gap-3">
                            {MENU_COLORS.map(colorName => (
                                <button
                                    key={colorName}
                                    onClick={() => {
                                        onChange(colorName);
                                        setIsOpen(false);
                                    }}
                                    className={clsx(
                                        "w-10 h-10 rounded-lg transition-all",
                                        COLOR_CLASSES[colorName].bg,
                                        value === colorName
                                            ? "ring-2 ring-white ring-offset-2 ring-offset-zinc-900 scale-110"
                                            : "hover:scale-105"
                                    )}
                                />
                            ))}
                        </div>
                    </motion.div>
                </>
            )}
        </div>
    );
}
