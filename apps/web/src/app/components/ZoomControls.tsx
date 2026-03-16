'use client';

import { IconZoomIn, IconZoomOut, IconFocusCentered, IconArrowsMove } from '@tabler/icons-react';
import clsx from 'clsx';

interface ZoomControlsProps {
    zoom: number;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onFitToContent: () => void;
    isPanning: boolean;
}

export default function ZoomControls({
    zoom,
    onZoomIn,
    onZoomOut,
    onFitToContent,
    isPanning
}: ZoomControlsProps) {
    const zoomPercentage = Math.round(zoom * 100);

    return (
        <div className="absolute bottom-6 right-6 z-20 flex flex-col items-center gap-2">
            {/* Zoom controls */}
            <div className="flex flex-col bg-zinc-900/90 backdrop-blur-md border border-zinc-700/50 rounded-xl shadow-2xl shadow-black/50 overflow-hidden">
                <button
                    onClick={onZoomIn}
                    disabled={zoom >= 2}
                    className={clsx(
                        "w-10 h-10 flex items-center justify-center transition-colors",
                        zoom >= 2
                            ? "text-zinc-600 cursor-not-allowed"
                            : "text-zinc-400 hover:text-white hover:bg-zinc-800"
                    )}
                    title="Acercar (Ctrl + Scroll arriba)"
                >
                    <IconZoomIn size={18} stroke={1.5} />
                </button>

                <div className="w-full h-px bg-zinc-700/50" />

                <button
                    onClick={onFitToContent}
                    className="w-10 h-8 flex items-center justify-center text-xs font-mono text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                    title="Ajustar vista"
                >
                    {zoomPercentage}%
                </button>

                <div className="w-full h-px bg-zinc-700/50" />

                <button
                    onClick={onZoomOut}
                    disabled={zoom <= 0.25}
                    className={clsx(
                        "w-10 h-10 flex items-center justify-center transition-colors",
                        zoom <= 0.25
                            ? "text-zinc-600 cursor-not-allowed"
                            : "text-zinc-400 hover:text-white hover:bg-zinc-800"
                    )}
                    title="Alejar (Ctrl + Scroll abajo)"
                >
                    <IconZoomOut size={18} stroke={1.5} />
                </button>
            </div>

            {/* Fit to content button */}
            <button
                onClick={onFitToContent}
                className="w-10 h-10 bg-zinc-900/90 backdrop-blur-md border border-zinc-700/50 rounded-xl shadow-2xl shadow-black/50 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                title="Ajustar a contenido / Restablecer"
            >
                <IconFocusCentered size={16} stroke={1.5} />
            </button>

            {/* Pan indicator */}
            {isPanning && (
                <div className="flex items-center gap-2 px-3 py-2 bg-zinc-900/90 backdrop-blur-md border border-zinc-700/50 rounded-xl text-xs text-zinc-400">
                    <IconArrowsMove size={14} stroke={1.5} />
                    <span>Moviendo</span>
                </div>
            )}
        </div>
    );
}
