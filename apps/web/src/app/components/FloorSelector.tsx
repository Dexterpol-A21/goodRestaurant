'use client';

import { useState, useRef, useEffect } from 'react';
import { IconChevronDown, IconPlus, IconTrash, IconLayersIntersect } from '@tabler/icons-react';
import { Floor } from '../types';
import clsx from 'clsx';

interface FloorSelectorProps {
    floors: Floor[];
    currentFloorId: string;
    onFloorChange: (floorId: string) => void;
    onAddFloor: () => void;
    onDeleteFloor: (floorId: string) => void;
    onRenameFloor: (floorId: string, name: string) => void;
    isEditing: boolean;
    stats?: {
        activeTables: number;
        totalAmount: number;
    };
    role?: 'admin' | 'waiter' | 'kitchen';
}

export default function FloorSelector({
    floors,
    currentFloorId,
    onFloorChange,
    onAddFloor,
    onDeleteFloor,
    onRenameFloor,
    isEditing,
    stats,
    role
}: FloorSelectorProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isRenamingCurrent, setIsRenamingCurrent] = useState(false);
    const [editName, setEditName] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    const sortedFloors = [...floors].sort((a, b) => b.order - a.order);
    const currentFloor = floors.find(f => f.id === currentFloorId);

    useEffect(() => {
        if (isRenamingCurrent && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [isRenamingCurrent]);

    const handleStartRename = () => {
        if (!isEditing || !currentFloor) return;
        setEditName(currentFloor.name);
        setIsRenamingCurrent(true);
    };

    const handleSaveRename = () => {
        if (currentFloor && editName.trim()) {
            onRenameFloor(currentFloor.id, editName.trim());
        }
        setIsRenamingCurrent(false);
        setEditName('');
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSaveRename();
        } else if (e.key === 'Escape') {
            setIsRenamingCurrent(false);
            setEditName('');
        }
    };

    return (
        <div className="relative">
            <div className="flex items-center gap-2">

                {isRenamingCurrent ? (
                    <input
                        ref={inputRef}
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onBlur={handleSaveRename}
                        onKeyDown={handleKeyDown}
                        className="bg-zinc-800 border border-red-500 rounded px-2 py-1 text-white text-lg font-bold outline-none min-w-[120px]"
                    />
                ) : (
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        onDoubleClick={handleStartRename}
                        className="flex items-center gap-2 hover:text-white transition-colors group"
                        title={isEditing ? "Click para cambiar piso • Doble click para renombrar" : "Click para cambiar piso"}
                    >
                        <span className="hidden md:inline text-lg font-bold">{currentFloor?.name || 'Piso'}</span>
                        <IconChevronDown
                            size={16}
                            stroke={1.5}
                            className={clsx(
                                "text-zinc-500 transition-transform",
                                isExpanded && "rotate-180"
                            )}
                        />
                    </button>
                )}
            </div>

            {isExpanded && (
                <>
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsExpanded(false)}
                    />
                    <div className="absolute top-full left-0 mt-2 bg-zinc-900/95 backdrop-blur-md border border-zinc-700/50 rounded-xl shadow-2xl overflow-hidden min-w-[200px] z-50">
                        {/* Mobile-only header with stats */}
                        <div className="p-2 border-b border-zinc-700/50 md:hidden">
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-xs text-zinc-500 font-medium">Seleccionar piso</span>
                                <span className="text-[10px] text-zinc-600">{floors.length} pisos</span>
                            </div>
                            {stats && (
                                <div className="flex items-center justify-between bg-zinc-800/50 rounded px-2 py-1">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] text-zinc-500">Activas</span>
                                        <span className="text-xs font-medium text-white">{stats.activeTables}</span>
                                    </div>
                                    {role !== 'waiter' && (
                                        <>
                                            <div className="w-px h-6 bg-zinc-700/50" />
                                            <div className="flex flex-col items-end">
                                                <span className="text-[10px] text-zinc-500">Venta Total</span>
                                                <span className="text-xs font-bold text-emerald-400">${stats.totalAmount}</span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                        <div className="max-h-[300px] overflow-y-auto">
                            {sortedFloors.map((floor) => (
                                <div
                                    key={floor.id}
                                    className={clsx(
                                        "flex items-center gap-3 px-3 py-2.5 transition-colors group cursor-pointer",
                                        floor.id === currentFloorId
                                            ? "bg-red-500/20 text-white"
                                            : "text-zinc-300 hover:bg-zinc-800"
                                    )}
                                    onClick={() => {
                                        onFloorChange(floor.id);
                                        setIsExpanded(false);
                                    }}
                                >
                                    <div className={clsx(
                                        "w-2 h-2 rounded-full",
                                        floor.id === currentFloorId ? "bg-red-500" : "bg-zinc-600"
                                    )} />
                                    <span className="flex-1 text-sm font-medium">{floor.name}</span>

                                    {isEditing && floors.length > 1 && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onDeleteFloor(floor.id);
                                            }}
                                            className="opacity-0 group-hover:opacity-100 p-1 text-zinc-500 hover:text-red-400 transition-all"
                                            title="Eliminar piso"
                                        >
                                            <IconTrash size={14} stroke={1.5} />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>

                        {isEditing && (
                            <button
                                onClick={() => {
                                    onAddFloor();
                                    setIsExpanded(false);
                                }}
                                className="w-full px-3 py-2.5 flex items-center gap-3 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors border-t border-zinc-700/50"
                            >
                                <IconPlus size={14} stroke={1.5} />
                                <span className="text-sm">Agregar piso</span>
                            </button>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
