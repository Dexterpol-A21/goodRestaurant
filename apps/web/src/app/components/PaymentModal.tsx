'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    IconX,
    IconCash,
    IconCreditCard,
    IconDeviceMobile,
    IconUsers,
    IconUser,
    IconCheck
} from '@tabler/icons-react';
import clsx from 'clsx';
import { TableTicket, TakeoutOrder, OrderItem } from '../types';

interface PaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirmPayment: (paymentInfo: PaymentInfo) => void;
    ticket: TableTicket | TakeoutOrder;
    cardCommission: number;  // Percentage from settings
    transferInstructions?: string;  // Instructions for transfer payments
}

export interface PaymentInfo {
    method: 'cash' | 'card' | 'transfer';
    splitType: 'full' | 'by_seats' | 'equal_parts';
    equalParts?: number;
    amountPaid?: number;
    change?: number;
    commission?: number;
    finalTotal?: number;
}

type SplitType = 'full' | 'by_seats' | 'equal_parts';
type PaymentMethod = 'cash' | 'card' | 'transfer';

const BILL_AMOUNTS = [20, 50, 100, 200, 500, 1000];

// Helper to get items grouped by seat
function getItemsBySeat(items: OrderItem[]): Map<number, OrderItem[]> {
    const bySeat = new Map<number, OrderItem[]>();
    items.forEach(item => {
        const seat = item.seatNumber ?? 0;
        if (!bySeat.has(seat)) bySeat.set(seat, []);
        bySeat.get(seat)!.push(item);
    });
    return bySeat;
}

function calculateSeatTotal(items: OrderItem[]): number {
    return items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
}

export default function PaymentModal({
    isOpen,
    onClose,
    onConfirmPayment,
    ticket,
    cardCommission = 0,
    transferInstructions = ''
}: PaymentModalProps) {
    const [splitType, setSplitType] = useState<SplitType>('full');
    const [equalParts, setEqualParts] = useState<number>(2);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
    const [cashAmount, setCashAmount] = useState<string>('');
    const paymentSectionRef = useRef<HTMLDivElement>(null);

    // Auto-scroll when payment method is selected
    useEffect(() => {
        if (paymentMethod && paymentSectionRef.current) {
            paymentSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, [paymentMethod]);

    const isTable = ticket.type === 'table';
    const tableTicket = ticket as TableTicket;

    // Calculate totals based on split type
    const { currentTotal, perPartTotal, commission, finalTotal } = useMemo(() => {
        let base = ticket.total;
        let perPart = base;

        if (splitType === 'equal_parts' && equalParts > 1) {
            perPart = base / equalParts;
        }

        // Apply card commission
        let comm = 0;
        if (paymentMethod === 'card' && cardCommission > 0) {
            comm = (perPart * cardCommission) / 100;
        }

        return {
            currentTotal: base,
            perPartTotal: perPart,
            commission: comm,
            finalTotal: perPart + comm
        };
    }, [ticket.total, splitType, equalParts, paymentMethod, cardCommission]);

    // Calculate change for cash
    const cashPaid = parseFloat(cashAmount) || 0;
    const change = cashPaid > 0 ? cashPaid - finalTotal : 0;

    // Get seats for split by seats
    const itemsBySeat = useMemo(() => {
        if (!isTable) return new Map();
        return getItemsBySeat(tableTicket.items);
    }, [isTable, tableTicket]);

    const handleConfirm = () => {
        if (!paymentMethod) return;

        const paymentInfo: PaymentInfo = {
            method: paymentMethod,
            splitType,
            equalParts: splitType === 'equal_parts' ? equalParts : undefined,
            amountPaid: paymentMethod === 'cash' ? cashPaid : finalTotal,
            change: paymentMethod === 'cash' && change > 0 ? change : undefined,
            commission: paymentMethod === 'card' ? commission : undefined,
            finalTotal
        };

        onConfirmPayment(paymentInfo);
    };

    const canConfirm = paymentMethod && (paymentMethod !== 'cash' || cashPaid >= finalTotal);

    const handleBillClick = (amount: number) => {
        const current = parseFloat(cashAmount) || 0;
        setCashAmount(String(current + amount));
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    onClick={e => e.stopPropagation()}
                    className="bg-zinc-900 rounded-2xl w-full max-w-md max-h-[85vh] overflow-hidden flex flex-col border border-zinc-700"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                        <div>
                            <h2 className="text-lg font-bold text-white">Cobrar</h2>
                            <p className="text-sm text-zinc-400">
                                {isTable ? `Mesa ${tableTicket.tableLabel}` : (ticket as TakeoutOrder).customerName}
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-zinc-800 rounded-lg transition-colors"
                        >
                            <IconX size={20} className="text-zinc-400" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {/* Total */}
                        <div className="text-center py-3 bg-zinc-800/50 rounded-xl">
                            <p className="text-sm text-zinc-400 mb-1">Total a cobrar</p>
                            <p className="text-3xl font-bold text-emerald-400">${ticket.total.toFixed(2)}</p>
                        </div>

                        {/* Split Options */}
                        {isTable && tableTicket.seatCount > 1 && (
                            <div className="space-y-2">
                                <p className="text-sm text-zinc-400 font-medium">Dividir cuenta</p>
                                <div className="grid grid-cols-3 gap-2">
                                    <button
                                        onClick={() => setSplitType('full')}
                                        className={clsx(
                                            "py-2 px-3 rounded-lg text-sm font-medium transition-colors",
                                            splitType === 'full'
                                                ? "bg-emerald-500 text-white"
                                                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                                        )}
                                    >
                                        Completa
                                    </button>
                                    <button
                                        onClick={() => setSplitType('by_seats')}
                                        className={clsx(
                                            "py-2 px-3 rounded-lg text-sm font-medium transition-colors",
                                            splitType === 'by_seats'
                                                ? "bg-emerald-500 text-white"
                                                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                                        )}
                                    >
                                        Por sillas
                                    </button>
                                    <button
                                        onClick={() => setSplitType('equal_parts')}
                                        className={clsx(
                                            "py-2 px-3 rounded-lg text-sm font-medium transition-colors",
                                            splitType === 'equal_parts'
                                                ? "bg-emerald-500 text-white"
                                                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                                        )}
                                    >
                                        Partes iguales
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* By Seats breakdown */}
                        {splitType === 'by_seats' && isTable && (
                            <div className="space-y-2 p-3 bg-zinc-800/30 rounded-xl">
                                {Array.from(itemsBySeat.entries()).map(([seat, items]) => (
                                    <div key={seat} className="flex justify-between items-center py-1">
                                        <span className="text-sm text-zinc-300 flex items-center gap-2">
                                            <IconUser size={14} />
                                            {seat === 0 ? 'Sin asignar' : `Silla ${seat}`}
                                        </span>
                                        <span className="text-sm font-mono text-white">
                                            ${calculateSeatTotal(items).toFixed(2)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Equal parts selector */}
                        {splitType === 'equal_parts' && (
                            <div className="space-y-2 p-3 bg-zinc-800/30 rounded-xl">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-zinc-300">Número de personas</span>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setEqualParts(Math.max(2, equalParts - 1))}
                                            className="w-8 h-8 bg-zinc-700 hover:bg-zinc-600 rounded-lg text-white font-bold"
                                        >
                                            -
                                        </button>
                                        <span className="w-8 text-center text-white font-bold">{equalParts}</span>
                                        <button
                                            onClick={() => setEqualParts(equalParts + 1)}
                                            className="w-8 h-8 bg-zinc-700 hover:bg-zinc-600 rounded-lg text-white font-bold"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center pt-2 border-t border-zinc-700">
                                    <span className="text-sm text-zinc-400">Por persona:</span>
                                    <span className="text-lg font-bold text-emerald-400">
                                        ${perPartTotal.toFixed(2)}
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Payment Method */}
                        <div ref={paymentSectionRef} className="space-y-2">
                            <p className="text-sm text-zinc-400 font-medium">Método de pago</p>
                            <div className="grid grid-cols-3 gap-2">
                                <button
                                    onClick={() => setPaymentMethod('cash')}
                                    className={clsx(
                                        "py-3 px-3 rounded-xl text-sm font-medium transition-colors flex flex-col items-center gap-1",
                                        paymentMethod === 'cash'
                                            ? "bg-emerald-500 text-white"
                                            : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                                    )}
                                >
                                    <IconCash size={24} />
                                    <span>Efectivo</span>
                                </button>
                                <button
                                    onClick={() => setPaymentMethod('card')}
                                    className={clsx(
                                        "py-3 px-3 rounded-xl text-sm font-medium transition-colors flex flex-col items-center gap-1",
                                        paymentMethod === 'card'
                                            ? "bg-blue-500 text-white"
                                            : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                                    )}
                                >
                                    <IconCreditCard size={24} />
                                    <span>Tarjeta</span>
                                </button>
                                <button
                                    onClick={() => setPaymentMethod('transfer')}
                                    className={clsx(
                                        "py-3 px-3 rounded-xl text-sm font-medium transition-colors flex flex-col items-center gap-1",
                                        paymentMethod === 'transfer'
                                            ? "bg-purple-500 text-white"
                                            : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                                    )}
                                >
                                    <IconDeviceMobile size={24} />
                                    <span>Transferencia</span>
                                </button>
                            </div>
                        </div>

                        {/* Cash amount input */}
                        {paymentMethod === 'cash' && (
                            <div className="space-y-3 p-3 bg-zinc-800/30 rounded-xl">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="number"
                                        value={cashAmount}
                                        onChange={e => setCashAmount(e.target.value)}
                                        placeholder="0.00"
                                        className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white text-xl font-mono text-center focus:outline-none focus:border-emerald-500"
                                    />
                                    <button
                                        onClick={() => setCashAmount('')}
                                        className="p-3 bg-zinc-700 hover:bg-zinc-600 rounded-lg text-zinc-400"
                                    >
                                        <IconX size={20} />
                                    </button>
                                </div>

                                {/* Quick bill buttons */}
                                <div className="grid grid-cols-3 gap-2">
                                    {BILL_AMOUNTS.map(amount => (
                                        <button
                                            key={amount}
                                            onClick={() => handleBillClick(amount)}
                                            className="py-2 bg-zinc-700 hover:bg-zinc-600 rounded-lg text-white font-medium text-sm"
                                        >
                                            +${amount}
                                        </button>
                                    ))}
                                </div>

                                {/* Change display */}
                                {cashPaid >= finalTotal && (
                                    <div className="flex justify-between items-center pt-2 border-t border-zinc-700">
                                        <span className="text-sm text-zinc-400">Cambio:</span>
                                        <span className="text-xl font-bold text-amber-400">
                                            ${change.toFixed(2)}
                                        </span>
                                    </div>
                                )}
                                {cashPaid > 0 && cashPaid < finalTotal && (
                                    <p className="text-sm text-red-400 text-center">
                                        Faltan ${(finalTotal - cashPaid).toFixed(2)}
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Card commission */}
                        {paymentMethod === 'card' && cardCommission > 0 && (
                            <div className="space-y-1 p-3 bg-blue-500/10 border border-blue-500/30 rounded-xl">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-zinc-400">Subtotal:</span>
                                    <span className="text-white">${perPartTotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm">
                                    <span className="text-zinc-400">Comisión ({cardCommission}%):</span>
                                    <span className="text-blue-400">+${commission.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between items-center pt-1 border-t border-zinc-700">
                                    <span className="text-white font-medium">Total:</span>
                                    <span className="text-lg font-bold text-blue-400">${finalTotal.toFixed(2)}</span>
                                </div>
                            </div>
                        )}

                        {/* Transfer instructions */}
                        {paymentMethod === 'transfer' && transferInstructions && (
                            <div className="p-3 bg-purple-500/10 border border-purple-500/30 rounded-xl">
                                <p className="text-sm text-purple-300 font-medium mb-2">Instrucciones de pago:</p>
                                <p className="text-sm text-zinc-300 whitespace-pre-wrap">{transferInstructions}</p>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="p-4 border-t border-zinc-800">
                        <motion.button
                            whileTap={{ scale: 0.98 }}
                            onClick={handleConfirm}
                            disabled={!canConfirm}
                            className={clsx(
                                "w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors",
                                canConfirm
                                    ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                                    : "bg-zinc-700 text-zinc-500 cursor-not-allowed"
                            )}
                        >
                            <IconCheck size={20} />
                            <span>Confirmar Pago</span>
                        </motion.button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
