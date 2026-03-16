'use client';

import {
    InventoryItem,
    getStockStatus,
    getStatusColor,
    getCategoryColor,
    InventoryCategory
} from '../inventoryTypes';
import {
    IconMeat,
    IconCarrot,
    IconCheese,
    IconBottle,
    IconPackage,
    IconBread,
    IconAdjustments
} from '@tabler/icons-react';
import clsx from 'clsx';

interface InventoryCardProps {
    item: InventoryItem;
    onAdjust: (item: InventoryItem) => void;
    onClick?: () => void;
}

const getCategoryIcon = (category: InventoryCategory) => {
    switch (category) {
        case 'meat': return IconMeat;
        case 'produce': return IconCarrot;
        case 'dairy': return IconCheese;
        case 'alcohol': return IconBottle;
        case 'bakery': return IconBread;
        default: return IconPackage;
    }
};

export default function InventoryCard({ item, onAdjust, onClick }: InventoryCardProps) {
    const status = getStockStatus(item.currentStock, item.minThreshold, item.idealStock);
    const statusColor = getStatusColor(status);
    const Icon = getCategoryIcon(item.category);
    const isCritical = status === 'critical';

    // Calculate percentage for progress bar (capped at 100%)
    const percentage = Math.min(100, Math.max(0, (item.currentStock / item.idealStock) * 100));

    return (
        <div
            onClick={onClick}
            className={clsx(
                "bg-zinc-900 border rounded-2xl p-4 flex flex-col justify-between group relative overflow-hidden transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-black/50 hover:bg-zinc-800/80",
                isCritical ? "border-red-500/50" : "border-zinc-800 hover:border-zinc-700",
                onClick && "cursor-pointer"
            )}
        >
            {/* Header: Icon, Name, Cost */}
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <div className={clsx(
                        "w-10 h-10 rounded-lg flex items-center justify-center",
                        getCategoryColor(item.category)
                    )}>
                        <Icon size={20} />
                    </div>
                    <div>
                        <h3 className="font-bold text-zinc-100">{item.name}</h3>
                        <p className="text-xs text-zinc-500">${item.costAvg.toFixed(2)} / {item.unit}</p>
                    </div>
                </div>
                <button
                    onClick={() => onAdjust(item)}
                    className="p-2 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                >
                    <IconAdjustments size={18} />
                </button>
            </div>

            {/* Progress Bar & Stats */}
            <div className="space-y-2">
                <div className="flex items-end justify-between text-sm">
                    <span className="text-zinc-400 font-medium">
                        {item.currentStock} <span className="text-zinc-600 text-xs">{item.unit}</span>
                    </span>
                    <span className="text-zinc-600 text-xs">
                        Meta: {item.idealStock} {item.unit}
                    </span>
                </div>

                <div className="h-3 w-full bg-zinc-800 rounded-full overflow-hidden relative">
                    {/* Background markers for min threshold */}
                    <div
                        className="absolute top-0 bottom-0 w-0.5 bg-red-900/50 z-10"
                        style={{ left: `${(item.minThreshold / item.idealStock) * 100}%` }}
                        title="Stock Mínimo"
                    />

                    <div
                        className={clsx("h-full transition-all duration-500 rounded-full", statusColor)}
                        style={{ width: `${percentage}%` }}
                    />
                </div>

                {/* Yield / Potential Display */}
                {(item.type === 'ingredient' && (item.estimatedYield || 0) > 0) && (
                    <div className="mt-2 pt-2 border-t border-zinc-800/50 flex justify-between items-center text-xs">
                        <span className="text-zinc-500">Rendimiento Est.:</span>
                        <span className="text-blue-400 font-medium">
                            ~{Math.floor(item.currentStock * (item.estimatedYield || 1))} porciones
                        </span>
                    </div>
                )}

                {/* Recipe Composite Display */}
                {item.type === 'product_composite' && item.recipe && (
                    <div className="mt-2 pt-2 border-t border-zinc-800/50 space-y-1">
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-zinc-500">Disponible (Receta):</span>
                            <span className="text-purple-400 font-medium">
                                {item.currentStock} pz
                            </span>
                        </div>
                        <div className="text-[10px] text-zinc-600 truncate">
                            {item.recipe.length} ingredientes vinculados
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
