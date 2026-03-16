'use client';

import { motion, AnimatePresence, PanInfo, useAnimation } from 'framer-motion';
import { useRef, useEffect, useCallback, useState } from 'react';
import { IconChevronDown, IconChevronUp, IconX } from '@tabler/icons-react';
import clsx from 'clsx';

type SheetState = 'closed' | 'peek' | 'full';

interface BottomSheetProps {
    isOpen: boolean;
    state: SheetState;
    onStateChange: (state: SheetState) => void;
    onClose: () => void;
    peekContent: React.ReactNode;  // Content shown at 40%
    fullContent: React.ReactNode;  // Content shown at full height
    title?: string;
    subtitle?: string;
}

// Heights in viewport percentage
const SHEET_HEIGHTS: Record<SheetState, number> = {
    closed: 0,
    peek: 0,     // Not used - peek uses auto height
    full: 95,    // 95% of viewport (almost full screen)
};

export default function BottomSheet({
    isOpen,
    state,
    onStateChange,
    onClose,
    peekContent,
    fullContent,
    title,
    subtitle,
}: BottomSheetProps) {
    const controls = useAnimation();
    const sheetRef = useRef<HTMLDivElement>(null);

    // Update animation when state changes
    useEffect(() => {
        if (state === 'closed') {
            controls.start({
                height: 0,
                transition: { duration: 0.3, ease: 'easeInOut' }
            });
        } else if (state === 'peek') {
            controls.start({
                height: '35vh',
                transition: { duration: 0.3, ease: 'easeOut' }
            });
        } else {
            controls.start({
                height: '95vh',
                transition: { duration: 0.3, ease: 'easeOut' }
            });
        }
    }, [state, controls]);

    // Handle drag end
    const handleDragEnd = useCallback((_: any, info: PanInfo) => {
        const velocity = info.velocity.y;
        const offset = info.offset.y;

        // If dragging fast enough, snap based on direction
        if (Math.abs(velocity) > 500) {
            if (velocity > 0) {
                // Dragging down
                if (state === 'full') {
                    onStateChange('peek');
                } else {
                    onClose();
                }
            } else {
                // Dragging up
                if (state === 'peek') {
                    onStateChange('full');
                }
            }
            return;
        }

        // Otherwise snap based on position
        const currentHeight = SHEET_HEIGHTS[state];
        const offsetPercent = (offset / window.innerHeight) * 100;
        const newHeightPercent = currentHeight - offsetPercent;

        if (newHeightPercent < 20) {
            onClose();
        } else if (newHeightPercent < 65) {
            onStateChange('peek');
        } else {
            onStateChange('full');
        }
    }, [state, onStateChange, onClose]);

    // Close on escape
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (state === 'full') {
                    onStateChange('peek');
                } else {
                    onClose();
                }
            }
        };

        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
            return () => window.removeEventListener('keydown', handleKeyDown);
        }
    }, [isOpen, state, onStateChange, onClose]);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop overlay - only covers the main area, not sidebar */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: state === 'full' ? 0.5 : 0.2 }}
                        exit={{ opacity: 0 }}
                        onClick={() => state === 'full' ? onStateChange('peek') : onClose()}
                        className="fixed inset-0 bg-black z-40"
                        style={{ left: 56 }} // Offset by sidebar width
                    />

                    {/* Sheet - positioned to not cover sidebar */}
                    <motion.div
                        ref={sheetRef}
                        initial={{ height: 0 }}
                        animate={controls}
                        exit={{ height: 0 }}
                        drag="y"
                        dragConstraints={{ top: 0, bottom: 0 }}
                        dragElastic={0.1}
                        onDragEnd={handleDragEnd}
                        style={{ left: 56 }} // Offset by sidebar width (w-14 = 56px)
                        className={clsx(
                            "fixed bottom-0 right-0 z-50",
                            "bg-zinc-900 backdrop-blur-lg border-t border-l border-zinc-700/50",
                            state === 'full' ? "rounded-none" : "rounded-tl-3xl",
                            "shadow-2xl shadow-black/50",
                            "flex flex-col overflow-hidden"
                        )}
                    >
                        {/* Handle bar */}
                        <div className="flex-shrink-0 flex justify-center py-1.5 cursor-grab active:cursor-grabbing">
                            <div className="w-12 h-1.5 bg-zinc-600 rounded-full" />
                        </div>

                        {/* Header */}
                        {(title || subtitle) && (
                            <div className="flex-shrink-0 px-6 pb-2 border-b border-zinc-800">
                                <div className="flex items-center justify-between">
                                    <div>
                                        {title && (
                                            <h2 className="text-xl font-bold text-white">{title}</h2>
                                        )}
                                        {subtitle && (
                                            <p className="text-sm text-zinc-500 mt-0.5">{subtitle}</p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() =>
                                                state === 'peek'
                                                    ? onStateChange('full')
                                                    : onStateChange('peek')
                                            }
                                            className="p-2 text-zinc-500 hover:text-white transition-colors"
                                        >
                                            {state === 'peek'
                                                ? <IconChevronUp size={20} />
                                                : <IconChevronDown size={20} />
                                            }
                                        </button>
                                        <button
                                            onClick={onClose}
                                            className="p-2 text-zinc-500 hover:text-red-400 transition-colors"
                                        >
                                            <IconX size={20} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Content */}
                        <div className="overflow-y-auto px-6 py-1">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={state}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.15 }}
                                >
                                    {state === 'peek' ? peekContent : fullContent}
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        {/* Expand hint (only in peek mode) */}
                        {state === 'peek' && (
                            <motion.button
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                onClick={() => onStateChange('full')}
                                className="flex-shrink-0 py-2 bg-zinc-800/50 border-t border-zinc-800 flex items-center justify-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
                            >
                                <IconChevronUp size={16} />
                                <span>Desliza para ver detalles</span>
                            </motion.button>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
