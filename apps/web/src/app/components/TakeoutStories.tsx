'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { IconClock, IconPlus, IconPaperBag, IconMotorbike } from '@tabler/icons-react';
import clsx from 'clsx';
import { TakeoutOrder } from '../types';

interface TakeoutStoriesProps {
    orders: TakeoutOrder[];
    onOrderClick: (order: TakeoutOrder) => void;
    onAddNew?: () => void;
    urgencySettings?: {
        level2Min: number;
        level3Min: number;
        level4Min: number;
    };
}

// Get urgency level based on time elapsed
// Level -1 = ready (to keep legacy support), 2=amber, 3=orange, 4=red, otherwise=0 (amber-light)
const getUrgencyLevel = (order: TakeoutOrder, settings: { level2Min: number; level3Min: number; level4Min: number }): number => {
    // If marked as ready, return special level (green)
    if (order.urgency === 'ready') return -1;

    // Otherwise calculate based on time
    const now = new Date();
    const elapsed = now.getTime() - order.createdAt.getTime();
    const minutes = elapsed / (1000 * 60);

    if (minutes >= settings.level4Min) return 4;  // Red
    if (minutes >= settings.level3Min) return 3;  // Orange
    if (minutes >= settings.level2Min) return 2;  // Amber
    return 0;  // Amber-light (default)
};

// Get colors based on urgency level (-1=ready/green, 0=amber-light, 2=amber, 3=orange, 4=red)
const getUrgencyColors = (level: number) => {
    switch (level) {
        case -1:  // Ready for pickup/delivery
            return {
                bg: 'bg-emerald-500/20',
                border: 'border-emerald-500',
                text: 'text-emerald-400',
                gradient: 'from-emerald-500 to-green-400',
                badgeBg: 'bg-emerald-500',
            };
        case 2:  // Amber (20-30 min)
            return {
                bg: 'bg-amber-500/20',
                border: 'border-amber-500',
                text: 'text-amber-400',
                gradient: 'from-amber-500 to-yellow-400',
                badgeBg: 'bg-amber-500',
            };
        case 3:  // Orange (30-45 min)
            return {
                bg: 'bg-orange-500/20',
                border: 'border-orange-500',
                text: 'text-orange-400',
                gradient: 'from-orange-500 to-orange-400',
                badgeBg: 'bg-orange-500',
            };
        case 4:  // Red (45+ min)
            return {
                bg: 'bg-red-500/20',
                border: 'border-red-500',
                text: 'text-red-400',
                gradient: 'from-red-500 to-pink-500',
                badgeBg: 'bg-red-500',
            };
        case 0:
        default:  // Amber-light (default, less than 20 min)
            return {
                bg: 'bg-amber-300/20',
                border: 'border-amber-300',
                text: 'text-amber-300',
                gradient: 'from-amber-300 to-yellow-200',
                badgeBg: 'bg-amber-300',
            };
    }
};

// Wave animation config per level - only for urgency levels (2, 3, 4)
const getWaveConfig = (level: number) => {
    switch (level) {
        case 2: return { waves: 1, duration: 3.0, opacity: 0.35, scale: 1.20 };
        case 3: return { waves: 2, duration: 2.5, opacity: 0.40, scale: 1.35 };
        case 4: return { waves: 3, duration: 2.0, opacity: 0.50, scale: 1.50 };
        default: return null;  // No waves for level 0 (amber-light) or -1 (ready)
    }
};

// Format time elapsed
const formatTimeElapsed = (createdAt: Date): string => {
    const now = new Date();
    const elapsed = now.getTime() - createdAt.getTime();
    const minutes = Math.floor(elapsed / (1000 * 60));

    if (minutes < 1) return '0:00';
    if (minutes < 60) return `${minutes}:00`;
    const hours = Math.floor(minutes / 60);
    return `${hours}:${String(minutes % 60).padStart(2, '0')}`;
};

function TakeoutStoryItem({
    order,
    onClick,
    urgencySettings
}: {
    order: TakeoutOrder;
    onClick: () => void;
    urgencySettings: { level2Min: number; level3Min: number; level4Min: number };
}) {
    const level = getUrgencyLevel(order, urgencySettings);
    const colors = getUrgencyColors(level);
    const waveConfig = getWaveConfig(level);
    const timeElapsed = formatTimeElapsed(order.createdAt);

    // Get initials from customer name
    const initials = order.customerInitials ||
        order.customerName?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() ||
        `#${order.orderNumber.slice(-2)}`;

    return (
        <motion.button
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClick}
            className="flex flex-col items-center gap-1 group"
        >
            {/* Container for circle and timer badge */}
            <div className="relative">
                {/* Wave animations */}
                {waveConfig && Array.from({ length: waveConfig.waves }).map((_, i) => (
                    <motion.div
                        key={i}
                        className={clsx(
                            "absolute inset-[-3px] rounded-full border-2",
                            colors.border
                        )}
                        initial={{ opacity: 0, scale: 1 }}
                        animate={{
                            opacity: [0, waveConfig.opacity, 0],
                            scale: [1, 1 + (waveConfig.scale - 1) * 0.5, waveConfig.scale],
                        }}
                        transition={{
                            duration: waveConfig.duration,
                            repeat: Infinity,
                            ease: 'easeOut',
                            delay: i * (waveConfig.duration / waveConfig.waves),
                            times: [0, 0.2, 1]
                        }}
                    />
                ))}

                {/* Main circle with solid border like tables */}
                <div className={clsx(
                    "w-10 h-10 md:w-12 md:h-12 rounded-full p-[2px] border-2",
                    colors.border, "bg-zinc-900"
                )}>
                    <div className={clsx(
                        "w-full h-full rounded-full flex items-center justify-center",
                        "bg-zinc-900"
                    )}>
                        <span className={clsx("font-bold text-xs md:text-sm", colors.text)}>
                            {initials}
                        </span>
                    </div>
                </div>

                {/* Timer badge on TOP - outlined style like tables */}
                <div className={clsx(
                    "absolute -top-2.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full flex items-center gap-0.5",
                    "bg-zinc-950/95 border text-[9px] font-mono",
                    colors.border, colors.text
                )}>
                    <IconClock size={8} />
                    <span>{timeElapsed}</span>
                </div>

                {/* Delivery type badge - outlined style like tables */}
                <div className={clsx(
                    "absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center",
                    "bg-zinc-950/95 border",
                    colors.border
                )}>
                    {order.deliveryType === 'delivery' ? (
                        <IconMotorbike size={8} className={colors.text} />
                    ) : (
                        <IconPaperBag size={8} className={colors.text} />
                    )}
                </div>
            </div>
        </motion.button>
    );
}

// Add New Button Component
function AddNewButton({ onClick }: { onClick?: () => void }) {
    return (
        <motion.button
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClick}
            className="flex flex-col items-center gap-1 group"
        >
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border-2 border-dashed border-zinc-600 group-hover:border-red-500 flex items-center justify-center bg-zinc-900/50 group-hover:bg-zinc-800 transition-colors">
                <IconPlus size={16} className="text-zinc-500 group-hover:text-red-500 transition-colors" />
            </div>
        </motion.button>
    );
}

export default function TakeoutStories({
    orders,
    onOrderClick,
    onAddNew,
    urgencySettings = { level2Min: 20, level3Min: 30, level4Min: 45 }
}: TakeoutStoriesProps) {

    // Sort by creation time (oldest first - left to right reading)
    const sortedOrders = [...orders].sort((a, b) =>
        a.createdAt.getTime() - b.createdAt.getTime()
    );

    return (
        <div className="flex items-center gap-3 md:gap-5">
            {/* Orders from left to right */}
            <AnimatePresence mode="popLayout">
                {sortedOrders.map(order => (
                    <TakeoutStoryItem
                        key={order.id}
                        order={order}
                        onClick={() => onOrderClick(order)}
                        urgencySettings={urgencySettings}
                    />
                ))}
            </AnimatePresence>

            {/* Add New Button at the END (right side) */}
            {onAddNew && <AddNewButton onClick={onAddNew} />}
        </div>
    );
}
