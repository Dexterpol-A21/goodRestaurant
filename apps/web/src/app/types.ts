// --- EDITOR MODES ---
export type EditorMode = 'operative' | 'edit';

// --- ELEMENT CATEGORIES ---
export type ElementCategory = 'tables' | 'structure' | 'service';

// --- ELEMENT TYPES ---
export type ElementType =
    // Tables (all function the same, different shape)
    | 'table-round'
    | 'table-rect'
    | 'table-bar'      // Divides by capacity
    // Structure (visual only)
    | 'entrance'
    | 'stairs'
    | 'bathroom'
    // Service (future functionality)
    | 'kitchen'
    | 'service-station'
    | 'pos'
    | 'waiting-area';

// --- TABLE STATUS ---
export type TableStatus = 'free' | 'waiting' | 'ordering' | 'waiting_food' | 'eating' | 'bill' | 'cleaning' | 'occupied';

// --- ORDER ITEM ---
export interface OrderItem {
    id: string;
    name: string;
    quantity: number;
    unitPrice: number;
    modifiers?: string[];  // "Sin cebolla", "Término medio"
    seatNumber?: number;   // Assigned seat for split billing
    category?: 'entrada' | 'plato-fuerte' | 'bebida' | 'postre';
    notes?: string;
}

// --- TICKET (BASE) ---
export interface Ticket {
    id: string;
    orderNumber: string;   // "#A-452"
    createdAt: Date;
    updatedAt: Date;
    items: OrderItem[];
    subtotal: number;
    tax: number;
    total: number;
    status: 'ordering' | 'waiting_food' | 'eating' | 'bill' | 'paid' | 'cleaning';
    waiter?: string;
    notes?: string;
}

// --- TABLE TICKET ---
export interface TableTicket extends Ticket {
    type: 'table';
    tableId: string;
    tableLabel: string;
    tableType?: 'round' | 'rectangular' | 'bar';  // Shape of the table
    seatCount: number;
    joinedTables?: string[];  // IDs of joined tables
}

// --- TAKEOUT ORDER ---
export type TakeoutUrgency = 'new' | 'waiting' | 'urgent' | 'ready';  // ready = listo para entregar
export type DeliveryType = 'pickup' | 'delivery';  // Para llevar vs A domicilio

export interface TakeoutOrder extends Ticket {
    type: 'takeout';
    customerName: string;
    customerInitials: string;  // "JP" for Juan Pérez
    customerPhone?: string;
    estimatedPickup?: Date;
    urgency: TakeoutUrgency;
    deliveryType: DeliveryType;  // pickup = para llevar, delivery = a domicilio
    deliveryAddress?: string;    // Address for delivery orders
    orderNotes?: string;         // General notes for the order
}

// --- TABLE JOIN (for temporary joining) ---
export interface TableJoin {
    id: string;
    primaryTableId: string;
    joinedTableIds: string[];
    ticketId: string;
    createdAt: Date;
}

// --- ORIGINAL POSITION (for table return animation) ---
export interface TableOriginalPosition {
    tableId: string;
    x: number;
    y: number;
}

// --- FLOOR ---
export interface Floor {
    id: string;
    name: string;
    order: number;
}

// --- MAP ELEMENT ---
export interface MapElement {
    id: string;
    type: ElementType;
    label: string;
    x: number;
    y: number;
    width: number;
    height: number;
    rotation?: number;
    floorId: string;
    // Table-specific properties
    status?: TableStatus;
    seats?: number;      // Capacity - for bar, this determines divisions
    tableNumber?: number; // Auto-incrementing table number
    time?: string;       // Total time since seated (format: "45:20")
    phaseTime?: string;  // Time in current phase (for waiting state alerts)
    waiter?: string;     // Waiter name attending this table
    amount?: number;     // Bill amount (not shown on map, only in ticket)
    joinGroupId?: string; // Group ID for joined tables (all tables in group share same ticket)
}

// --- GRID CONFIG ---
export const GRID_SIZE = 40;

// --- CATEGORY INFO ---
export const ELEMENT_CATEGORIES: { id: ElementCategory; label: string; types: ElementType[] }[] = [
    {
        id: 'tables',
        label: 'Mesas',
        types: ['table-round', 'table-rect']
    },
    {
        id: 'structure',
        label: 'Estructura',
        types: ['table-bar', 'entrance', 'stairs', 'bathroom']
    },
    {
        id: 'service',
        label: 'Servicio',
        types: ['kitchen', 'service-station', 'pos', 'waiting-area']
    },
];

// --- DEFAULT SIZES ---
export const DEFAULT_SIZES: Record<ElementType, { width: number; height: number }> = {
    'table-round': { width: 120, height: 120 },
    'table-rect': { width: 160, height: 120 },
    'table-bar': { width: 280, height: 80 },
    'entrance': { width: 80, height: 120 },
    'stairs': { width: 120, height: 160 },
    'bathroom': { width: 120, height: 120 },
    'kitchen': { width: 200, height: 160 },
    'service-station': { width: 80, height: 80 },
    'pos': { width: 80, height: 80 },
    'waiting-area': { width: 160, height: 120 },
};

// --- DEFAULT SEATS ---
export const DEFAULT_SEATS: Partial<Record<ElementType, number>> = {
    'table-round': 4,
    'table-rect': 6,
    'table-bar': 5,
};

// --- ELEMENT LABELS ---
export const ELEMENT_LABELS: Record<ElementType, string> = {
    'table-round': 'Mesa Redonda',
    'table-rect': 'Mesa Rect.',
    'table-bar': 'Barra',
    'entrance': 'Entrada',
    'stairs': 'Escaleras',
    'bathroom': 'Baños',
    'kitchen': 'Cocina',
    'service-station': 'Est. Meseros',
    'pos': 'Caja/POS',
    'waiting-area': 'Área Espera',
};

// --- STATUS COLORS ---
export const STATUS_COLORS: Record<TableStatus, string> = {
    free: 'bg-zinc-800/80 border-zinc-600 text-zinc-400',
    waiting: 'bg-amber-500/20 border-amber-500 text-amber-400',
    ordering: 'bg-purple-500/20 border-purple-500 text-purple-400',
    waiting_food: 'bg-indigo-500/20 border-indigo-500 text-indigo-400',
    eating: 'bg-emerald-500/20 border-emerald-500 text-emerald-400',
    bill: 'bg-rose-500/20 border-rose-500 text-rose-400',
    cleaning: 'bg-blue-500/20 border-blue-500 text-blue-400',
    occupied: 'bg-slate-500/20 border-slate-500 text-slate-400',
};

// --- ELEMENT COLORS ---
export const ELEMENT_COLORS: Record<ElementType, string> = {
    'table-round': 'bg-zinc-800 border-zinc-600',
    'table-rect': 'bg-zinc-800 border-zinc-600',
    'table-bar': 'bg-zinc-800 border-zinc-600',
    'entrance': 'bg-emerald-500/20 border-emerald-500 text-emerald-500',
    'stairs': 'bg-cyan-500/20 border-cyan-500 text-cyan-500',
    'bathroom': 'bg-blue-500/20 border-blue-500 text-blue-500',
    'kitchen': 'bg-orange-500/20 border-orange-500 text-orange-500',
    'service-station': 'bg-yellow-500/20 border-yellow-500 text-yellow-500',
    'pos': 'bg-green-500/20 border-green-500 text-green-500',
    'waiting-area': 'bg-pink-500/20 border-pink-500 text-pink-500',
};

// Helper to check if element is a table type
export const isTableType = (type: ElementType): boolean => {
    return type === 'table-round' || type === 'table-rect';
};

// Helper to check if it's a bar (divides by seats)
export const isBarType = (type: ElementType): boolean => {
    return type === 'table-bar';
};

// --- COLLISION DETECTION ---
export interface BoundingBox {
    x: number;
    y: number;
    width: number;
    height: number;
}

export const checkCollision = (box1: BoundingBox, box2: BoundingBox, padding: number = 10): boolean => {
    return !(
        box1.x + box1.width + padding <= box2.x ||
        box2.x + box2.width + padding <= box1.x ||
        box1.y + box1.height + padding <= box2.y ||
        box2.y + box2.height + padding <= box1.y
    );
};

export const hasCollision = (
    element: BoundingBox,
    allElements: MapElement[],
    excludeId?: string
): boolean => {
    return allElements.some(other => {
        if (excludeId && other.id === excludeId) return false;
        return checkCollision(element, {
            x: other.x,
            y: other.y,
            width: other.width,
            height: other.height
        });
    });
};
