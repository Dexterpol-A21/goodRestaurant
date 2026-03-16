'use client';

import { EditorMode, GRID_SIZE } from '../types';

interface CanvasBackgroundProps {
    mode: EditorMode;
}

export default function CanvasBackground({ mode }: CanvasBackgroundProps) {
    if (mode === 'edit') {
        // Edit Mode: Grid visible
        return (
            <div
                className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                style={{
                    backgroundImage: `
            linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)
          `,
                    backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`,
                }}
            />
        );
    }

    // Operative Mode: Subtle dots
    return (
        <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300"
            style={{
                backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)`,
                backgroundSize: '24px 24px',
            }}
        />
    );
}

