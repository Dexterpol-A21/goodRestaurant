import * as React from "react"
import { IconChevronUp, IconChevronDown, IconMinus, IconPlus } from "@tabler/icons-react"
import { cn } from "@/lib/utils"

interface NumberInputProps {
    value: number
    onChange: (value: number) => void
    min?: number
    max?: number
    step?: number
    prefix?: string
    suffix?: string
    className?: string
    size?: 'sm' | 'md' | 'lg'
    variant?: 'default' | 'stepper' | 'inline'
}

export function NumberInput({
    value,
    onChange,
    min = 0,
    max = 999999,
    step = 1,
    prefix,
    suffix,
    className,
    size = 'md',
    variant = 'default'
}: NumberInputProps) {
    const increment = () => onChange(Math.min(max, value + step))
    const decrement = () => onChange(Math.max(min, value - step))

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = parseFloat(e.target.value) || 0
        onChange(Math.max(min, Math.min(max, newValue)))
    }

    const sizeClasses = {
        sm: 'h-8 text-xs',
        md: 'h-10 text-sm',
        lg: 'h-12 text-base'
    }

    const buttonSizes = {
        sm: 'w-6',
        md: 'w-8',
        lg: 'w-10'
    }

    // Stepper variant (horizontal +/- buttons)
    if (variant === 'stepper') {
        return (
            <div className={cn("flex items-center gap-1", className)}>
                <button
                    type="button"
                    onClick={decrement}
                    disabled={value <= min}
                    className={cn(
                        "flex items-center justify-center rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors",
                        sizeClasses[size],
                        buttonSizes[size]
                    )}
                >
                    <IconMinus size={size === 'sm' ? 12 : size === 'md' ? 14 : 16} />
                </button>
                <div className={cn(
                    "flex items-center justify-center min-w-[3rem] px-2 bg-zinc-900 rounded-lg font-bold text-white",
                    sizeClasses[size]
                )}>
                    {prefix && <span className="text-zinc-500 mr-1">{prefix}</span>}
                    <span>{value}</span>
                    {suffix && <span className="text-zinc-500 ml-1">{suffix}</span>}
                </div>
                <button
                    type="button"
                    onClick={increment}
                    disabled={value >= max}
                    className={cn(
                        "flex items-center justify-center rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors",
                        sizeClasses[size],
                        buttonSizes[size]
                    )}
                >
                    <IconPlus size={size === 'sm' ? 12 : size === 'md' ? 14 : 16} />
                </button>
            </div>
        )
    }

    // Inline variant (compact with arrows on right)
    if (variant === 'inline') {
        return (
            <div className={cn(
                "flex items-center bg-zinc-800 border border-zinc-700 rounded-lg overflow-hidden focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500/30",
                sizeClasses[size],
                className
            )}>
                {prefix && (
                    <span className="text-red-400 font-bold px-2 shrink-0">{prefix}</span>
                )}
                <input
                    type="number"
                    value={value}
                    onChange={handleChange}
                    min={min}
                    max={max}
                    step={step}
                    className="w-full bg-transparent px-2 text-white font-bold focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                {suffix && (
                    <span className="text-zinc-500 text-xs pr-2 shrink-0">{suffix}</span>
                )}
                <div className="flex flex-col border-l border-zinc-700 shrink-0">
                    <button
                        type="button"
                        onClick={increment}
                        disabled={value >= max}
                        className="flex-1 px-1.5 hover:bg-zinc-700 text-zinc-500 hover:text-white disabled:opacity-30 transition-colors"
                    >
                        <IconChevronUp size={12} />
                    </button>
                    <div className="h-px bg-zinc-700" />
                    <button
                        type="button"
                        onClick={decrement}
                        disabled={value <= min}
                        className="flex-1 px-1.5 hover:bg-zinc-700 text-zinc-500 hover:text-white disabled:opacity-30 transition-colors"
                    >
                        <IconChevronDown size={12} />
                    </button>
                </div>
            </div>
        )
    }

    // Default variant
    return (
        <div className={cn(
            "flex items-center bg-zinc-800 border border-zinc-700 rounded-lg overflow-hidden focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500/30",
            sizeClasses[size],
            className
        )}>
            <div className="flex-1 relative flex items-center justify-center">
                {prefix && (
                    <span className="absolute left-2 text-emerald-400 font-bold text-xs">{prefix}</span>
                )}
                <input
                    type="number"
                    value={value}
                    onChange={handleChange}
                    min={min}
                    max={max}
                    step={step}
                    className="w-full bg-transparent text-white font-bold focus:outline-none text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                {suffix && (
                    <span className="absolute right-2 text-zinc-500 text-xs">{suffix}</span>
                )}
            </div>
            <div className="flex flex-col h-full border-l border-zinc-700 shrink-0">
                <button
                    type="button"
                    onClick={increment}
                    disabled={value >= max}
                    className="flex-1 px-2 hover:bg-zinc-700 text-zinc-400 hover:text-white disabled:opacity-30 transition-colors flex items-center justify-center"
                >
                    <IconChevronUp size={14} />
                </button>
                <div className="h-px bg-zinc-700" />
                <button
                    type="button"
                    onClick={decrement}
                    disabled={value <= min}
                    className="flex-1 px-2 hover:bg-zinc-700 text-zinc-400 hover:text-white disabled:opacity-30 transition-colors flex items-center justify-center"
                >
                    <IconChevronDown size={14} />
                </button>
            </div>
        </div>
    )
}
