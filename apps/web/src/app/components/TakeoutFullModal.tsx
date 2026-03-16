'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { IconX, IconPhone, IconClock, IconPackage } from '@tabler/icons-react';
import clsx from 'clsx';
import { TakeoutOrder } from '../types';
import TicketView from './TicketView';

interface TakeoutFullModalProps {
    order: TakeoutOrder | null;
    isOpen: boolean;
    onClose: () => void;
    onAddItem?: () => void;
    onPrintTicket?: () => void;
    onPrintKitchen?: () => void;
    onPayment?: () => void;
}

export default function TakeoutFullModal({
    order,
    isOpen,
    onClose,
    onAddItem,
    onPrintTicket,
    onPrintKitchen,
    onPayment,
}: TakeoutFullModalProps) {
    if (!order) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className={clsx(
                            "fixed inset-4 z-50",
                            "bg-zinc-900 border border-zinc-700/50",
                            "rounded-3xl shadow-2xl shadow-black/50",
                            "flex flex-col overflow-hidden",
                            "md:inset-x-[15%] lg:inset-x-[25%]"
                        )}
                    >
                        {/* Header */}
                        <div className="flex-shrink-0 flex items-center justify-between p-6 border-b border-zinc-800">
                            <div className="flex items-center gap-4">
                                {/* Customer avatar */}
                                <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center shadow-lg shadow-red-500/30">
                                    <span className="text-white font-bold text-xl">
                                        {order.customerInitials}
                                    </span>
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-white">
                                        {order.customerName}
                                    </h2>
                                    <div className="flex items-center gap-3 mt-1">
                                        <span className="text-sm text-zinc-500">
                                            {order.orderNumber}
                                        </span>
                                        {order.customerPhone && (
                                            <a
                                                href={`tel:${order.customerPhone}`}
                                                className="flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300"
                                            >
                                                <IconPhone size={12} />
                                                {order.customerPhone}
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={onClose}
                                className="p-2 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                            >
                                <IconX size={24} />
                            </button>
                        </div>

                        {/* Takeout badge */}
                        <div className="flex-shrink-0 px-6 py-3 bg-zinc-800/50 border-b border-zinc-800 flex items-center justify-between">
                            <div className="flex items-center gap-2 text-amber-400">
                                <IconPackage size={16} />
                                <span className="text-sm font-medium">Para Llevar</span>
                            </div>
                            {order.estimatedPickup && (
                                <div className="flex items-center gap-2 text-zinc-400">
                                    <IconClock size={14} />
                                    <span className="text-sm">
                                        Recoger: {order.estimatedPickup.toLocaleTimeString('es-MX', {
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-6">
                            <TicketView
                                ticket={order}
                                mode="full"
                                onAddItem={onAddItem}
                                onPrintTicket={onPrintTicket}
                                onPrintKitchen={onPrintKitchen}
                                onPayment={onPayment}
                            />
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
