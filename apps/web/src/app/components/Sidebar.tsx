'use client';

import { useState, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    IconLayoutGrid,
    IconToolsKitchen2,
    IconReceipt,
    IconUsers,
    IconChartBar,
    IconSettings,
    IconLogout,
    IconCalendarEvent,
    IconCash,
    IconCreditCard,
    IconBell,
    IconChevronRight,
    IconUserCircle,
    IconBox,
} from '@tabler/icons-react';
import clsx from 'clsx';
import Link from 'next/link'; // Assuming we might use Link, but keeping onClick for now as per original
import { cn } from '@/lib/utils'; // Assuming cn exists or I'll use clsx directly if not

// Role types
export type UserRole = 'admin' | 'waiter' | 'kitchen';

interface SidebarProps {
    currentRole: UserRole;
    activeTool: string;
    onToolChange: (tool: string) => void;
    onRoleChange?: (role: UserRole) => void;
    disableExpansion?: boolean;
}

// Role configuration
const ROLES: Record<UserRole, { label: string; color: string; bgColor: string }> = {
    admin: { label: 'Admin', color: 'text-red-400', bgColor: 'bg-red-500' },
    waiter: { label: 'Mesero', color: 'text-blue-400', bgColor: 'bg-blue-500' },
    kitchen: { label: 'Cocina', color: 'text-amber-400', bgColor: 'bg-amber-500' },
};

// Menu items
interface MenuItem {
    id: string;
    label: string;
    icon: any;
    badge?: number;
    dividerAfter?: boolean;
    children?: MenuItem[];
}

const ADMIN_MENU: MenuItem[] = [
    { id: 'map', label: 'Mapa de Mesas', icon: IconLayoutGrid },
    { id: 'tickets', label: 'Tickets', icon: IconReceipt, dividerAfter: true },
    { id: 'inventory', label: 'Inventario', icon: IconBox, dividerAfter: true },
    { id: 'menu', label: 'Menú', icon: IconToolsKitchen2 },
    {
        id: 'employees',
        label: 'Empleados',
        icon: IconUsers,
        children: [
            { id: 'staff-list', label: 'Lista Personal', icon: IconUsers },
            { id: 'schedules', label: 'Horarios', icon: IconCalendarEvent },
            { id: 'payroll', label: 'Nómina', icon: IconCash },
        ]
    },
    { id: 'customers', label: 'Clientes', icon: IconUserCircle, badge: 2, dividerAfter: true },
    { id: 'reports', label: 'Reportes', icon: IconChartBar },
    { id: 'payments', label: 'Pagos', icon: IconCreditCard },
    { id: 'settings', label: 'Configuración', icon: IconSettings },
];

// --- Aceternity UI Integration ---
import { Sidebar as AceternitySidebar, SidebarBody, SidebarLink as AceternityLink } from '@/components/ui/sidebar';

export default function Sidebar({
    currentRole,
    activeTool,
    onToolChange,
    onRoleChange,
    disableExpansion = false,
}: SidebarProps) {
    const [open, setOpen] = useState(false);
    const [expandedMenus, setExpandedMenus] = useState<Set<string>>(new Set());
    const [showRoleMenu, setShowRoleMenu] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);

    const role = ROLES[currentRole];

    const toggleSubmenu = (id: string) => {
        setExpandedMenus(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else {
                next.add(id);
                if (!open) setOpen(true); // Auto expand on submenu click
            }
            return next;
        });
    };

    // Helper to check if item or children are active
    const isItemActive = (item: MenuItem): boolean => {
        if (item.id === activeTool) return true;
        if (item.children) return item.children.some(child => child.id === activeTool);
        return false;
    };

    // Recursive Link Component for Aceternity Sidebar
    const CustomSidebarLink = ({ item, depth = 0 }: { item: MenuItem; depth?: number }) => {
        const hasChildren = !!item.children;
        const isExpanded = expandedMenus.has(item.id);
        const isActive = isItemActive(item);

        return (
            <div className="flex flex-col">
                <div className="relative">
                    <AceternityLink
                        link={{
                            label: item.label,
                            href: "#",
                            icon: (
                                <>
                                    <item.icon className={cn(
                                        "h-5 w-5 flex-shrink-0",
                                        isActive ? "text-red-400" : "text-zinc-400 group-hover/sidebar:text-zinc-100 transition-colors"
                                    )} />
                                    {item.badge && item.badge > 0 && !open && !hasChildren && (
                                        <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500 border border-zinc-950" />
                                    )}
                                </>
                            ),
                        }}
                        className={cn(
                            isActive && !hasChildren ? "bg-red-500/10" : "hover:bg-zinc-800/50",
                            "rounded-lg transition-colors"
                        )}
                        onClick={() => {
                            if (hasChildren) {
                                toggleSubmenu(item.id);
                            } else {
                                onToolChange(item.id);
                            }
                        }}
                    />
                    {/* Extras: Chevron & Badge (Manually added since AceternityLink doesn't support children slots well) */}
                    {open && (
                        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none">
                            {item.badge && item.badge > 0 && !hasChildren && (
                                <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                                    {item.badge > 99 ? '99+' : item.badge}
                                </span>
                            )}
                            {hasChildren && (
                                <IconChevronRight
                                    size={14}
                                    className={cn("text-zinc-500 group-hover/sidebar:text-zinc-300 transition-transform duration-200", isExpanded && "rotate-90")}
                                />
                            )}
                        </div>
                    )}
                </div>

                {/* Submenu */}
                <AnimatePresence>
                    {hasChildren && isExpanded && open && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden ml-4 pl-2 border-l border-zinc-800"
                        >
                            {item.children?.map(child => (
                                <CustomSidebarLink key={child.id} item={child} depth={depth + 1} />
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    };

    return (
        <div className="flex h-full w-auto md:flex-row flex-col">
            <AceternitySidebar open={open} setOpen={setOpen} animate={!disableExpansion}>
                <SidebarBody className="justify-between gap-10 bg-zinc-950 border-r border-zinc-800">
                    <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar">
                        {/* Header: Logo / Role */}
                        <div className="flex items-center gap-3 mb-6 px-1 h-12 shrink-0">
                            <div className={cn(
                                "w-8 h-8 rounded-lg flex items-center justify-center shadow-sm flex-shrink-0 transition-colors",
                                role.bgColor
                            )}>
                                <IconUserCircle size={20} className="text-white opacity-90" />
                            </div>
                            {open && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex flex-col min-w-0"
                                >
                                    <span className="text-xs text-zinc-500 font-medium tracking-wide uppercase">Rol Activo</span>
                                    <button
                                        onClick={() => setShowRoleMenu(!showRoleMenu)}
                                        className={cn("text-sm font-bold flex items-center gap-1 hover:opacity-80 text-left", role.color)}
                                    >
                                        {role.label}
                                        <IconChevronRight size={14} className={cn("transition-transform", showRoleMenu && "rotate-90")} />
                                    </button>
                                </motion.div>
                            )}
                        </div>

                        {/* Role Dropdown */}
                        <AnimatePresence>
                            {open && showRoleMenu && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden px-1 mb-4 shrink-0"
                                >
                                    <div className="bg-zinc-900/50 rounded-lg p-1 space-y-0.5 border border-zinc-800">
                                        {(Object.keys(ROLES) as UserRole[]).map((roleKey) => (
                                            <button
                                                key={roleKey}
                                                onClick={() => { onRoleChange?.(roleKey); setShowRoleMenu(false); }}
                                                className={cn(
                                                    "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors",
                                                    currentRole === roleKey
                                                        ? `${ROLES[roleKey].bgColor}/20 ${ROLES[roleKey].color}`
                                                        : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                                                )}
                                            >
                                                <div className={cn("w-1.5 h-1.5 rounded-full", ROLES[roleKey].bgColor)} />
                                                {ROLES[roleKey].label}
                                            </button>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Menu Items */}
                        <div className="flex flex-col gap-2">
                            {ADMIN_MENU.map((item) => (
                                <div key={item.id}>
                                    <CustomSidebarLink item={item} />
                                    {item.dividerAfter && <div className="my-2 border-t border-zinc-800/50 mx-2" />}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex flex-col gap-2 shrink-0">
                        <CustomSidebarLink item={{ id: 'notifications', label: 'Notificaciones', icon: IconBell, badge: 5 }} />

                        <div className="border-t border-zinc-800/50 pt-4 mt-2">
                            <AceternityLink
                                link={{
                                    label: "Juan Diaz",
                                    href: "#",
                                    icon: (
                                        <div className="h-7 w-7 flex-shrink-0 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-xs font-bold text-white">
                                            JD
                                        </div>
                                    )
                                }}
                                className="hover:bg-zinc-800/50 rounded-lg"
                                onClick={() => open && setShowProfileMenu(!showProfileMenu)}
                            />
                            {open && (
                                <div className="pl-10 -mt-4 mb-2">
                                    <span className="text-xs text-zinc-500 block">Administrador</span>
                                </div>
                            )}

                            {/* Profile Menu */}
                            <AnimatePresence>
                                {open && showProfileMenu && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="overflow-hidden bg-zinc-900 rounded-lg mt-1 border border-zinc-800"
                                    >
                                        <button className="flex items-center gap-3 px-3 py-2 w-full text-zinc-300 hover:bg-zinc-800 hover:text-white text-sm transition-colors">
                                            <IconUserCircle size={16} /> Mi Perfil
                                        </button>
                                        <button className="flex items-center gap-3 px-3 py-2 w-full text-red-400 hover:bg-red-500/10 text-sm transition-colors">
                                            <IconLogout size={16} /> Cerrar Sesión
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </SidebarBody>
            </AceternitySidebar>

            {/* Mobile Bottom Navigation */}
            <nav className="md:hidden flex items-center justify-around w-full h-16 bg-zinc-900 border-t border-zinc-800 px-2 z-20 shrink-0">
                <button
                    onClick={() => onToolChange('floor-view')}
                    className={clsx(
                        "flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-lg transition-colors",
                        activeTool === 'floor-view' ? "text-red-400" : "text-zinc-400"
                    )}
                >
                    <IconLayoutGrid size={22} stroke={1.5} />
                    <span className="text-[10px]">Mapa</span>
                </button>
                <button
                    onClick={() => onToolChange('tickets')}
                    className={clsx(
                        "flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-lg transition-colors",
                        activeTool === 'tickets' ? "text-red-400" : "text-zinc-400"
                    )}
                >
                    <IconReceipt size={22} stroke={1.5} />
                    <span className="text-[10px]">Tickets</span>
                </button>
                <button
                    onClick={() => onToolChange('menu')}
                    className={clsx(
                        "flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-lg transition-colors",
                        activeTool === 'menu' ? "text-red-400" : "text-zinc-400"
                    )}
                >
                    <IconToolsKitchen2 size={22} stroke={1.5} />
                    <span className="text-[10px]">Menú</span>
                </button>
                <button
                    onClick={() => onToolChange('settings')}
                    className={clsx(
                        "flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-lg transition-colors",
                        activeTool === 'settings' ? "text-red-400" : "text-zinc-400"
                    )}
                >
                    <IconSettings size={22} stroke={1.5} />
                    <span className="text-[10px]">Config</span>
                </button>
            </nav>
        </div>
    );
}
