'use client';

import { motion } from 'framer-motion';
import {
    IconUser,
    IconClock,
    IconCurrencyDollar,
    IconReceipt,
    IconPrinter,
    IconCreditCard,
    IconUsers,
    IconNote,
    IconPlus,
    IconChefHat,
    IconPaperBag,
    IconMotorbike,
    IconMapPin,
    IconToolsKitchen2,
    IconCircle,
    IconSquare,
    IconLayoutRows,
    IconSparkles
} from '@tabler/icons-react';
import clsx from 'clsx';
import { TableTicket, TakeoutOrder, OrderItem } from '../types';

interface TicketViewProps {
    ticket: TableTicket | TakeoutOrder;
    mode: 'peek' | 'full';
    onAddItem?: () => void;
    onPrintTicket?: () => void;
    onPrintKitchen?: () => void;
    onRequestBill?: () => void;
    onPayment?: () => void;
    onSplitBySeats?: () => void;
}

// Group items by seat
const groupItemsBySeat = (items: OrderItem[]): Map<number, OrderItem[]> => {
    const grouped = new Map<number, OrderItem[]>();

    items.forEach(item => {
        const seat = item.seatNumber || 0;
        if (!grouped.has(seat)) {
            grouped.set(seat, []);
        }
        grouped.get(seat)!.push(item);
    });

    return grouped;
};

// Calculate seat total
const calculateSeatTotal = (items: OrderItem[]): number => {
    return items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
};

// Format time
const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('es-MX', {
        hour: '2-digit',
        minute: '2-digit'
    });
};

// Format elapsed time
const formatElapsed = (start: Date): string => {
    const now = new Date();
    const elapsed = now.getTime() - start.getTime();
    const minutes = Math.floor(elapsed / (1000 * 60));
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
        return `${hours}h ${minutes % 60}m`;
    }
    return `${minutes}m`;
};

function OrderItemRow({ item }: { item: OrderItem }) {
    return (
        <div className="flex items-start gap-3 py-2 border-b border-zinc-800/50 last:border-0">
            <div className="flex-1">
                <div className="flex items-center gap-2">
                    <span className="text-zinc-400 text-sm font-mono">
                        {item.quantity}x
                    </span>
                    <span className="text-white text-sm font-medium">
                        {item.name}
                    </span>
                </div>
                {item.modifiers && item.modifiers.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                        {item.modifiers.map((mod, i) => (
                            <span
                                key={i}
                                className="text-[10px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded"
                            >
                                {mod}
                            </span>
                        ))}
                    </div>
                )}
                {item.notes && (
                    <p className="text-[10px] text-zinc-500 mt-1 italic">
                        📝 {item.notes}
                    </p>
                )}
            </div>
            <div className="text-right">
                <span className="text-white text-sm font-mono">
                    ${(item.quantity * item.unitPrice).toFixed(2)}
                </span>
                {item.quantity > 1 && (
                    <p className="text-[10px] text-zinc-600">
                        ${item.unitPrice.toFixed(2)} c/u
                    </p>
                )}
            </div>
        </div>
    );
}

function SeatSection({
    seatNumber,
    items,
    isFirst
}: {
    seatNumber: number;
    items: OrderItem[];
    isFirst: boolean;
}) {
    const seatTotal = calculateSeatTotal(items);

    return (
        <div className={clsx(!isFirst && "mt-4 pt-4 border-t border-zinc-700")}>
            <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 bg-zinc-800 rounded-full flex items-center justify-center">
                    <IconUser size={14} className="text-zinc-400" />
                </div>
                <span className="text-xs text-zinc-400 font-medium">
                    {seatNumber === 0 ? 'Sin asignar' : `Silla ${seatNumber}`}
                </span>
                <div className="flex-1 border-b border-dashed border-zinc-800" />
                <span className="text-xs text-zinc-500 font-mono">
                    ${seatTotal.toFixed(2)}
                </span>
            </div>
            <div className="pl-8">
                {items.map(item => (
                    <OrderItemRow key={item.id} item={item} />
                ))}
            </div>
        </div>
    );
}

// Peek view - Quick summary
function PeekView({
    ticket,
    onExpand
}: {
    ticket: TableTicket | TakeoutOrder;
    onExpand?: () => void;
}) {
    const isTable = ticket.type === 'table';
    const tableTicket = ticket as TableTicket;
    const takeoutOrder = ticket as TakeoutOrder;

    // Calculate urgency color for waiting_food based on time elapsed
    const getWaitingFoodColor = () => {
        const now = new Date();
        const elapsed = now.getTime() - ticket.createdAt.getTime();
        const minutes = elapsed / (1000 * 60);

        if (minutes >= 45) return 'bg-red-500/20 text-red-400';
        if (minutes >= 30) return 'bg-orange-500/20 text-orange-400';
        if (minutes >= 20) return 'bg-amber-500/20 text-amber-400';
        return 'bg-amber-300/20 text-amber-300';  // Default: amber-light
    };

    // Status configuration with icons and dynamic colors
    const getStatusConfig = () => {
        const waitingColor = getWaitingFoodColor();
        return {
            waiting_food: { label: 'Esperando Comida', color: waitingColor, icon: IconClock },
            eating: { label: 'Comiendo', color: 'bg-emerald-500/20 text-emerald-400', icon: IconToolsKitchen2 },
            cleaning: { label: 'En Limpieza', color: 'bg-blue-500/20 text-blue-400', icon: IconSparkles },
        };
    };

    const statusConfig = getStatusConfig();
    const status = statusConfig[ticket.status as keyof typeof statusConfig] || statusConfig.waiting_food;
    const StatusIcon = status.icon;

    return (
        <div className="space-y-1">
            {/* Header Row */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className={clsx(
                        "w-10 h-10 rounded-xl flex items-center justify-center",
                        isTable ? "bg-red-500/20" : takeoutOrder.deliveryType === 'pickup' ? "bg-amber-500/20" : "bg-blue-500/20"
                    )}>
                        {isTable ? (
                            tableTicket.tableType === 'round' ? (
                                <IconCircle size={20} className="text-red-400" />
                            ) : tableTicket.tableType === 'bar' ? (
                                <IconLayoutRows size={20} className="text-red-400" />
                            ) : (
                                <IconSquare size={20} className="text-red-400" />
                            )
                        ) : takeoutOrder.deliveryType === 'pickup' ? (
                            <IconPaperBag size={20} className="text-amber-400" />
                        ) : (
                            <IconMotorbike size={20} className="text-blue-400" />
                        )}
                    </div>
                    <div>
                        <p className="text-white font-semibold text-base">
                            {isTable ? `Mesa ${tableTicket.tableLabel}` : takeoutOrder.customerName}
                        </p>
                        <p className="text-xs text-zinc-500">
                            {isTable
                                ? `${tableTicket.seatCount} personas`
                                : takeoutOrder.deliveryType === 'pickup' ? 'Recoger' : 'Delivery'
                            } • {ticket.orderNumber}
                        </p>
                    </div>
                </div>
                <div className={clsx(
                    "flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium",
                    status.color
                )}>
                    <StatusIcon size={12} />
                    <span>{status.label}</span>
                </div>
            </div>
            {/* Quick Stats - Total, Mesero, Tiempo */}
            <div className="grid grid-cols-3 gap-2">
                <div className="bg-zinc-800/60 rounded-lg px-2 py-2 flex flex-col items-center justify-center text-center">
                    <IconCurrencyDollar className="text-emerald-500" size={18} />
                    <p className="text-lg font-bold text-white font-mono leading-none mt-1">
                        ${ticket.total.toFixed(0)}
                    </p>
                    <p className="text-[8px] text-zinc-500 uppercase">Total</p>
                </div>
                <div className="bg-zinc-800/60 rounded-lg px-2 py-2 flex flex-col items-center justify-center text-center">
                    <IconUser className="text-blue-500" size={18} />
                    <p className="text-sm font-bold text-white leading-none mt-1 truncate max-w-full">
                        {ticket.waiter || 'N/A'}
                    </p>
                    <p className="text-[8px] text-zinc-500 uppercase">Mesero</p>
                </div>
                <div className="bg-zinc-800/60 rounded-lg px-2 py-2 flex flex-col items-center justify-center text-center">
                    <IconClock className="text-amber-500" size={18} />
                    <p className="text-lg font-bold text-white leading-none mt-1">
                        {formatElapsed(ticket.createdAt)}
                    </p>
                    <p className="text-[8px] text-zinc-500 uppercase">Tiempo</p>
                </div>
            </div>
            {/* Order Notes */}
            {(isTable ? ticket.notes : (takeoutOrder.deliveryAddress || takeoutOrder.orderNotes)) && (
                <div className="p-2 bg-zinc-800/30 rounded-lg">
                    {isTable && ticket.notes && (
                        <div className="flex items-center gap-2 text-sm">
                            <IconNote size={14} className="text-amber-500 shrink-0" />
                            <span className="text-amber-300">{ticket.notes}</span>
                        </div>
                    )}
                    {!isTable && takeoutOrder.deliveryAddress && (
                        <div className="flex items-center gap-2 text-sm">
                            <IconMapPin size={14} className="text-zinc-500 shrink-0" />
                            <span className="text-zinc-300 truncate">{takeoutOrder.deliveryAddress}</span>
                        </div>
                    )}
                    {!isTable && takeoutOrder.orderNotes && (
                        <div className="flex items-center gap-2 text-sm">
                            <IconNote size={14} className="text-amber-500 shrink-0" />
                            <span className="text-amber-300 truncate">{takeoutOrder.orderNotes}</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// Full view - Complete ticket with actions
function FullView({
    ticket,
    onAddItem,
    onPrintTicket,
    onPrintKitchen,
    onRequestBill,
    onPayment,
    onSplitBySeats,
}: {
    ticket: TableTicket | TakeoutOrder;
    onAddItem?: () => void;
    onPrintTicket?: () => void;
    onPrintKitchen?: () => void;
    onRequestBill?: () => void;
    onPayment?: () => void;
    onSplitBySeats?: () => void;
}) {
    const isTable = ticket.type === 'table';
    const tableTicket = ticket as TableTicket;
    const takeoutOrder = ticket as TakeoutOrder;
    const groupedItems = groupItemsBySeat(ticket.items);
    const seatNumbers = Array.from(groupedItems.keys()).sort((a, b) => a - b);

    return (
        <div className="space-y-2">
            {/* Header Row - Icon + Info + Status */}
            <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                <div className="flex items-center gap-3">
                    <div className={clsx(
                        "w-10 h-10 rounded-xl flex items-center justify-center",
                        isTable ? "bg-red-500/20" : takeoutOrder.deliveryType === 'pickup' ? "bg-amber-500/20" : "bg-blue-500/20"
                    )}>
                        {isTable ? (
                            tableTicket.tableType === 'round' ? (
                                <IconCircle size={20} className="text-red-400" />
                            ) : tableTicket.tableType === 'bar' ? (
                                <IconLayoutRows size={20} className="text-red-400" />
                            ) : (
                                <IconSquare size={20} className="text-red-400" />
                            )
                        ) : takeoutOrder.deliveryType === 'pickup' ? (
                            <IconPaperBag size={20} className="text-amber-400" />
                        ) : (
                            <IconMotorbike size={20} className="text-blue-400" />
                        )}
                    </div>
                    <div>
                        <h3 className="text-white font-bold text-lg">
                            {isTable ? `Mesa ${tableTicket.tableLabel}` : takeoutOrder.customerName}
                        </h3>
                        <p className="text-xs text-zinc-500">
                            {isTable
                                ? `${tableTicket.seatCount} personas • ${ticket.waiter || 'Sin mesero'}`
                                : takeoutOrder.deliveryType === 'pickup' ? 'Recoger' : 'Delivery'
                            } • {ticket.orderNumber}
                        </p>
                    </div>
                </div>
                {(() => {
                    // Calculate urgency color for waiting_food based on time elapsed
                    const getWaitingFoodColor = () => {
                        const now = new Date();
                        const elapsed = now.getTime() - ticket.createdAt.getTime();
                        const minutes = elapsed / (1000 * 60);

                        if (minutes >= 45) return 'bg-red-500/20 text-red-400';
                        if (minutes >= 30) return 'bg-orange-500/20 text-orange-400';
                        if (minutes >= 20) return 'bg-amber-500/20 text-amber-400';
                        return 'bg-amber-300/20 text-amber-300';
                    };

                    const statusConfig: Record<string, { label: string; color: string }> = {
                        waiting_food: { label: 'Esperando Comida', color: getWaitingFoodColor() },
                        eating: { label: 'Comiendo', color: 'bg-emerald-500/20 text-emerald-400' },
                        cleaning: { label: 'En Limpieza', color: 'bg-blue-500/20 text-blue-400' },
                    };
                    const status = statusConfig[ticket.status] || statusConfig.waiting_food;
                    return (
                        <span className={clsx(
                            "px-3 py-1 rounded-full text-xs font-medium",
                            status.color
                        )}>
                            {status.label}
                        </span>
                    );
                })()}
            </div>

            {/* Quick Stats - Compact Horizontal Centered */}
            <div className="grid grid-cols-3 gap-2">
                <div className="bg-zinc-800/60 rounded-lg px-2 py-2 flex flex-col items-center justify-center text-center">
                    <IconCurrencyDollar className="text-emerald-500" size={18} />
                    <p className="text-lg font-bold text-white font-mono leading-none mt-1">
                        ${ticket.total.toFixed(0)}
                    </p>
                    <p className="text-[8px] text-zinc-500 uppercase">Total</p>
                </div>
                <div className="bg-zinc-800/60 rounded-lg px-2 py-2 flex flex-col items-center justify-center text-center">
                    <IconUser className="text-blue-500" size={18} />
                    <p className="text-sm font-bold text-white leading-none mt-1 truncate max-w-full">
                        {ticket.waiter || 'N/A'}
                    </p>
                    <p className="text-[8px] text-zinc-500 uppercase">Mesero</p>
                </div>
                <div className="bg-zinc-800/60 rounded-lg px-2 py-2 flex flex-col items-center justify-center text-center">
                    <IconClock className="text-amber-500" size={18} />
                    <p className="text-lg font-bold text-white leading-none mt-1">
                        {formatElapsed(ticket.createdAt)}
                    </p>
                    <p className="text-[8px] text-zinc-500 uppercase">Tiempo</p>
                </div>
            </div>

            {/* Order Notes - for both tables and takeout */}
            {(isTable ? ticket.notes : (takeoutOrder.deliveryAddress || takeoutOrder.orderNotes)) && (
                <div className="space-y-2 p-3 bg-zinc-800/30 rounded-xl">
                    {isTable && ticket.notes && (
                        <div className="flex items-start gap-2">
                            <IconNote size={14} className="text-amber-500 mt-0.5 shrink-0" />
                            <span className="text-sm text-amber-300">{ticket.notes}</span>
                        </div>
                    )}
                    {!isTable && takeoutOrder.deliveryAddress && (
                        <div className="flex items-start gap-2">
                            <IconMapPin size={14} className="text-zinc-500 mt-0.5 shrink-0" />
                            <span className="text-sm text-zinc-300">{takeoutOrder.deliveryAddress}</span>
                        </div>
                    )}
                    {!isTable && takeoutOrder.orderNotes && (
                        <div className="flex items-start gap-2">
                            <IconNote size={14} className="text-amber-500 mt-0.5 shrink-0" />
                            <span className="text-sm text-amber-300">{takeoutOrder.orderNotes}</span>
                        </div>
                    )}
                </div>
            )}

            {/* Items List - Flat for takeout, grouped by seat for tables */}
            <div className="bg-zinc-800/30 rounded-xl overflow-hidden">
                <div className="px-3 py-2 bg-zinc-800/50 border-b border-zinc-700 flex items-center justify-between">
                    <span className="text-xs text-zinc-400 font-medium">
                        {isTable ? 'Items por silla' : 'Pedido'}
                    </span>
                    <span className="text-xs text-zinc-500">{ticket.items.length} items</span>
                </div>
                <div className="p-2 space-y-0.5 max-h-40 overflow-y-auto">
                    {isTable ? (
                        seatNumbers.map((seatNum, index) => (
                            <div key={seatNum} className={clsx(index > 0 && "mt-3 pt-3 border-t border-zinc-800")}>
                                <p className="text-[10px] text-zinc-500 mb-1 font-medium">Silla {seatNum + 1}</p>
                                {groupedItems.get(seatNum)!.map(item => (
                                    <div key={item.id} className="flex items-center justify-between text-sm py-0.5">
                                        <span className="text-zinc-300">
                                            <span className="text-zinc-500 font-mono text-xs">{item.quantity}x</span> {item.name}
                                        </span>
                                        <span className="text-zinc-400 font-mono text-xs">
                                            ${(item.quantity * item.unitPrice).toFixed(0)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ))
                    ) : (
                        ticket.items.map(item => (
                            <div key={item.id} className="flex items-center justify-between text-sm py-0.5">
                                <span className="text-zinc-300">
                                    <span className="text-zinc-500 font-mono text-xs">{item.quantity}x</span> {item.name}
                                </span>
                                <span className="text-zinc-400 font-mono text-xs">
                                    ${(item.quantity * item.unitPrice).toFixed(0)}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Add item button */}
            <button
                onClick={onAddItem}
                className="w-full py-2 border border-dashed border-zinc-700 hover:border-zinc-500 rounded-lg flex items-center justify-center gap-2 text-zinc-500 hover:text-zinc-300 transition-colors"
            >
                <IconPlus size={16} />
                <span className="text-sm">Agregar item</span>
            </button>

            {/* Totals - Compact */}
            <div className="bg-zinc-800/50 rounded-xl p-3 space-y-1">
                <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">Subtotal</span>
                    <span className="text-zinc-300 font-mono">${ticket.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">IVA (16%)</span>
                    <span className="text-zinc-300 font-mono">${ticket.tax.toFixed(2)}</span>
                </div>
                <div className="border-t border-zinc-700 pt-2 mt-1 flex justify-between">
                    <span className="text-white font-bold">Total</span>
                    <span className="text-emerald-400 font-bold font-mono">
                        ${ticket.total.toFixed(2)}
                    </span>
                </div>
            </div>

            {/* Main action button */}

            <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={onPayment}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
                <IconCreditCard size={18} />
                <span>Cobrar ${ticket.total.toFixed(2)}</span>
            </motion.button>
        </div>
    );
}

export default function TicketView({
    ticket,
    mode,
    onAddItem,
    onPrintTicket,
    onPrintKitchen,
    onRequestBill,
    onPayment,
    onSplitBySeats,
}: TicketViewProps) {
    if (mode === 'peek') {
        return <PeekView ticket={ticket} />;
    }

    return (
        <FullView
            ticket={ticket}
            onAddItem={onAddItem}
            onPrintTicket={onPrintTicket}
            onPrintKitchen={onPrintKitchen}
            onRequestBill={onRequestBill}
            onPayment={onPayment}
            onSplitBySeats={onSplitBySeats}
        />
    );
}
