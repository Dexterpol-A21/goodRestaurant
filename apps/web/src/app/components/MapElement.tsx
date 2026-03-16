'use client';

import { motion, useMotionValue, useTransform } from 'framer-motion';
import { useState, useRef, useEffect } from 'react';
import {
    IconClock,
    IconUsers,
    IconDoor,
    IconStairs,
    IconBath,
    IconToolsKitchen2,
    IconServer,
    IconCashRegister,
    IconSofa,
    IconLink,
    IconUser,
    IconSparkles,
    IconLayoutSidebar
} from '@tabler/icons-react';
import clsx from 'clsx';
import {
    MapElement as MapElementType,
    EditorMode,
    GRID_SIZE,
    STATUS_COLORS,
    ELEMENT_COLORS,
    isTableType,
    isBarType
} from '../types';
import { getColorForGroup } from './TableJoinConnector';

interface UrgencySettings {
    level2Min: number;
    level3Min: number;
    level4Min: number;
}

interface MapElementProps {
    element: MapElementType;
    mode: EditorMode;
    isSelected: boolean;
    hasCollision?: boolean;
    joinGroupId?: string | null;
    allElements?: MapElementType[];
    urgencySettings?: UrgencySettings;
    onSelect: (id: string) => void;
    onDragEnd: (id: string, x: number, y: number, joinWithGroupId?: string) => void;
    onResize: (id: string, width: number, height: number) => void;
    onDoubleClick?: (id: string) => void;
    onTableClick?: (id: string) => void;
}

// Icon mapping for non-table elements
const ELEMENT_ICONS: Record<string, React.ComponentType<{ size?: number; stroke?: number }>> = {
    'table-bar': IconLayoutSidebar,
    'entrance': IconDoor,
    'stairs': IconStairs,
    'bathroom': IconBath,
    'kitchen': IconToolsKitchen2,
    'service-station': IconServer,
    'pos': IconCashRegister,
    'waiting-area': IconSofa,
};

// Check if two elements overlap
const checkOverlap = (
    x1: number, y1: number, w1: number, h1: number,
    x2: number, y2: number, w2: number, h2: number,
    threshold: number = 30
): boolean => {
    return !(
        x1 + w1 < x2 + threshold ||
        x2 + w2 < x1 + threshold ||
        y1 + h1 < y2 + threshold ||
        y2 + h2 < y1 + threshold
    );
};

export default function MapElementComponent({
    element,
    mode,
    isSelected,
    hasCollision = false,
    joinGroupId,
    allElements = [],
    urgencySettings = { level2Min: 20, level3Min: 30, level4Min: 45 },
    onSelect,
    onDragEnd,
    onResize,
    onDoubleClick,
    onTableClick,
}: MapElementProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [nearbyTableId, setNearbyTableId] = useState<string | null>(null);
    const dragStartPos = useRef({ x: 0, y: 0 });

    // Motion values for smooth dragging
    const x = useMotionValue(element.x);
    const y = useMotionValue(element.y);

    // Update motion values when element position changes (from parent)
    useEffect(() => {
        if (!isDragging) {
            x.set(element.x);
            y.set(element.y);
        }
    }, [element.x, element.y, isDragging, x, y]);

    const isTable = isTableType(element.type);
    const isRound = element.type === 'table-round';
    const isBar = isBarType(element.type);

    // Tables can always be dragged (different behavior per mode)
    const canDrag = isTable || mode === 'edit';

    // Find other tables in the same group
    const groupTables = joinGroupId
        ? allElements.filter(el => el.joinGroupId === joinGroupId && el.id !== element.id)
        : [];

    // Calculate combined label for joined tables
    const displayLabel = groupTables.length > 0
        ? `${element.label}+${groupTables.length}`
        : element.label;

    // Get connection color for joined tables
    const connectionColor = joinGroupId
        ? getColorForGroup(joinGroupId)
        : null;

    // Get colors based on type and status
    // eating = always green, other active states use time-based urgency colors
    const getColorClass = () => {
        if (!isTable || !element.status) {
            return ELEMENT_COLORS[element.type];
        }

        // Non-active states use their static colors
        if (element.status === 'free' || element.status === 'cleaning') {
            return STATUS_COLORS[element.status];
        }

        // Eating tables are always GREEN
        if (element.status === 'eating') {
            return 'bg-emerald-500/20 border-emerald-500 text-emerald-400';
        }

        // Other active states: apply urgency-based coloring (3 levels + amber-light default)
        const activeStates = ['waiting', 'ordering', 'waiting_food', 'bill', 'occupied'];
        if (activeStates.includes(element.status)) {
            const [mins] = (element.time || '0').split(':').map(Number);

            if (mins >= urgencySettings.level4Min) {
                return 'bg-red-500/20 border-red-500 text-red-400';
            } else if (mins >= urgencySettings.level3Min) {
                return 'bg-orange-500/20 border-orange-500 text-orange-400';
            } else if (mins >= urgencySettings.level2Min) {
                return 'bg-amber-500/20 border-amber-500 text-amber-400';
            } else {
                // Default: amber-light (less than level2Min)
                return 'bg-amber-300/20 border-amber-300 text-amber-300';
            }
        }

        return STATUS_COLORS[element.status];
    };

    const colorClass = getColorClass();

    // Snap to grid
    const snapToGrid = (value: number) => {
        return Math.round(value / GRID_SIZE) * GRID_SIZE;
    };

    // Find nearby table during drag
    const findNearbyTable = (currentX: number, currentY: number) => {
        if (!isTable) return null;

        for (const other of allElements) {
            if (other.id === element.id) continue;
            if (!isTableType(other.type)) continue;
            if (other.floorId !== element.floorId) continue;

            const overlaps = checkOverlap(
                currentX, currentY, element.width, element.height,
                other.x, other.y, other.width, other.height
            );

            if (overlaps) {
                return other.id;
            }
        }
        return null;
    };

    const handleDragStart = () => {
        setIsDragging(true);
        dragStartPos.current = { x: element.x, y: element.y };
    };

    const handleDrag = () => {
        if (!isDragging || !isTable) return;

        const currentX = x.get();
        const currentY = y.get();
        const nearby = findNearbyTable(currentX, currentY);
        setNearbyTableId(nearby);
    };

    const handleDragEnd = () => {
        setIsDragging(false);

        const currentX = x.get();
        const currentY = y.get();

        if (mode === 'edit') {
            // Edit mode: snap to grid and save position
            const newX = snapToGrid(currentX);
            const newY = snapToGrid(currentY);
            x.set(newX);
            y.set(newY);
            onDragEnd(element.id, newX, newY);
        } else if (mode === 'operative' && isTable) {
            // Operative mode: check if overlapping another table
            if (nearbyTableId) {
                // UNION! - notify parent about the join
                onDragEnd(element.id, element.x, element.y, nearbyTableId);
            }
            // Always return to original position with spring animation
            x.set(dragStartPos.current.x);
            y.set(dragStartPos.current.y);
        }

        setNearbyTableId(null);
    };

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation();

        // Ignore clicks that happen right after drag
        if (isDragging) return;

        if (mode === 'edit') {
            // In edit mode, single click on tables opens config panel
            if (isTable) {
                onDoubleClick?.(element.id);
            } else {
                onSelect(element.id);
            }
        } else if (mode === 'operative' && isTable) {
            // In operative mode, clicking tables triggers the table action
            // (empty tables open menu modal, occupied tables open ticket)
            onTableClick?.(element.id);
        } else {
            onSelect(element.id);
        }
    };

    // Resize handle component
    const ResizeHandle = ({ position }: { position: 'se' | 'sw' | 'ne' | 'nw' }) => {
        if (mode !== 'edit') return null;

        const positionClasses = {
            se: 'bottom-0 right-0 cursor-se-resize',
            sw: 'bottom-0 left-0 cursor-sw-resize',
            ne: 'top-0 right-0 cursor-ne-resize',
            nw: 'top-0 left-0 cursor-nw-resize',
        };

        const roundPositionStyles: Record<string, React.CSSProperties> = {
            se: { bottom: '10%', right: '10%', transform: 'translate(50%, 50%)' },
            sw: { bottom: '10%', left: '10%', transform: 'translate(-50%, 50%)' },
            ne: { top: '10%', right: '10%', transform: 'translate(50%, -50%)' },
            nw: { top: '10%', left: '10%', transform: 'translate(-50%, -50%)' },
        };

        return (
            <motion.div
                className={clsx(
                    "absolute w-4 h-4 bg-white rounded-full border-2 border-zinc-900 z-10",
                    "opacity-0 group-hover:opacity-100 transition-opacity",
                    !isRound && positionClasses[position]
                )}
                style={isRound ? roundPositionStyles[position] : { transform: 'translate(50%, 50%)' }}
                drag
                dragMomentum={false}
                onDrag={(_, info) => {
                    let newWidth = element.width;
                    let newHeight = element.height;

                    if (position === 'se') {
                        newWidth = Math.max(80, element.width + info.offset.x);
                        newHeight = Math.max(80, element.height + info.offset.y);
                    }

                    if (isRound) {
                        const maxDim = Math.max(newWidth, newHeight);
                        newWidth = maxDim;
                        newHeight = maxDim;
                    }

                    newWidth = snapToGrid(newWidth);
                    newHeight = snapToGrid(newHeight);

                    onResize(element.id, newWidth, newHeight);
                }}
            />
        );
    };

    // Render bar divisions
    const renderBarDivisions = () => {
        if (!isBar || !element.seats || element.seats <= 1) return null;

        const divisions = [];
        for (let i = 1; i < element.seats; i++) {
            const position = (i / element.seats) * 100;
            divisions.push(
                <div
                    key={i}
                    className="absolute top-0 bottom-0 w-px bg-zinc-600/50"
                    style={{ left: `${position}%` }}
                />
            );
        }
        return divisions;
    };

    const Icon = ELEMENT_ICONS[element.type];

    return (
        <motion.div
            drag={canDrag}
            dragMomentum={false}
            dragElastic={0}
            onDragStart={handleDragStart}
            onDrag={handleDrag}
            onDragEnd={handleDragEnd}
            style={{
                x,
                y,
                width: element.width,
                height: element.height,
                ...(connectionColor && {
                    borderColor: connectionColor,
                    borderStyle: 'dashed',
                    borderWidth: '3px',
                    boxShadow: `0 0 12px ${connectionColor}40`
                })
            }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
                opacity: 1,
                scale: isDragging ? 1.05 : 1,
            }}
            whileHover={{ scale: 1.02, zIndex: 50 }}
            onClick={handleClick}
            onDoubleClick={() => onDoubleClick?.(element.id)}
            className={clsx(
                "absolute flex flex-col items-center justify-center group",
                "border-2",
                colorClass,
                isRound ? "rounded-full" : "rounded-2xl",
                canDrag ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
                isSelected && mode === 'edit' && "ring-2 ring-white ring-offset-2 ring-offset-zinc-950",
                hasCollision && "ring-2 ring-red-500 ring-offset-2 ring-offset-zinc-950",
                mode === 'operative' && nearbyTableId && "ring-4 ring-emerald-500 ring-offset-2 ring-offset-zinc-950"
            )}
        >
            {/* Nearby table indicator (during drag) - ONLY in operative mode */}
            {mode === 'operative' && nearbyTableId && isDragging && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute -top-10 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-[10px] font-medium px-3 py-1 rounded-full whitespace-nowrap shadow-lg z-50"
                >
                    ¡Soltar para unir mesas!
                </motion.div>
            )}

            {/* Collision warning */}
            {hasCollision && (
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-red-500 text-white text-[10px] px-2 py-0.5 rounded whitespace-nowrap">
                    Colisión
                </div>
            )}

            {/* Timer Badge for tables - Color changes based on urgency level */}
            {isTable && element.time && !hasCollision && (
                (() => {
                    const [mins] = element.time.split(':').map(Number);

                    // eating = always green, other active states use time-based urgency colors
                    let timerColor = 'border-zinc-600 text-zinc-400';

                    if (element.status === 'eating') {
                        // Eating tables always have green timer
                        timerColor = 'border-emerald-500 text-emerald-400';
                    } else if (element.status === 'cleaning') {
                        timerColor = 'border-blue-500 text-blue-400';
                    } else {
                        // Other active states: 3 levels + amber-light default
                        const activeStates = ['waiting', 'ordering', 'waiting_food', 'bill', 'occupied'];
                        if (activeStates.includes(element.status || '')) {
                            if (mins >= urgencySettings.level4Min) {
                                timerColor = 'border-red-500 text-red-400';
                            } else if (mins >= urgencySettings.level3Min) {
                                timerColor = 'border-orange-500 text-orange-400';
                            } else if (mins >= urgencySettings.level2Min) {
                                timerColor = 'border-amber-500 text-amber-400';
                            } else {
                                // Default: amber-light
                                timerColor = 'border-amber-300 text-amber-300';
                            }
                        }
                    }

                    // Check if urgent (not eating, and time >= level2)
                    const isUrgent = element.status !== 'eating' && element.status !== 'cleaning' && mins >= urgencySettings.level2Min;

                    return (
                        <motion.div
                            className={clsx(
                                "absolute -top-4 left-1/2 -translate-x-1/2",
                                "bg-zinc-950/95 text-[11px] font-mono px-2.5 py-1 rounded-full",
                                "border-2 flex items-center gap-1.5 z-10",
                                timerColor
                            )}
                            animate={isUrgent ? {
                                scale: [1, 1.05, 1],
                            } : {}}
                            transition={isUrgent ? { duration: 1.5, repeat: Infinity } : {}}
                        >
                            <IconClock size={12} />
                            {element.time}
                        </motion.div>
                    );
                })()
            )}

            {/* Bar divisions */}
            {isBar && renderBarDivisions()}

            {/* Element Content - State-based info */}
            {isTable ? (
                <div className="flex flex-col items-center justify-center gap-0.5 text-center">
                    {/* Main Label - Dynamic size based on element dimensions */}
                    <span
                        className="font-bold tracking-tight leading-none"
                        style={{
                            fontFamily: 'system-ui',
                            fontSize: `${Math.min(element.width, element.height) * 0.25}px`
                        }}
                    >
                        {element.label}
                    </span>

                    {/* State-based secondary info */}
                    {element.status === 'free' && (
                        <span className="text-[10px] opacity-60 flex items-center gap-1 mt-1">
                            <IconUsers size={11} /> {element.seats || 4}
                        </span>
                    )}

                    {(element.status === 'waiting' || element.status === 'eating' || element.status === 'cleaning') && element.waiter && (
                        <span className="text-[10px] opacity-80 flex items-center gap-1 mt-1">
                            <IconUser size={10} /> {element.waiter}
                        </span>
                    )}


                </div>
            ) : (
                <>
                    {Icon && <Icon size={28} stroke={1.5} />}
                    <span className="text-xs font-medium mt-1">{element.label}</span>
                </>
            )}

            {/* Ripple wave animation for active tables (not eating/cleaning) */}
            {isTable && !isDragging && (() => {
                // Only show waves for active non-eating states
                const activeStatesWithWaves = ['waiting', 'ordering', 'waiting_food', 'bill', 'occupied'];
                if (!activeStatesWithWaves.includes(element.status || '')) return null;

                const [mins] = (element.time || '0').split(':').map(Number);

                // Determine level based on urgencySettings (3 levels: 2, 3, 4)
                let level = 0;
                if (mins >= urgencySettings.level4Min) level = 4;
                else if (mins >= urgencySettings.level3Min) level = 3;
                else if (mins >= urgencySettings.level2Min) level = 2;

                if (level === 0) return null;

                const waveStyle = { borderRadius: isRound ? '9999px' : '16px' };

                // Config per level - different colors for higher urgency (3 levels)
                const config = {
                    2: { waves: 1, duration: 3.0, opacity: 0.35, scale: 1.20, color: 'border-amber-500' },
                    3: { waves: 2, duration: 2.4, opacity: 0.45, scale: 1.30, color: 'border-orange-500' },
                    4: { waves: 3, duration: 1.5, opacity: 0.55, scale: 1.40, color: 'border-red-500' },
                }[level]!;

                return (
                    <>
                        {Array.from({ length: config.waves }).map((_, i) => (
                            <motion.div
                                key={i}
                                className={`absolute inset-0 border-2 ${config.color} pointer-events-none`}
                                initial={{ opacity: 0, scale: 1 }}
                                animate={{
                                    opacity: [0, config.opacity, 0],
                                    scale: [1, 1 + (config.scale - 1) * 0.5, config.scale],
                                }}
                                transition={{
                                    duration: config.duration,
                                    repeat: Infinity,
                                    ease: 'easeOut',
                                    delay: i * (config.duration / config.waves),
                                    times: [0, 0.2, 1]
                                }}
                                style={waveStyle}
                            />
                        ))}
                    </>
                );
            })()}

            {/* Resize Handles (only in edit mode) */}
            {mode === 'edit' && (
                <>
                    <ResizeHandle position="se" />
                </>
            )}
        </motion.div>
    );
}
