'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    IconReceipt,
    IconClock,
    IconCheck,
    IconCalendar,
    IconChevronLeft,
    IconChevronRight,
    IconMotorbike,
    IconPaperBag,
    IconCircle,
    IconSquare,
    IconLayoutRows,
    IconUser,

    IconX,
    IconHelp
} from '@tabler/icons-react';
import clsx from 'clsx';
import { TableTicket, TakeoutOrder } from '../types';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { es } from 'date-fns/locale';
import type { UserRole } from './Sidebar';

interface TicketsPageProps {
    activeTableTickets: Map<string, TableTicket>;
    activeTakeoutOrders: TakeoutOrder[];
    pastTickets: (TableTicket | TakeoutOrder)[];
    onTicketClick: (ticket: TableTicket | TakeoutOrder) => void;
    onBack: () => void;
    role?: UserRole;
}

// Format time elapsed
function formatTimeElapsed(date: Date): string {
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000 / 60);
    if (diff < 60) return `${diff}m`;
    const hours = Math.floor(diff / 60);
    const mins = diff % 60;
    return `${hours}h ${mins}m`;
}

// Format currency
function formatCurrency(amount: number): string {
    return `$${amount.toFixed(2)}`;
}

// Format date for display
function formatDate(date: Date): string {
    return date.toLocaleDateString('es-MX', {
        weekday: 'short',
        day: 'numeric',
        month: 'short'
    });
}

// Get urgency level based on time elapsed (3 levels: level2=amber, level3=orange, level4=red, otherwise=amber-light)
const getUrgencyLevel = (createdAt: Date, settings: { level2Min: number; level3Min: number; level4Min: number }): number => {
    const now = new Date();
    const elapsed = now.getTime() - createdAt.getTime();
    const minutes = elapsed / (1000 * 60);

    if (minutes >= settings.level4Min) return 4;  // Red
    if (minutes >= settings.level3Min) return 3;  // Orange
    if (minutes >= settings.level2Min) return 2;  // Amber
    return 0;  // Amber-light (default)
};

// Get colors based on urgency level
// eating tickets = always green, takeout orders with 'ready' urgency = also green
const getUrgencyColors = (level: number, status?: string, urgency?: string) => {
    // Eating status is always green
    if (status === 'eating') {
        return { border: 'border-emerald-500', text: 'text-emerald-400', bg: 'bg-emerald-500/20' };
    }

    // Takeout orders ready for pickup/delivery are also green
    if (urgency === 'ready') {
        return { border: 'border-emerald-500', text: 'text-emerald-400', bg: 'bg-emerald-500/20' };
    }

    switch (level) {
        case 2:
            return { border: 'border-amber-500', text: 'text-amber-400', bg: 'bg-amber-500/20' };
        case 3:
            return { border: 'border-orange-500', text: 'text-orange-400', bg: 'bg-orange-500/20' };
        case 4:
            return { border: 'border-red-500', text: 'text-red-400', bg: 'bg-red-500/20' };
        case 0:
        default:
            // Amber-light as default
            return { border: 'border-amber-300', text: 'text-amber-300', bg: 'bg-amber-300/20' };
    }
};

// Default urgency settings
const DEFAULT_URGENCY = { level2Min: 20, level3Min: 30, level4Min: 45 };

// Ticket Card Component
function TicketCard({
    ticket,
    isActive,
    onClick,
    urgencySettings = DEFAULT_URGENCY
}: {
    ticket: TableTicket | TakeoutOrder;
    isActive: boolean;
    onClick: () => void;
    urgencySettings?: { level2Min: number; level3Min: number; level4Min: number };
}) {
    const isTable = ticket.type === 'table';
    const tableTicket = isTable ? ticket as TableTicket : null;
    const takeoutOrder = !isTable ? ticket as TakeoutOrder : null;

    // Get color based on urgency for active tickets, gray for completed
    const getColorClass = () => {
        if (!isActive) {
            return { border: 'border-zinc-600', text: 'text-zinc-400', bg: 'bg-zinc-800/50' };
        }

        const level = getUrgencyLevel(ticket.createdAt, urgencySettings);
        return getUrgencyColors(level, ticket.status, takeoutOrder?.urgency);
    };

    const colors = getColorClass();

    return (
        <motion.button
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onClick}
            className={clsx(
                "flex flex-col p-4 rounded-xl border-2 backdrop-blur-sm",
                "transition-all duration-200 text-left min-w-[140px]",
                colors.border,
                colors.bg,
                isActive ? "shadow-lg" : "opacity-75"
            )}
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-white">
                    {isTable ? tableTicket?.tableLabel : takeoutOrder?.orderNumber}
                </span>
                <span className={clsx("text-xs", colors.text)}>
                    {isTable ? (
                        // Table type icon: circle for round, square for everything else
                        tableTicket?.tableType === 'round' ? (
                            <IconCircle size={14} />
                        ) : (
                            <IconSquare size={14} />
                        )
                    ) : (
                        // Takeout type icon
                        takeoutOrder?.deliveryType === 'delivery' ? (
                            <IconMotorbike size={14} />
                        ) : (
                            <IconPaperBag size={14} />
                        )
                    )}
                </span>
            </div>

            {/* Amount */}
            <span className="text-lg font-bold text-white mb-1">
                {formatCurrency(ticket.total)}
            </span>

            {/* Time/Status */}
            <div className={clsx("flex items-center gap-1 text-xs", colors.text)}>
                {isActive ? (
                    <>
                        <IconClock size={12} />
                        <span>
                            {ticket.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {formatTimeElapsed(ticket.createdAt)}
                        </span>
                    </>
                ) : (
                    <>
                        <IconCheck size={12} />
                        <span>Pagado</span>
                    </>
                )}
            </div>

            {/* Waiter */}
            {ticket.waiter && (
                <div className="flex items-center gap-1 text-xs mt-1 opacity-60 text-zinc-400">
                    <IconUser size={10} />
                    <span>{ticket.waiter}</span>
                </div>
            )}
        </motion.button>
    );
}

export default function TicketsPage({
    activeTableTickets,
    activeTakeoutOrders,
    pastTickets,
    onTicketClick,
    onBack,
    role
}: TicketsPageProps) {
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [typeFilter, setTypeFilter] = useState<'all' | 'tables' | 'pickup' | 'delivery'>('all');

    // Combine active tickets with type filter
    const activeTickets = useMemo(() => {
        const tableTickets = Array.from(activeTableTickets.values());
        let tickets: (TableTicket | TakeoutOrder)[] = [];

        if (typeFilter === 'tables') {
            tickets = tableTickets;
        } else if (typeFilter === 'pickup') {
            tickets = activeTakeoutOrders.filter(o => o.deliveryType === 'pickup');
        } else if (typeFilter === 'delivery') {
            tickets = activeTakeoutOrders.filter(o => o.deliveryType === 'delivery');
        } else {
            tickets = [...tableTickets, ...activeTakeoutOrders];
        }

        return tickets.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }, [activeTableTickets, activeTakeoutOrders, typeFilter]);

    // Filter past tickets by selected date
    const filteredPastTickets = useMemo(() => {
        const startOfDay = new Date(selectedDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(selectedDate);
        endOfDay.setHours(23, 59, 59, 999);

        return pastTickets.filter(ticket => {
            const ticketDate = new Date(ticket.updatedAt);
            return ticketDate >= startOfDay && ticketDate <= endOfDay;
        }).sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
    }, [pastTickets, selectedDate]);

    // Calculate totals
    const activeTotals = activeTickets.reduce((sum, t) => sum + t.total, 0);
    const pastTotals = filteredPastTickets.reduce((sum, t) => sum + t.total, 0);

    // Date navigation
    const goToPreviousDay = () => {
        setSelectedDate(prev => {
            const newDate = new Date(prev);
            newDate.setDate(newDate.getDate() - 1);
            return newDate;
        });
    };

    const goToNextDay = () => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        if (selectedDate < tomorrow) {
            setSelectedDate(prev => {
                const newDate = new Date(prev);
                newDate.setDate(newDate.getDate() + 1);
                return newDate;
            });
        }
    };

    const isToday = selectedDate.toDateString() === new Date().toDateString();

    return (
        <div className="flex-1 flex flex-col bg-[#121214] overflow-hidden">
            {/* Header */}
            <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-6 bg-zinc-950 shrink-0 gap-4">
                <div className="flex items-center gap-3">
                    <button
                        onClick={onBack}
                        className="p-2 -ml-2 rounded-lg hover:bg-zinc-800 transition-colors md:hidden"
                    >
                        <IconChevronLeft size={20} />
                    </button>
                    <div className="flex items-center gap-2">
                        <IconReceipt size={20} className="text-red-400" />
                        <h1 className="text-lg font-bold text-white">Tickets</h1>
                    </div>
                </div>

                {/* Date Selector - Center */}
                <div className="flex items-center gap-2">
                    <div className="flex items-center bg-zinc-800 rounded-lg">
                        <button
                            onClick={goToPreviousDay}
                            className="p-1.5 hover:bg-zinc-700 rounded-l-lg transition-colors"
                        >
                            <IconChevronLeft size={16} />
                        </button>

                        <Popover>
                            <PopoverTrigger asChild>
                                <button className="flex items-center gap-2 px-3 py-1.5 min-w-[120px] justify-center hover:bg-zinc-700 transition-colors">
                                    <IconCalendar size={14} className="text-zinc-500" />
                                    <span className="text-sm font-medium">
                                        {isToday ? 'Hoy' : formatDate(selectedDate)}
                                    </span>
                                </button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0 border-zinc-800 bg-zinc-950" align="center">
                                <Calendar
                                    mode="single"
                                    selected={selectedDate}
                                    onSelect={(date) => date && setSelectedDate(date)}
                                    initialFocus
                                    locale={es}
                                    className="bg-zinc-950 text-zinc-200"
                                />
                            </PopoverContent>
                        </Popover>

                        <button
                            onClick={goToNextDay}
                            disabled={isToday}
                            className={clsx(
                                "p-1.5 rounded-r-lg transition-colors",
                                isToday ? "opacity-30 cursor-not-allowed" : "hover:bg-zinc-700"
                            )}
                        >
                            <IconChevronRight size={16} />
                        </button>
                    </div>
                    {!isToday && (
                        <button
                            onClick={() => setSelectedDate(new Date())}
                            className="text-xs text-red-400 hover:text-red-300 whitespace-nowrap"
                        >
                            Hoy
                        </button>
                    )}
                </div>

                {/* Type Filter Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
                    <button
                        onClick={() => setTypeFilter('all')}
                        className={clsx(
                            "px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap border",
                            typeFilter === 'all'
                                ? "bg-white text-black border-white shadow-sm"
                                : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-700 hover:border-zinc-600"
                        )}
                    >
                        Todos
                    </button>
                    <button
                        onClick={() => setTypeFilter('tables')}
                        className={clsx(
                            "px-4 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-1.5 whitespace-nowrap border",
                            typeFilter === 'tables'
                                ? "bg-white text-black border-white shadow-sm"
                                : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-700 hover:border-zinc-600"
                        )}
                    >
                        <IconSquare size={14} />
                        Mesas
                    </button>
                    <button
                        onClick={() => setTypeFilter('pickup')}
                        className={clsx(
                            "px-4 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-1.5 whitespace-nowrap border",
                            typeFilter === 'pickup'
                                ? "bg-white text-black border-white shadow-sm"
                                : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-700 hover:border-zinc-600"
                        )}
                    >
                        <IconPaperBag size={14} />
                        Llevar
                    </button>
                    <button
                        onClick={() => setTypeFilter('delivery')}
                        className={clsx(
                            "px-4 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-1.5 whitespace-nowrap border",
                            typeFilter === 'delivery'
                                ? "bg-white text-black border-white shadow-sm"
                                : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-700 hover:border-zinc-600"
                        )}
                    >
                        <IconMotorbike size={14} />
                        Delivery
                    </button>
                </div>
            </header>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
                {/* Active Tickets Section */}
                <section>
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-sm font-medium text-zinc-400 uppercase tracking-wider">
                            Activos ({activeTickets.length})
                        </h2>
                        {role !== 'waiter' && (
                            <span className="text-sm font-bold text-emerald-400">
                                {formatCurrency(activeTotals)}
                            </span>
                        )}
                    </div>

                    {activeTickets.length === 0 ? (
                        <div className="flex items-center justify-center py-8 text-zinc-600">
                            <p>No hay tickets activos</p>
                        </div>
                    ) : (
                        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                            <AnimatePresence mode="popLayout">
                                {activeTickets.map(ticket => (
                                    <TicketCard
                                        key={ticket.id}
                                        ticket={ticket}
                                        isActive={true}
                                        onClick={() => onTicketClick(ticket)}
                                    />
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </section>

                {/* Past Tickets Section */}
                <section>
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-sm font-medium text-zinc-400 uppercase tracking-wider">
                            Completados {isToday ? 'Hoy' : formatDate(selectedDate)} ({filteredPastTickets.length})
                        </h2>
                        {role !== 'waiter' && (
                            <span className="text-sm font-bold text-zinc-400">
                                {formatCurrency(pastTotals)}
                            </span>
                        )}
                    </div>

                    {filteredPastTickets.length === 0 ? (
                        <div className="flex items-center justify-center py-8 text-zinc-600">
                            <p>No hay tickets completados</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                            <AnimatePresence mode="popLayout">
                                {filteredPastTickets.map(ticket => (
                                    <TicketCard
                                        key={ticket.id}
                                        ticket={ticket}
                                        isActive={false}
                                        onClick={() => onTicketClick(ticket)}
                                    />
                                ))}
                            </AnimatePresence>
                        </div>
                    )}
                </section>
            </div>

            {/* Summary Footer - Hide completely for non-admins */}
            {role === 'admin' && (
                <footer className="border-t border-zinc-800 p-4 bg-zinc-950">
                    <div className="flex items-center justify-between max-w-lg mx-auto">
                        <div className="text-center group cursor-help" title="Suma de tickets abiertos y pedidos en curso (Por cobrar)">
                            <div className="flex items-center justify-center gap-1">
                                <p className="text-xs text-zinc-500">Activos</p>
                                <IconHelp size={12} className="text-zinc-600 group-hover:text-zinc-400 transition-colors" />
                            </div>
                            <p className="text-base md:text-lg font-bold text-emerald-400">
                                {formatCurrency(activeTotals)}
                            </p>
                        </div>
                        <div className="w-px h-8 bg-zinc-700" />
                        <div className="text-center group cursor-help" title="Suma de tickets cobrados y pedidos entregados hoy">
                            <div className="flex items-center justify-center gap-1">
                                <p className="text-xs text-zinc-500">Completados</p>
                                <IconHelp size={12} className="text-zinc-600 group-hover:text-zinc-400 transition-colors" />
                            </div>
                            <p className="text-base md:text-lg font-bold text-zinc-300">
                                {formatCurrency(pastTotals)}
                            </p>
                        </div>
                        <div className="w-px h-8 bg-zinc-700" />
                        <div className="text-center group cursor-help" title="Venta total acumulada del día (Cobrado + Por Cobrar)">
                            <div className="flex items-center justify-center gap-1">
                                <p className="text-xs text-zinc-500">Total Día</p>
                                <IconHelp size={12} className="text-zinc-600 group-hover:text-zinc-400 transition-colors" />
                            </div>
                            <p className="text-base md:text-lg font-bold text-white">
                                {formatCurrency(activeTotals + pastTotals)}
                            </p>
                        </div>
                    </div>
                </footer>
            )}
        </div>
    );
}
