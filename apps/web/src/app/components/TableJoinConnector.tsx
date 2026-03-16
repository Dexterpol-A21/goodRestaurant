'use client';

import { useEffect, useState } from 'react';
import { MapElement, isTableType } from '../types';

interface TableJoinConnectorProps {
    elements: MapElement[];
}

// Color palette for connections (avoiding red, orange, amber, green which are used for table status)
const CONNECTION_COLORS = [
    '#8b5cf6', // violet-500
    '#06b6d4', // cyan-500
    '#ec4899', // pink-500
    '#6366f1', // indigo-500
    '#14b8a6', // teal-500
    '#a855f7', // purple-500
    '#0ea5e9', // sky-500
    '#f472b6', // pink-400
    '#818cf8', // indigo-400
    '#22d3ee', // cyan-400
];

// Generate consistent color based on group ID
export const getColorForGroup = (groupId: string): string => {
    let hash = 0;
    for (let i = 0; i < groupId.length; i++) {
        hash = groupId.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % CONNECTION_COLORS.length;
    return CONNECTION_COLORS[index];
};

export default function TableJoinConnector({ elements }: TableJoinConnectorProps) {
    // Force re-render on element position changes
    const [, setTick] = useState(0);

    useEffect(() => {
        // Re-render every 50ms to update line positions during drag
        const interval = setInterval(() => setTick(t => t + 1), 50);
        return () => clearInterval(interval);
    }, []);

    // Group tables by joinGroupId
    const groups = new Map<string, MapElement[]>();

    elements.forEach(el => {
        if (el.joinGroupId && isTableType(el.type)) {
            if (!groups.has(el.joinGroupId)) {
                groups.set(el.joinGroupId, []);
            }
            groups.get(el.joinGroupId)!.push(el);
        }
    });

    // Only render groups with 2+ tables
    const validGroups = Array.from(groups.entries()).filter(([_, tables]) => tables.length >= 2);

    if (validGroups.length === 0) return null;

    return (
        <svg className="absolute inset-0 pointer-events-none z-30 overflow-visible">
            {validGroups.map(([groupId, tables]) => {
                const color = getColorForGroup(groupId);

                // Calculate centroid of all tables in group
                const centroidX = tables.reduce((sum, t) => sum + t.x + t.width / 2, 0) / tables.length;
                const centroidY = tables.reduce((sum, t) => sum + t.y + t.height / 2, 0) / tables.length;

                return (
                    <g key={`group-${groupId}`}>
                        {/* Draw lines from each table to centroid (star pattern) */}
                        {tables.map((table) => {
                            const tableX = table.x + table.width / 2;
                            const tableY = table.y + table.height / 2;

                            // Calculate edge point
                            const angle = Math.atan2(centroidY - tableY, centroidX - tableX);
                            const edgeX = tableX + Math.cos(angle) * (table.width / 2 + 5);
                            const edgeY = tableY + Math.sin(angle) * (table.height / 2 + 5);

                            return (
                                <line
                                    key={`line-${table.id}`}
                                    x1={edgeX}
                                    y1={edgeY}
                                    x2={centroidX}
                                    y2={centroidY}
                                    stroke={color}
                                    strokeWidth="2"
                                    strokeDasharray="6 4"
                                    strokeLinecap="round"
                                    opacity="0.7"
                                    style={{
                                        animation: 'dash 3s linear infinite'
                                    }}
                                />
                            );
                        })}

                        {/* Central hub with link icon */}
                        <circle
                            cx={centroidX}
                            cy={centroidY}
                            r="14"
                            fill="#18181b"
                            stroke={color}
                            strokeWidth="2"
                        />
                        {/* Table count in center */}
                        <text
                            x={centroidX}
                            y={centroidY}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill={color}
                            fontSize="11"
                            fontWeight="bold"
                            fontFamily="system-ui"
                        >
                            {tables.length}
                        </text>
                    </g>
                );
            })}

            {/* CSS animation for dashed line */}
            <style>{`
                @keyframes dash {
                    to {
                        stroke-dashoffset: -20;
                    }
                }
            `}</style>
        </svg>
    );
}
