import clsx from 'clsx';
import { MenuIconName, MenuColorName, COLOR_CLASSES } from '../../menuEditorTypes';
import { getIconComponent } from '../IconPicker';
import { ReactNode } from 'react';

interface MenuItemCardProps {
    name: string;
    price?: number | string;
    description?: string;
    icon: MenuIconName;
    color: MenuColorName;
    onClick?: () => void;
    isSelected?: boolean;
    isActive?: boolean;
    badges?: ReactNode[];
    disabled?: boolean;
    className?: string; // For additional custom styling if needed
}

export function MenuItemCard({
    name,
    price,
    description,
    icon,
    color,
    onClick,
    isSelected,
    isActive, // e.g. for "In Cart" highlighting
    badges,
    disabled,
    className
}: MenuItemCardProps) {
    const ItemIcon = getIconComponent(icon);
    const colorClasses = COLOR_CLASSES[color];

    // Determine border/ring style based on state
    // Determine border/ring style based on state
    let ringClass = "";

    if (isSelected) {
        // Edit mode selection
        ringClass = `ring-2 ${colorClasses.ring}`;
    } else if (isActive) {
        // Cart/Active selection
        ringClass = `ring-2 ${colorClasses.ring}`;
    }

    // Dynamic style for selection ring color opacity
    const colorRgb: Record<string, string> = {
        red: '239,68,68', orange: '249,115,22', amber: '245,158,11', yellow: '234,179,8',
        lime: '132,204,22', green: '34,197,94', emerald: '16,185,129', cyan: '6,182,212',
        blue: '59,130,246', indigo: '99,102,241', purple: '168,85,247', pink: '236,72,153',
    };
    const rgb = colorRgb[color] || colorRgb.red;

    const style = (isSelected || isActive) ? {
        border: `2px solid rgba(${rgb}, 0.6)`,
        boxShadow: `0 0 0 3px rgba(${rgb}, 0.2)`
    } : undefined;

    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={clsx(
                "group flex items-stretch bg-zinc-900/80 backdrop-blur-sm border rounded-xl overflow-hidden text-left relative active:scale-[0.98] transition-all shadow-sm hover:shadow-md",
                !isSelected && !isActive && "border-zinc-800 hover:border-zinc-600",
                disabled && "opacity-50 grayscale cursor-not-allowed",
                className
            )}
            style={style}
        >
            {/* Icon column */}
            <div className={clsx(
                "w-16 shrink-0 flex items-center justify-center transition-colors",
                colorClasses.bg + "/20"
            )}>
                <ItemIcon
                    size={32}
                    className={clsx(
                        colorClasses.text,
                        "group-hover:scale-110 transition-transform"
                    )}
                />
            </div>

            {/* Content column */}
            <div className="flex-1 p-3 min-w-0 flex flex-col justify-center">
                <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-white text-sm leading-tight truncate">
                        {name}
                    </h3>
                    {price !== undefined && (
                        <span className="text-white font-bold text-sm shrink-0">
                            {typeof price === 'number' ? `$${price}` : price}
                        </span>
                    )}
                </div>

                {description && (
                    <p className="text-zinc-500 text-xs mt-1 line-clamp-2 leading-snug">
                        {description}
                    </p>
                )}

                {badges && badges.length > 0 && (
                    <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                        {badges}
                    </div>
                )}
            </div>
        </button>
    );
}
