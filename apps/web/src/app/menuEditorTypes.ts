// Menu Editor Types

// Icon sections for the picker
export const MENU_ICON_SECTIONS = {
    'Comida': ['burger', 'pizza', 'meat', 'fish', 'egg', 'cheese', 'bread', 'salad', 'soup', 'bowl'],
    'Bebidas': ['coffee', 'cup', 'bottle', 'beer', 'milk', 'glass-cocktail'],
    'Ingredientes': ['carrot', 'lemon', 'mushroom', 'pepper', 'cookie'],
    'Postres': ['cake', 'ice-cream', 'candy', 'lollipop'],
    'Cocina': ['chef-hat', 'grill', 'flame', 'tools-kitchen'],
    'Frutas': ['apple', 'cherry'],
} as const;

// Flat list of all icons
export const MENU_ICONS = Object.values(MENU_ICON_SECTIONS).flat() as unknown as readonly string[];

export type MenuIconName = typeof MENU_ICONS[number];

// Available colors for menu items
export const MENU_COLORS = [
    'zinc',
    'red', 'orange', 'amber', 'yellow',
    'lime', 'green', 'emerald', 'cyan',
    'blue', 'indigo', 'purple', 'pink',
] as const;

export type MenuColorName = typeof MENU_COLORS[number];

// Category (section)
export interface EditorMenuCategory {
    id: string;
    name: string;
    icon: MenuIconName;
    color: MenuColorName;
    sortOrder: number;
}

// Variant option (e.g., "BBQ", "Coca-Cola")
export interface EditorVariantOption {
    id: string;
    name: string;
    priceModifier: number; // Can be 0, +10, -5, etc.
}

// Variant group (e.g., "Salsa", "Sabor")
export interface EditorVariantGroup {
    id: string;
    name: string;
    required: boolean;
    maxSelect: number; // 1 = single choice, >1 = multiple
    options: EditorVariantOption[];
}

// Menu item
export interface EditorMenuItem {
    id: string;
    categoryId: string;
    name: string;
    description?: string;
    basePrice: number;
    icon: MenuIconName;
    color: MenuColorName;
    available: boolean;
    allowNotes: boolean;
    variantGroups: EditorVariantGroup[];
    sortOrder: number;
}

// Editor Modes
export type EditorMode = 'none' | 'view_item' | 'create_item' | 'edit_item' | 'create_category' | 'edit_category';

// Color classes mapping
export const COLOR_CLASSES: Record<MenuColorName, { bg: string; border: string; text: string; ring: string }> = {
    zinc: { bg: 'bg-zinc-500', border: 'border-zinc-500', text: 'text-zinc-500', ring: 'ring-zinc-500/30' },
    red: { bg: 'bg-red-500', border: 'border-red-500', text: 'text-red-500', ring: 'ring-red-500/30' },
    orange: { bg: 'bg-orange-500', border: 'border-orange-500', text: 'text-orange-500', ring: 'ring-orange-500/30' },
    amber: { bg: 'bg-amber-500', border: 'border-amber-500', text: 'text-amber-500', ring: 'ring-amber-500/30' },
    yellow: { bg: 'bg-yellow-500', border: 'border-yellow-500', text: 'text-yellow-500', ring: 'ring-yellow-500/30' },
    lime: { bg: 'bg-lime-500', border: 'border-lime-500', text: 'text-lime-500', ring: 'ring-lime-500/30' },
    green: { bg: 'bg-green-500', border: 'border-green-500', text: 'text-green-500', ring: 'ring-green-500/30' },
    emerald: { bg: 'bg-emerald-500', border: 'border-emerald-500', text: 'text-emerald-500', ring: 'ring-emerald-500/30' },
    cyan: { bg: 'bg-cyan-500', border: 'border-cyan-500', text: 'text-cyan-500', ring: 'ring-cyan-500/30' },
    blue: { bg: 'bg-blue-500', border: 'border-blue-500', text: 'text-blue-500', ring: 'ring-blue-500/30' },
    indigo: { bg: 'bg-indigo-500', border: 'border-indigo-500', text: 'text-indigo-500', ring: 'ring-indigo-500/30' },
    purple: { bg: 'bg-purple-500', border: 'border-purple-500', text: 'text-purple-500', ring: 'ring-purple-500/30' },
    pink: { bg: 'bg-pink-500', border: 'border-pink-500', text: 'text-pink-500', ring: 'ring-pink-500/30' },
};

// Initial mock data
export const INITIAL_MENU_CATEGORIES: EditorMenuCategory[] = [
    { id: 'cat-1', name: 'Entradas', icon: 'salad', color: 'green', sortOrder: 0 },
    { id: 'cat-2', name: 'Platos Fuertes', icon: 'meat', color: 'red', sortOrder: 1 },
    { id: 'cat-3', name: 'Bebidas', icon: 'cup', color: 'blue', sortOrder: 2 },
    { id: 'cat-4', name: 'Postres', icon: 'cake', color: 'pink', sortOrder: 3 },
];

export const INITIAL_MENU_ITEMS: EditorMenuItem[] = [
    {
        id: 'item-1',
        categoryId: 'cat-1',
        name: 'Ensalada César',
        description: 'Lechuga romana, parmesano, crutones',
        basePrice: 145,
        icon: 'salad',
        color: 'green',
        available: true,
        allowNotes: true,
        variantGroups: [],
        sortOrder: 0,
    },
    {
        id: 'item-2',
        categoryId: 'cat-1',
        name: 'Alitas',
        description: '10 piezas con salsa a elegir',
        basePrice: 185,
        icon: 'meat',
        color: 'orange',
        available: true,
        allowNotes: true,
        variantGroups: [
            {
                id: 'vg-1',
                name: 'Salsa',
                required: true,
                maxSelect: 1,
                options: [
                    { id: 'vo-1', name: 'BBQ', priceModifier: 0 },
                    { id: 'vo-2', name: 'Buffalo', priceModifier: 0 },
                    { id: 'vo-3', name: 'Habanera', priceModifier: 0 },
                    { id: 'vo-4', name: 'Mango Habanero', priceModifier: 15 },
                ],
            },
        ],
        sortOrder: 1,
    },
    {
        id: 'item-3',
        categoryId: 'cat-3',
        name: 'Refresco',
        description: 'Lata 355ml',
        basePrice: 35,
        icon: 'bottle',
        color: 'blue',
        available: true,
        allowNotes: false,
        variantGroups: [
            {
                id: 'vg-2',
                name: 'Sabor',
                required: true,
                maxSelect: 1,
                options: [
                    { id: 'vo-5', name: 'Coca-Cola', priceModifier: 0 },
                    { id: 'vo-6', name: 'Coca Light', priceModifier: 0 },
                    { id: 'vo-7', name: 'Fanta', priceModifier: 0 },
                    { id: 'vo-8', name: 'Sprite', priceModifier: 0 },
                ],
            },
        ],
        sortOrder: 0,
    },
    {
        id: 'item-4',
        categoryId: 'cat-2',
        name: 'Hamburguesa Clásica',
        description: 'Carne de res 200g, queso cheddar',
        basePrice: 165,
        icon: 'burger',
        color: 'amber',
        available: true,
        allowNotes: true,
        variantGroups: [
            {
                id: 'vg-3',
                name: 'Vegetales',
                required: false,
                maxSelect: 4,
                options: [
                    { id: 'vo-9', name: 'Lechuga', priceModifier: 0 },
                    { id: 'vo-10', name: 'Tomate', priceModifier: 0 },
                    { id: 'vo-11', name: 'Cebolla', priceModifier: 0 },
                    { id: 'vo-12', name: 'Jalapeño', priceModifier: 5 },
                ],
            },
            {
                id: 'vg-4',
                name: 'Extras',
                required: false,
                maxSelect: 3,
                options: [
                    { id: 'vo-13', name: 'Tocino', priceModifier: 25 },
                    { id: 'vo-14', name: 'Queso extra', priceModifier: 15 },
                    { id: 'vo-15', name: 'Aguacate', priceModifier: 20 },
                ],
            },
        ],
        sortOrder: 2,
    },
];
