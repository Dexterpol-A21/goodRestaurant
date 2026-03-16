import clsx from 'clsx';
import { ReactNode } from 'react';

interface MenuGridProps {
    children: ReactNode;
    isEmpty?: boolean;
    emptyMessage?: string;
    emptySubMessage?: string;
    variant?: 'dots' | 'grid'; // dots for order creation, grid for editors
}

const BACKGROUND_STYLES = {
    dots: {
        backgroundColor: '#121214',
        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)',
        backgroundSize: '24px 24px'
    },
    grid: {
        backgroundColor: '#09090b',
        backgroundImage: `
            linear-gradient(to right, #27272a 1px, transparent 1px),
            linear-gradient(to bottom, #27272a 1px, transparent 1px)
        `,
        backgroundSize: '24px 24px'
    }
};

export function MenuGrid({
    children,
    isEmpty,
    emptyMessage = "No hay productos",
    emptySubMessage,
    variant = 'grid'
}: MenuGridProps) {
    return (
        <div
            className="flex-1 overflow-y-auto p-6"
            style={BACKGROUND_STYLES[variant]}
        >
            {isEmpty ? (
                <div className="flex flex-col items-center justify-center h-full text-zinc-500">
                    <p className="text-lg mb-2">{emptyMessage}</p>
                    {emptySubMessage && <p className="text-sm text-center">{emptySubMessage}</p>}
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3">
                    {children}
                </div>
            )}
        </div>
    );
}
