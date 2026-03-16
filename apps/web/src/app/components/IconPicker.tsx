'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import {
    IconBurger, IconPizza, IconCoffee, IconCup, IconBottle, IconBeer, IconMilk,
    IconMeat, IconFish, IconEgg, IconCheese, IconBread, IconCarrot, IconLemon, IconMushroom, IconPepper,
    IconCake, IconIceCream, IconCandy, IconLollipop, IconCookie,
    IconChefHat, IconGrill, IconFlame, IconSoup, IconSalad, IconBowl, IconToolsKitchen2,
    IconApple, IconCherry,
    IconGlassCocktail,
} from '@tabler/icons-react';
import { MenuIconName, MENU_ICON_SECTIONS } from '../menuEditorTypes';

// Icon component mapping
const ICON_COMPONENTS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
    'burger': IconBurger,
    'pizza': IconPizza,
    'cookie': IconCookie,
    'coffee': IconCoffee,
    'cup': IconCup,
    'bottle': IconBottle,
    'beer': IconBeer,
    'milk': IconMilk,
    'glass-cocktail': IconGlassCocktail,
    'meat': IconMeat,
    'fish': IconFish,
    'egg': IconEgg,
    'cheese': IconCheese,
    'bread': IconBread,
    'carrot': IconCarrot,
    'lemon': IconLemon,
    'mushroom': IconMushroom,
    'pepper': IconPepper,
    'cake': IconCake,
    'ice-cream': IconIceCream,
    'candy': IconCandy,
    'lollipop': IconLollipop,
    'chef-hat': IconChefHat,
    'grill': IconGrill,
    'flame': IconFlame,
    'tools-kitchen': IconToolsKitchen2,
    'soup': IconSoup,
    'salad': IconSalad,
    'bowl': IconBowl,
    'apple': IconApple,
    'cherry': IconCherry,
};

interface IconPickerProps {
    value: MenuIconName;
    onChange: (icon: MenuIconName) => void;
    color?: string;
}

export function getIconComponent(iconName: MenuIconName) {
    return ICON_COMPONENTS[iconName] || IconBowl;
}

export default function IconPicker({ value, onChange, color = 'text-white' }: IconPickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const SelectedIcon = getIconComponent(value);

    return (
        <div className="relative">
            {/* Trigger */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={clsx(
                    "w-12 h-12 rounded-xl border-2 border-zinc-700 bg-zinc-800 flex items-center justify-center",
                    "hover:border-zinc-600 transition-colors",
                    color
                )}
            >
                <SelectedIcon size={24} />
            </button>

            {/* Modal */}
            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-[90] bg-black/50"
                        onClick={() => setIsOpen(false)}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[100] w-96 max-h-[80vh] overflow-y-auto bg-zinc-900 border border-zinc-700 rounded-xl p-4 shadow-2xl"
                    >
                        <p className="text-sm text-white mb-4 font-bold">Elige un icono</p>

                        {Object.entries(MENU_ICON_SECTIONS).map(([sectionName, icons]) => (
                            <div key={sectionName} className="mb-4">
                                <p className="text-xs text-zinc-500 mb-2 font-medium">{sectionName}</p>
                                <div className="grid grid-cols-6 gap-2">
                                    {icons.map(iconName => {
                                        const IconComp = ICON_COMPONENTS[iconName] || IconBowl;
                                        return (
                                            <button
                                                key={iconName}
                                                onClick={() => {
                                                    onChange(iconName as MenuIconName);
                                                    setIsOpen(false);
                                                }}
                                                className={clsx(
                                                    "w-10 h-10 rounded-lg flex items-center justify-center transition-colors",
                                                    value === iconName
                                                        ? "bg-red-500 text-white"
                                                        : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white"
                                                )}
                                                title={iconName}
                                            >
                                                <IconComp size={20} />
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </motion.div>
                </>
            )}
        </div>
    );
}
