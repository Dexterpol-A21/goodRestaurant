'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { IconX, IconUsers, IconCircle, IconRectangle } from '@tabler/icons-react';
import { MapElement, ElementType, Floor } from '../types';

interface TableConfigPanelProps {
    element: MapElement;
    floors: Floor[];
    currentFloorId: string;
    onUpdate: (id: string, updates: Partial<MapElement>) => void;
    onClose: () => void;
}

// Initial prefix - only Mesa, user can add more
const DEFAULT_PREFIXES = [
    { value: 'M', label: 'Mesa' },
];

// Shape options
const SHAPE_OPTIONS: { value: ElementType; label: string; icon: typeof IconCircle }[] = [
    { value: 'table-round', label: 'Redonda', icon: IconCircle },
    { value: 'table-rect', label: 'Rectangular', icon: IconRectangle },
];

export default function TableConfigPanel({
    element,
    floors,
    currentFloorId,
    onUpdate,
    onClose
}: TableConfigPanelProps) {
    // Parse existing label to get prefix and number
    const parseLabel = (label: string) => {
        const match = label.match(/^([A-Z]+)-?(\d+)$/i);
        if (match) {
            return { prefix: match[1].toUpperCase(), number: parseInt(match[2]) };
        }
        const numMatch = label.match(/(\d+)/);
        return { prefix: 'M', number: numMatch ? parseInt(numMatch[1]) : 1 };
    };

    const parsed = parseLabel(element.label);

    // Get suggested prefix based on floor name
    const getSuggestedPrefix = () => {
        const floor = floors.find(f => f.id === currentFloorId);
        if (!floor) return 'M';
        const name = floor.name.toLowerCase();
        if (name.includes('terraza') || name.includes('exterior')) return 'T';
        if (name.includes('privado') || name.includes('vip')) return 'P';
        if (name.includes('barra') || name.includes('bar')) return 'B';
        return 'M';
    };

    const [prefix, setPrefix] = useState(parsed.prefix || getSuggestedPrefix());
    const [tableNumber, setTableNumber] = useState(parsed.number || element.tableNumber || 1);
    const [seats, setSeats] = useState(element.seats || 4);
    const [shape, setShape] = useState<ElementType>(element.type);
    const [rotation, setRotation] = useState(element.rotation || 0);

    // Dynamic prefix management
    const [customPrefixes, setCustomPrefixes] = useState<{ value: string, label: string }[]>([]);
    const [showAddPrefix, setShowAddPrefix] = useState(false);
    const [newPrefixName, setNewPrefixName] = useState('');

    // All prefixes = default + custom
    const allPrefixes = [...DEFAULT_PREFIXES, ...customPrefixes];

    // Handle adding new prefix
    const handleAddPrefix = () => {
        if (newPrefixName.trim()) {
            const name = newPrefixName.trim();
            const prefixLetter = name[0].toUpperCase();

            // Check if prefix already exists
            if (!allPrefixes.some(p => p.value === prefixLetter)) {
                setCustomPrefixes([...customPrefixes, { value: prefixLetter, label: name }]);
                setPrefix(prefixLetter);
            } else {
                // Just select existing prefix
                setPrefix(prefixLetter);
            }

            setNewPrefixName('');
            setShowAddPrefix(false);
        }
    };

    // Generated label
    const generatedLabel = useMemo(() => {
        return `${prefix}-${String(tableNumber).padStart(2, '0')}`;
    }, [prefix, tableNumber]);

    // Sync state when element changes
    useEffect(() => {
        const parsed = parseLabel(element.label);
        setPrefix(parsed.prefix || getSuggestedPrefix());
        setTableNumber(parsed.number || element.tableNumber || 1);
        setSeats(element.seats || 4);
        setShape(element.type);
        setRotation(element.rotation || 0);
    }, [element]);

    const handleSave = () => {
        const updates: Partial<MapElement> = {
            label: generatedLabel,
            tableNumber,
            seats,
            type: shape,
            rotation,
        };

        // Adjust dimensions when changing shape
        if (shape !== element.type) {
            if (shape === 'table-round') {
                const size = Math.min(element.width, element.height);
                updates.width = size;
                updates.height = size;
            }
        }

        onUpdate(element.id, updates);
        onClose();
    };

    const handleRotate = () => {
        const newRotation = (rotation + 90) % 360;
        setRotation(newRotation);
        if (shape === 'table-rect') {
            onUpdate(element.id, {
                width: element.height,
                height: element.width,
                rotation: newRotation
            });
        }
    };

    const currentFloor = floors.find(f => f.id === currentFloorId);

    return (
        <>
            {/* Backdrop */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
                onClick={onClose}
            />

            {/* Panel - Responsive */}
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="fixed left-2 right-2 md:left-1/2 md:right-auto top-1/2 md:-translate-x-1/2 -translate-y-1/2 bg-zinc-900/95 backdrop-blur-md border border-zinc-700/50 rounded-xl md:rounded-2xl shadow-2xl p-4 md:p-6 md:w-[400px] max-h-[85vh] overflow-y-auto z-[101]"
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center">
                            <IconUsers size={20} className="text-red-500" />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-white">Configurar Mesa</h3>
                            <p className="text-xs text-zinc-500">{currentFloor?.name || 'Piso'}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                    >
                        <IconX size={18} />
                    </button>
                </div>

                <div className="space-y-6">
                    {/* ===== IDENTIFICACIÓN ===== */}
                    <div className="bg-zinc-800/50 rounded-xl p-4">
                        <label className="block text-xs text-zinc-500 mb-4 uppercase tracking-wider">
                            Identificación
                        </label>

                        {/* Prefix Selector - Dynamic with add button */}
                        <div className="mb-4">
                            <label className="block text-[10px] text-zinc-600 mb-2">Área / Prefijo</label>
                            <div className="flex flex-wrap gap-2">
                                {allPrefixes.map(opt => (
                                    <button
                                        key={opt.value}
                                        onClick={() => setPrefix(opt.value)}
                                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${prefix === opt.value
                                            ? 'bg-red-500 text-white'
                                            : 'bg-zinc-900 border border-zinc-700 text-zinc-400 hover:border-zinc-600'
                                            }`}
                                    >
                                        <span className="font-bold">{opt.value}</span>
                                        <span className="ml-1 text-xs opacity-70">{opt.label}</span>
                                    </button>
                                ))}

                                {/* Add new prefix button */}
                                {!showAddPrefix ? (
                                    <button
                                        onClick={() => setShowAddPrefix(true)}
                                        className="w-10 h-10 rounded-lg bg-zinc-900 border border-dashed border-zinc-600 text-zinc-500 hover:border-red-500 hover:text-red-500 transition-colors flex items-center justify-center text-xl"
                                    >
                                        +
                                    </button>
                                ) : (
                                    <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-600 rounded-lg px-2 py-1">
                                        <input
                                            type="text"
                                            placeholder="Nombre área..."
                                            value={newPrefixName}
                                            onChange={(e) => setNewPrefixName(e.target.value)}
                                            className="bg-transparent text-white text-sm w-24 focus:outline-none"
                                            autoFocus
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && newPrefixName.trim()) {
                                                    handleAddPrefix();
                                                } else if (e.key === 'Escape') {
                                                    setShowAddPrefix(false);
                                                    setNewPrefixName('');
                                                }
                                            }}
                                        />
                                        <span className="text-zinc-500 text-xs">→</span>
                                        <span className="text-red-500 font-bold">
                                            {newPrefixName.trim() ? newPrefixName.trim()[0].toUpperCase() : '?'}
                                        </span>
                                        <button
                                            onClick={handleAddPrefix}
                                            disabled={!newPrefixName.trim()}
                                            className="text-green-500 hover:text-green-400 disabled:opacity-50"
                                        >
                                            ✓
                                        </button>
                                        <button
                                            onClick={() => { setShowAddPrefix(false); setNewPrefixName(''); }}
                                            className="text-zinc-500 hover:text-zinc-400"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Number - Counter style */}
                        <div className="mb-4">
                            <label className="block text-[10px] text-zinc-600 mb-2">Número</label>
                            <div className="flex items-center justify-center gap-3 bg-zinc-900 border border-zinc-700 rounded-xl p-3">
                                <button
                                    onClick={() => setTableNumber(Math.max(1, tableNumber - 1))}
                                    className="w-10 h-10 rounded-full flex items-center justify-center text-red-500 hover:bg-red-500/10 active:bg-red-500/20 transition-colors text-2xl font-light"
                                >
                                    −
                                </button>
                                <span
                                    className="text-white font-extrabold min-w-[60px] text-center"
                                    style={{
                                        fontSize: '32px',
                                        fontFamily: "'Manrope', system-ui, sans-serif",
                                    }}
                                >
                                    {String(tableNumber).padStart(2, '0')}
                                </span>
                                <button
                                    onClick={() => setTableNumber(Math.min(99, tableNumber + 1))}
                                    className="w-10 h-10 rounded-full flex items-center justify-center text-red-500 hover:bg-red-500/10 active:bg-red-500/20 transition-colors text-2xl font-light"
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        {/* Preview - Table visualization below */}
                        <div className="flex flex-col items-center">
                            <label className="block text-[10px] text-zinc-600 mb-2">Vista Previa</label>
                            <div className={`w-24 h-24 flex items-center justify-center border-2 border-zinc-600 bg-zinc-950 ${shape === 'table-round' ? 'rounded-full' : 'rounded-xl'}`}>
                                <span
                                    className="text-white font-bold"
                                    style={{ fontSize: '18px' }}
                                >
                                    {generatedLabel}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* ===== GEOMETRÍA ===== */}
                    <div className="bg-zinc-800/50 rounded-xl p-4">
                        <label className="block text-xs text-zinc-500 mb-3 uppercase tracking-wider">
                            Forma
                        </label>

                        {/* Shape Selector */}
                        <div className="grid grid-cols-2 gap-2">
                            {SHAPE_OPTIONS.map(opt => {
                                const Icon = opt.icon;
                                const isActive = shape === opt.value;
                                return (
                                    <button
                                        key={opt.value}
                                        onClick={() => setShape(opt.value)}
                                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${isActive
                                            ? 'bg-red-500/20 border-red-500 text-red-400'
                                            : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-600'
                                            }`}
                                    >
                                        <Icon size={28} stroke={1.5} />
                                        <span className="text-xs font-medium">{opt.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* ===== CAPACIDAD - Nest Thermostat Style ===== */}
                    <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-6">
                        <label className="block text-xs text-zinc-500 mb-4 uppercase tracking-wider text-center">
                            Capacidad
                        </label>

                        {/* Thermostat Style Control */}
                        <div className="flex items-center justify-center gap-4">
                            {/* Minus Button */}
                            <button
                                onClick={() => setSeats(Math.max(1, seats - 1))}
                                className="w-14 h-14 rounded-full flex items-center justify-center text-red-500 hover:bg-red-500/10 active:bg-red-500/20 transition-colors text-3xl font-light"
                            >
                                −
                            </button>

                            {/* Central Display */}
                            <div className="flex flex-col items-center">
                                <span
                                    className="text-white font-extrabold leading-none"
                                    style={{
                                        fontSize: '48px',
                                        fontFamily: "'Manrope', system-ui, sans-serif",
                                    }}
                                >
                                    {seats}
                                </span>
                                <span className="text-xs text-zinc-500 mt-1 uppercase tracking-wider">
                                    Personas
                                </span>
                            </div>

                            {/* Plus Button */}
                            <button
                                onClick={() => setSeats(Math.min(30, seats + 1))}
                                className="w-14 h-14 rounded-full flex items-center justify-center text-red-500 hover:bg-red-500/10 active:bg-red-500/20 transition-colors text-3xl font-light"
                            >
                                +
                            </button>
                        </div>
                    </div>

                    {/* Save button */}
                    <button
                        onClick={handleSave}
                        className="w-full py-4 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-xl transition-colors text-lg"
                    >
                        Guardar Cambios
                    </button>
                </div>
            </motion.div>
        </>
    );
}
