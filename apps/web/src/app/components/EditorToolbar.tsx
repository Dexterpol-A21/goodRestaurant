'use client';

import { useState } from 'react';
import {
    IconCircle,
    IconRectangle,
    IconLayoutDistributeHorizontal,
    IconDoor,
    IconStairs,
    IconBath,
    IconToolsKitchen2,
    IconServer,
    IconCashRegister,
    IconSofa,
    IconTrash,
    IconChevronDown
} from '@tabler/icons-react';
import { ElementType, ElementCategory, ELEMENT_CATEGORIES, ELEMENT_LABELS } from '../types';
import clsx from 'clsx';

interface EditorToolbarProps {
    onAddElement: (type: ElementType) => void;
    onDeleteSelected: () => void;
    hasSelection: boolean;
}

// Icon mapping for each element type
const ELEMENT_ICONS: Record<ElementType, React.ComponentType<{ size?: number; stroke?: number }>> = {
    'table-round': IconCircle,
    'table-rect': IconRectangle,
    'table-bar': IconLayoutDistributeHorizontal,
    'entrance': IconDoor,
    'stairs': IconStairs,
    'bathroom': IconBath,
    'kitchen': IconToolsKitchen2,
    'service-station': IconServer,
    'pos': IconCashRegister,
    'waiting-area': IconSofa,
};

// Category icons
const CATEGORY_ICONS: Record<ElementCategory, React.ComponentType<{ size?: number; stroke?: number }>> = {
    'tables': IconCircle,
    'structure': IconDoor,
    'service': IconToolsKitchen2,
};

export default function EditorToolbar({ onAddElement, onDeleteSelected, hasSelection }: EditorToolbarProps) {
    const [activeCategory, setActiveCategory] = useState<ElementCategory | null>(null);

    const toggleCategory = (category: ElementCategory) => {
        setActiveCategory(prev => prev === category ? null : category);
    };

    return (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20">
            {/* Main toolbar */}
            <div className="flex items-center gap-2 px-4 py-3 bg-zinc-900/90 backdrop-blur-md border border-zinc-700/50 rounded-2xl shadow-2xl shadow-black/50">
                {/* Category buttons */}
                {ELEMENT_CATEGORIES.map((category) => {
                    const CategoryIcon = CATEGORY_ICONS[category.id];
                    const isActive = activeCategory === category.id;

                    return (
                        <div key={category.id} className="relative">
                            <button
                                onClick={() => toggleCategory(category.id)}
                                className={clsx(
                                    "flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-200",
                                    isActive
                                        ? "bg-red-500/20 text-red-400 border border-red-500/50"
                                        : "text-zinc-400 hover:text-white hover:bg-zinc-800 border border-transparent"
                                )}
                            >
                                <CategoryIcon size={20} stroke={1.5} />
                                <span className="text-sm font-medium">{category.label}</span>
                                <IconChevronDown
                                    size={14}
                                    className={clsx(
                                        "transition-transform",
                                        isActive && "rotate-180"
                                    )}
                                />
                            </button>

                            {/* Submenu */}
                            {isActive && (
                                <div className="absolute bottom-full left-0 mb-2 bg-zinc-900/95 backdrop-blur-md border border-zinc-700/50 rounded-xl shadow-2xl overflow-hidden min-w-[180px]">
                                    {category.types.map((type) => {
                                        const Icon = ELEMENT_ICONS[type];
                                        return (
                                            <button
                                                key={type}
                                                onClick={() => {
                                                    onAddElement(type);
                                                    setActiveCategory(null);
                                                }}
                                                className="w-full flex items-center gap-3 px-4 py-2.5 text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
                                            >
                                                <Icon size={18} stroke={1.5} />
                                                <span className="text-sm">{ELEMENT_LABELS[type]}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}

                {/* Separator */}
                <div className="w-px h-8 bg-zinc-700/50 mx-1" />

                {/* Delete button */}
                <button
                    onClick={onDeleteSelected}
                    disabled={!hasSelection}
                    className={clsx(
                        "flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-200",
                        hasSelection
                            ? "text-red-400 hover:text-red-300 hover:bg-red-500/20"
                            : "text-zinc-600 cursor-not-allowed"
                    )}
                    title="Eliminar selección"
                >
                    <IconTrash size={18} stroke={1.5} />
                </button>
            </div>

            {/* Click outside to close */}
            {activeCategory && (
                <div
                    className="fixed inset-0 z-[-1]"
                    onClick={() => setActiveCategory(null)}
                />
            )}
        </div>
    );
}
