'use client';

import { useState, useEffect } from 'react';
import {
    IconPackage, IconPlus, IconSearch, IconCheck, IconTrash,
    IconEdit, IconBowl, IconX, IconAdjustments, IconMinus, IconPalette, IconChartBar, IconList
} from '@tabler/icons-react';
import { ItemType, InventoryItem, InventoryCategory } from '../inventoryTypes';
import { NumberInput } from '@/components/ui/number-input';
import { Button } from '@/components/ui/button';
import IconPicker, { getIconComponent } from './IconPicker';
import ColorPicker from './ColorPicker';
import { MenuIconName, MenuColorName, COLOR_CLASSES } from '../menuEditorTypes';
import clsx from 'clsx';
import { motion } from 'framer-motion';

// Unit options for wheel picker
const UNIT_OPTIONS = [
    { value: 'kg', label: 'Kilogramo (kg)' },
    { value: 'g', label: 'Gramo (g)' },
    { value: 'L', label: 'Litro (L)' },
    { value: 'ml', label: 'Mililitro (ml)' },
    { value: 'pz', label: 'Pieza (pz)' },
    { value: 'bot', label: 'Botella (bot)' },
    { value: 'box', label: 'Caja' },
];

export type EditorMode = 'none' | 'view_item' | 'create_item' | 'edit_item' | 'create_category' | 'edit_category' | 'manage_stock';

export interface IngredientEditorSidebarProps {
    mode: EditorMode;
    selectedItem: InventoryItem | null;
    selectedCategory: { id: string; label: string; icon?: string; color?: string } | null;
    categories: { id: string; label: string; icon?: string; color?: string }[];
    existingItems?: { id: string; name: string; unit: string; category: string; costAvg: number; currentStock: number; minThreshold: number; idealStock: number }[];
    defaultCategoryId?: string;

    // Actions
    onSaveItem: (item: any) => void;
    onSaveCategory: (category: any) => void;
    onDeleteCategory: (categoryId: string) => void;
    onCancel: () => void;
}

export default function IngredientEditorSidebar({
    mode,
    selectedItem,
    selectedCategory,
    categories,
    existingItems = [],
    defaultCategoryId,
    onSaveItem,
    onSaveCategory,
    onDeleteCategory,
    onCancel,
}: IngredientEditorSidebarProps) {
    // ... state ...
    const [name, setName] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [categorySearch, setCategorySearch] = useState('');
    const [unit, setUnit] = useState('pz');
    const [currentStock, setCurrentStock] = useState(0);
    const [minStock, setMinStock] = useState(5);
    const [idealStock, setIdealStock] = useState(20);
    const [cost, setCost] = useState(0);
    const [type, setType] = useState<ItemType>('ingredient');

    // ... Category State ...
    const [catName, setCatName] = useState('');
    const [catIcon, setCatIcon] = useState<MenuIconName>('bowl');
    const [catColor, setCatColor] = useState<MenuColorName>('emerald');

    // Reset or Populate form when mode/selection changes
    useEffect(() => {
        if ((mode === 'edit_item' || mode === 'manage_stock') && selectedItem) {
            setName(selectedItem.name);
            setCategoryId(selectedItem.category);
            setUnit(selectedItem.unit);
            setCurrentStock(selectedItem.currentStock);
            setMinStock(selectedItem.minThreshold);
            setIdealStock(selectedItem.idealStock);
            setCost(selectedItem.costAvg);
            setType(selectedItem.type);

            const cat = categories.find(c => c.id === selectedItem.category);
            if (cat) setCategorySearch(cat.label);

        } else if (mode === 'create_item') {
            // ... reset ...
            setName('');
            setCategoryId(defaultCategoryId || categories[0]?.id || '');
            setCategorySearch('');
            setUnit('pz');
            setCurrentStock(0);
            setMinStock(5);
            setIdealStock(20);
            setCost(0);
            setType('ingredient');
            if (defaultCategoryId) {
                const cat = categories.find(c => c.id === defaultCategoryId);
                if (cat) setCategorySearch(cat.label);
            }
        } // ... category modes ...
        else if (mode === 'edit_category' && selectedCategory) {
            setCatName(selectedCategory.label);
            setCatIcon((selectedCategory.icon as MenuIconName) || 'bowl');
            setCatColor((selectedCategory.color as MenuColorName) || 'emerald');
        } else if (mode === 'create_category') {
            setCatName('');
            setCatIcon('bowl');
            setCatColor('emerald');
        }
    }, [mode, selectedItem, selectedCategory, defaultCategoryId, categories]);


    // ... handlers ...
    const handleItemSubmit = () => {
        if (!name || !categoryId) return;
        onSaveItem({
            id: selectedItem?.id,
            name,
            category: categoryId,
            currentStock,
            minThreshold: minStock,
            idealStock,
            unit,
            costAvg: cost,
            lastUpdated: new Date(),
            type,
        });
    };

    const handleCategorySubmit = () => {
        if (!catName.trim()) return;
        onSaveCategory({
            id: mode === 'edit_category' ? selectedCategory?.id : undefined,
            label: catName,
            icon: catIcon,
            color: catColor
        });
    };

    const adjustStock = (amount: number) => {
        setCurrentStock(prev => Math.max(0, prev + amount));
    };

    // Placeholder if no mode - Show Welcome/Overview Panel
    if (mode === 'none' || mode === 'view_item') {
        // Calculate quick stats
        const totalItems = existingItems.length;
        const totalCategories = categories.length;
        const lowStockItems = existingItems.filter(item => item.currentStock <= 0).length; // Would need minThreshold
        const totalInventoryValue = existingItems.reduce((sum, item) => sum + (item.currentStock * item.costAvg), 0);

        return (
            <aside className="w-[420px] bg-zinc-900 border-l border-zinc-800 flex flex-col shrink-0">
                {/* Header */}
                <div className="flex-shrink-0 p-5 border-b border-zinc-800 bg-zinc-950">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                            <IconPackage size={22} className="text-emerald-400" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white">Inventario</h2>
                            <p className="text-xs text-zinc-500">Resumen General</p>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar">
                    {/* Quick Stats */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-800">
                            <div className="text-2xl font-bold text-white">{totalItems}</div>
                            <div className="text-xs text-zinc-500">Ingredientes</div>
                        </div>
                        <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-800">
                            <div className="text-2xl font-bold text-white">{totalCategories}</div>
                            <div className="text-xs text-zinc-500">Categorías</div>
                        </div>
                        <div className="col-span-2 bg-zinc-800/50 rounded-xl p-4 border border-zinc-800">
                            <div className="text-2xl font-bold text-emerald-400 font-mono">${totalInventoryValue.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</div>
                            <div className="text-xs text-zinc-500">Valor Total del Inventario</div>
                        </div>
                    </div>

                    {/* Usage Guide */}
                    <div className="space-y-3">
                        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Cómo usar</h3>

                        <div className="space-y-2">
                            <div className="flex items-start gap-3 p-3 bg-zinc-800/30 rounded-lg border border-zinc-800">
                                <div className="w-6 h-6 rounded-md bg-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                                    <IconList size={14} className="text-emerald-400" />
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-white">Gestionar Stock</div>
                                    <div className="text-xs text-zinc-500 mt-0.5">Haz clic en un ingrediente para registrar entradas, salidas o ajustes.</div>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 p-3 bg-zinc-800/30 rounded-lg border border-zinc-800">
                                <div className="w-6 h-6 rounded-md bg-blue-500/20 flex items-center justify-center shrink-0 mt-0.5">
                                    <IconEdit size={14} className="text-blue-400" />
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-white">Editar Ingrediente</div>
                                    <div className="text-xs text-zinc-500 mt-0.5">Toca el icono de lápiz para modificar nombre, categoría o límites.</div>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 p-3 bg-zinc-800/30 rounded-lg border border-zinc-800">
                                <div className="w-6 h-6 rounded-md bg-amber-500/20 flex items-center justify-center shrink-0 mt-0.5">
                                    <IconPalette size={14} className="text-amber-400" />
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-white">Categorías</div>
                                    <div className="text-xs text-zinc-500 mt-0.5">Filtra por categoría usando los botones del header para organizar.</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Pro Tip */}
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                        <div className="text-xs font-bold text-emerald-400 mb-1">Tip</div>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                            Los ingredientes en rojo indican stock crítico. Mantén un inventario saludable ajustando tus límites mínimos.
                        </p>
                    </div>
                </div>
            </aside>
        );
    }

    // --- CATEGORY EDITOR RENDER ---
    if (mode === 'create_category' || mode === 'edit_category') {
        // ... (Keep existing Category code, it's fine)
        const isEditing = mode === 'edit_category';
        const CategoryIcon = getIconComponent(catIcon);
        const colorClasses = COLOR_CLASSES[catColor] || COLOR_CLASSES.emerald;
        const categoryItems = existingItems.filter(i => i.category === selectedCategory?.id);
        const itemCount = categoryItems.length;
        const totalValue = categoryItems.reduce((acc, curr) => acc + (curr.currentStock * curr.costAvg), 0);
        const lowStockCount = categoryItems.filter(i => i.currentStock <= (i as any).minThreshold).length;

        return (
            <aside className="w-[420px] bg-zinc-900 border-l border-zinc-800 flex flex-col shrink-0 h-full overflow-hidden">
                <div className="flex-shrink-0 p-5 border-b border-zinc-800 bg-zinc-950">
                    <div className="flex justify-between items-start">
                        <div>
                            <span className="text-amber-500 text-xs font-bold uppercase tracking-wider">
                                {isEditing ? 'Editar Categoría' : 'Nueva Categoría'}
                            </span>
                            <div className="flex items-center gap-2 mt-1">
                                <CategoryIcon size={28} className={colorClasses?.text} />
                                <input type="text" value={catName} onChange={e => setCatName(e.target.value)} className="bg-transparent text-xl font-bold text-white outline-none placeholder-zinc-600 w-full border-b border-transparent focus:border-zinc-700 transition-colors" placeholder="Nombre Categoría" autoFocus={!isEditing} />
                            </div>
                        </div>
                        <button onClick={onCancel} className="p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg">
                            <IconX size={18} />
                        </button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-5 space-y-8 custom-scrollbar">
                    <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-3">
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Icono</label>
                            <IconPicker value={catIcon} onChange={setCatIcon} color={colorClasses?.text} />
                        </div>
                        <div className="space-y-3">
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Color</label>
                            <ColorPicker value={catColor} onChange={setCatColor} />
                        </div>
                    </div>
                    {isEditing && (
                        <div className="bg-zinc-800/30 rounded-xl p-4 border border-zinc-800 space-y-4">
                            <div className="flex items-center gap-2 text-sm font-medium text-zinc-300 border-b border-zinc-800 pb-2"><IconChartBar size={16} /> Estadísticas de Categoría</div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><div className="text-zinc-500 text-xs">Total Items</div><div className="text-white text-lg font-mono font-bold">{itemCount}</div></div>
                                <div className="text-right"><div className="text-zinc-500 text-xs">Valor Inventario</div><div className="text-white text-lg font-mono font-bold">${totalValue.toLocaleString()}</div></div>
                                <div className="col-span-2 flex items-center justify-between bg-red-500/10 rounded px-2 py-1 border border-red-500/20"><span className="text-red-400 text-xs">Items con Stock Bajo</span><span className="text-red-400 font-bold font-mono">{lowStockCount}</span></div>
                            </div>
                        </div>
                    )}
                    {isEditing && itemCount > 0 && (
                        <div className="flex-1 min-h-0">
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-2">Ingredientes ({itemCount})</label>
                            <div className="space-y-1">
                                {categoryItems.map(item => {
                                    const isLowStock = item.currentStock <= item.minThreshold;
                                    const isCritical = item.currentStock <= item.minThreshold * 0.5;
                                    return (
                                        <div
                                            key={item.id}
                                            className={clsx(
                                                "flex justify-between items-center text-xs py-1.5 px-2 hover:bg-zinc-800 rounded transition-colors",
                                                isCritical ? "text-red-400" : isLowStock ? "text-orange-400" : "text-zinc-400"
                                            )}
                                        >
                                            <span className="flex items-center gap-2">
                                                {isLowStock && (
                                                    <span className={clsx(
                                                        "w-1.5 h-1.5 rounded-full shrink-0",
                                                        isCritical ? "bg-red-500" : "bg-orange-500"
                                                    )} />
                                                )}
                                                {item.name}
                                            </span>
                                            <span className="font-mono">{item.currentStock} {item.unit}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
                <div className="flex-shrink-0 p-5 border-t border-zinc-800 bg-zinc-950 flex gap-3">
                    {isEditing && (<button onClick={() => selectedCategory && onDeleteCategory(selectedCategory.id)} className="px-4 py-2.5 rounded-lg font-medium text-sm flex items-center gap-2 border border-zinc-800 hover:bg-red-500/10 text-zinc-500 hover:text-red-400 hover:border-red-500/30 transition-colors" title="Eliminar Categoría"><IconTrash size={18} /></button>)}
                    <Button variant="app-success" onClick={handleCategorySubmit} className="flex-1" disabled={!catName.trim()}><IconCheck size={18} /> {isEditing ? 'Guardar Cambios' : 'Crear Categoría'}</Button>
                </div>
            </aside>
        );
    }

    // --- ITEM EDITOR RENDER (Default: create_item, edit_item, manage_stock) ---
    const isManageStock = mode === 'manage_stock';

    return (
        <aside className="w-[420px] bg-zinc-900 border-l border-zinc-800 flex flex-col shrink-0 h-full overflow-hidden">
            {/* Header */}
            <div className="flex-shrink-0 p-5 border-b border-zinc-800 bg-zinc-950">
                <div className="flex justify-between items-start">
                    <div>
                        <span className="text-emerald-500 text-xs font-bold uppercase tracking-wider">
                            {mode === 'create_item' ? 'Nuevo Ingrediente' : (isManageStock ? 'Gestión de Stock' : 'Editar Ingrediente')}
                        </span>
                        <h2 className="text-xl font-bold text-white mt-1">
                            {mode === 'create_item' ? 'Crear Nuevo' : name || 'Sin nombre'}
                        </h2>
                    </div>
                    <button
                        onClick={onCancel}
                        className="p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg"
                    >
                        <IconX size={18} />
                    </button>
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar">

                {/* Main Info - Only for edit/create modes */}
                {!isManageStock ? (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Nombre</label>
                            <input
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="Ej. Harina, Aceite..."
                                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 text-white focus:border-emerald-500 outline-none transition-colors font-medium"
                                autoFocus={mode === 'create_item'}
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Categoría</label>
                            <div className="relative mb-2">
                                <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
                                <input
                                    type="text"
                                    value={categorySearch}
                                    onChange={e => {
                                        setCategorySearch(e.target.value);
                                        if (!e.target.value) setCategoryId('');
                                    }}
                                    placeholder="Buscar categoría..."
                                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg pl-9 py-2 text-white text-sm focus:border-emerald-500 outline-none"
                                />
                            </div>

                            {/* Horizontal Category Scroll */}
                            <div className="overflow-x-auto pb-2 scrollbar-hide">
                                <div className="flex gap-2">
                                    {categories
                                        .filter(c => !categorySearch || c.label.toLowerCase().includes(categorySearch.toLowerCase()))
                                        .map(c => {
                                            const CategoryIcon = c.icon ? getIconComponent(c.icon as MenuIconName) : IconBowl;
                                            const isSelected = categoryId === c.id;

                                            // Color RGB for inline styles (like NewItemModal)
                                            const colorRgb: Record<string, string> = {
                                                red: '239,68,68', orange: '249,115,22', amber: '245,158,11', yellow: '234,179,8',
                                                lime: '132,204,22', green: '34,197,94', emerald: '16,185,129', cyan: '6,182,212',
                                                blue: '59,130,246', indigo: '99,102,241', purple: '168,85,247', pink: '236,72,153',
                                            };
                                            const rgb = c.color ? colorRgb[c.color] || '113,113,122' : '113,113,122';

                                            return (
                                                <button
                                                    key={c.id}
                                                    onClick={() => {
                                                        setCategoryId(c.id);
                                                        setCategorySearch(c.label);
                                                    }}
                                                    className="flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer shrink-0 whitespace-nowrap transition-all"
                                                    style={{
                                                        backgroundColor: `rgba(${rgb}, ${isSelected ? 0.2 : 0.1})`,
                                                        borderColor: `rgba(${rgb}, ${isSelected ? 0.6 : 0.3})`,
                                                        boxShadow: isSelected ? `0 0 0 2px rgba(${rgb}, 0.25)` : 'none',
                                                        color: `rgb(${rgb})`
                                                    }}
                                                >
                                                    <CategoryIcon size={16} style={{ color: `rgb(${rgb})` }} />
                                                    <span className="text-xs" style={{ color: `rgb(${rgb})` }}>{c.label}</span>
                                                </button>
                                            );
                                        })}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : null}

                {!isManageStock && <div className="h-px bg-zinc-800 my-4" />}

                {/* Initial Stock for Create Item */}
                {mode === 'create_item' && (
                    <div>
                        <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Stock Inicial</label>
                        <NumberInput
                            value={currentStock}
                            onChange={setCurrentStock}
                            min={0}
                            suffix={unit}
                        />
                    </div>
                )}

                {/* Unit Selection - Show Wheel in Edit/Create only */}
                {!isManageStock && (
                    <div>
                        <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Unidad de Medida</label>
                        <div className="relative h-20 bg-zinc-800 border border-zinc-700 rounded-lg overflow-hidden">
                            {/* Gradient overlays */}
                            <div className="absolute inset-x-0 top-0 h-7 bg-gradient-to-b from-zinc-800 to-transparent z-10 pointer-events-none" />
                            <div className="absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-zinc-800 to-transparent z-10 pointer-events-none" />

                            {/* Selection highlight - centered */}
                            <div className="absolute inset-x-1.5 top-1/2 -translate-y-1/2 h-6 bg-emerald-500/20 border border-emerald-500/30 rounded pointer-events-none z-0" />

                            {/* Wheel container - vertical scroll */}
                            <div
                                className="h-full flex flex-col items-center"
                                onWheel={(e) => {
                                    e.preventDefault();
                                    const currentIndex = UNIT_OPTIONS.findIndex(o => o.value === unit);
                                    const direction = e.deltaY > 0 ? 1 : -1;
                                    const newIndex = Math.max(0, Math.min(currentIndex + direction, UNIT_OPTIONS.length - 1));
                                    if (newIndex !== currentIndex) {
                                        setUnit(UNIT_OPTIONS[newIndex].value);
                                    }
                                }}
                            >
                                <div
                                    className="transition-transform duration-200 ease-out"
                                    style={{
                                        marginTop: '28px',
                                        transform: `translateY(-${UNIT_OPTIONS.findIndex(o => o.value === unit) * 24}px)`
                                    }}
                                >
                                    {UNIT_OPTIONS.map((opt) => (
                                        <div
                                            key={opt.value}
                                            className={clsx(
                                                "h-6 flex items-center justify-center text-xs cursor-pointer transition-all px-2",
                                                unit === opt.value
                                                    ? "text-emerald-400 font-bold"
                                                    : "text-zinc-500 hover:text-zinc-300"
                                            )}
                                            onClick={() => setUnit(opt.value)}
                                        >
                                            {opt.label}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Min/Ideal Stock - Only in Edit/Create modes */}
                {!isManageStock && (
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-amber-500/80 uppercase tracking-wider mb-2">Stock Mínimo</label>
                            <NumberInput
                                value={minStock}
                                onChange={setMinStock}
                                min={0}
                                suffix={unit}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Stock Ideal</label>
                            <NumberInput
                                value={idealStock}
                                onChange={setIdealStock}
                                min={0}
                                suffix={unit}
                            />
                        </div>
                    </div>
                )}

                {/* Stock Management Panel - Only for manage_stock mode */}
                {isManageStock && (
                    <StockManagementPanel
                        name={name}
                        category={categories.find(c => c.id === categoryId)}
                        currentStock={currentStock}
                        minStock={minStock}
                        idealStock={idealStock}
                        unit={unit}
                        cost={cost}
                        onUpdateStock={(newStock) => setCurrentStock(newStock)}
                    />
                )}
            </div>

            <div className="flex-shrink-0 p-5 border-t border-zinc-800 bg-zinc-950 flex gap-3">
                {mode === 'edit_item' && (
                    <button
                        onClick={onCancel}
                        className="px-4 py-2.5 rounded-lg font-medium text-sm flex items-center gap-2 border border-zinc-700 bg-zinc-800/50 text-zinc-500 hover:text-red-400 hover:border-red-500/50 hover:bg-red-500/10 transition-all"
                    >
                        <IconTrash size={18} />
                    </button>
                )}

                {/* Main Submit Button - Only needed if NOT managing stock via panel (immediate) OR if we want to confirm panel changes globally? 
                    Let's keep Save button for committing changes to backend.
                */}
                <Button
                    variant="app-success"
                    onClick={handleItemSubmit}
                    className="flex-1"
                    disabled={!isManageStock && (!name || !categoryId)}
                >
                    <IconCheck size={18} />
                    {mode === 'edit_item' ? 'Guardar Cambios' : (isManageStock ? 'Guardar Stock' : 'Crear')}
                </Button>
            </div>
        </aside>
    );
}

// Sub-component for Stock Management - 3-Block Design
interface StockPanelProps {
    name: string;
    category?: { id: string; label: string; icon?: string; color?: string };
    currentStock: number;
    minStock: number;
    idealStock: number;
    unit: string;
    cost: number;
    onUpdateStock: (v: number) => void;
}

function StockManagementPanel({ name, category, currentStock, minStock, idealStock, unit, cost, onUpdateStock }: StockPanelProps) {
    const [tab, setTab] = useState<'entry' | 'exit' | 'adjust'>('entry');
    const [amount, setAmount] = useState<number>(0);
    const [reason, setReason] = useState('');
    const [showConfig, setShowConfig] = useState(false);

    // Reset amount on tab change
    useEffect(() => { setAmount(0); setReason(''); }, [tab]);

    // Calculate progress for bar
    const stockPercent = Math.min(100, Math.max(0, (currentStock / idealStock) * 100));
    const isLow = currentStock <= minStock;
    const isCritical = currentStock < minStock * 0.5;

    // Color RGB for category
    const colorRgb: Record<string, string> = {
        red: '239,68,68', orange: '249,115,22', amber: '245,158,11', yellow: '234,179,8',
        lime: '132,204,22', green: '34,197,94', emerald: '16,185,129', cyan: '6,182,212',
        blue: '59,130,246', indigo: '99,102,241', purple: '168,85,247', pink: '236,72,153',
    };
    const rgb = category?.color ? colorRgb[category.color] || '113,113,122' : '113,113,122';

    const handleApply = () => {
        if (amount <= 0 && tab !== 'adjust') return;

        let newStock = currentStock;
        if (tab === 'entry') newStock += amount;
        if (tab === 'exit') newStock = Math.max(0, newStock - amount);
        if (tab === 'adjust') newStock = amount;

        onUpdateStock(newStock);
        setAmount(0);
        setReason('');
    };

    const getButtonText = () => {
        if (tab === 'entry') return `Registrar Compra (+${amount} ${unit})`;
        if (tab === 'exit') return `Registrar Merma (-${amount} ${unit})`;
        return `Corregir a ${amount} ${unit}`;
    };

    return (
        <div className="space-y-4">
            {/* ═══════════════ BLOQUE 1: HERO STATUS ═══════════════ */}
            <div className="text-center py-6">
                {/* Category Badge */}
                <div className="text-xs mb-4">
                    <span
                        className="px-2 py-1 rounded-md"
                        style={{
                            backgroundColor: `rgba(${rgb}, 0.15)`,
                            color: `rgb(${rgb})`
                        }}
                    >
                        {category?.label || 'Sin categoría'}
                    </span>
                </div>

                {/* Giant Stock Number with Unit */}
                <div className="flex items-baseline justify-center gap-2">
                    <span
                        className="text-6xl font-extrabold text-white leading-none"
                        style={{ fontFamily: 'Manrope, sans-serif' }}
                    >
                        {currentStock}
                    </span>
                    <span className="text-xl text-zinc-500 font-medium">
                        {UNIT_OPTIONS.find(u => u.value === unit)?.label || unit}
                    </span>
                </div>

                {/* Progress Bar - Clean, no text labels */}
                <div className="mt-4 mx-auto max-w-[200px]">
                    <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                        <div
                            className={clsx(
                                "h-full rounded-full transition-all duration-500",
                                isCritical ? "bg-red-500" : isLow ? "bg-amber-500" : "bg-emerald-500"
                            )}
                            style={{ width: `${stockPercent}%` }}
                        />
                    </div>
                </div>

                {/* Cost per unit - Small, subtle */}
                <div className="text-[10px] text-zinc-600 mt-3">
                    Costo: ${cost.toFixed(2)} / {unit}
                </div>
            </div>

            {/* ═══════════════ BLOQUE 2: ACCIÓN ═══════════════ */}
            <div className="bg-zinc-800/30 rounded-xl border border-zinc-800 p-4">
                {/* Tabs */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                    <button
                        onClick={() => setTab('entry')}
                        className={clsx(
                            "py-2.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 border active:scale-95",
                            tab === 'entry'
                                ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/50 shadow-lg shadow-emerald-900/20"
                                : "bg-zinc-800 text-zinc-500 border-zinc-700 hover:bg-zinc-700 hover:text-zinc-300 hover:border-zinc-600"
                        )}
                    >
                        <IconPlus size={14} /> Entrada
                    </button>
                    <button
                        onClick={() => setTab('exit')}
                        className={clsx(
                            "py-2.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 border active:scale-95",
                            tab === 'exit'
                                ? "bg-red-500/20 text-red-400 border-red-500/50 shadow-lg shadow-red-900/20"
                                : "bg-zinc-800 text-zinc-500 border-zinc-700 hover:bg-zinc-700 hover:text-zinc-300 hover:border-zinc-600"
                        )}
                    >
                        <IconMinus size={14} /> Salida
                    </button>
                    <button
                        onClick={() => setTab('adjust')}
                        className={clsx(
                            "py-2.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1 border active:scale-95",
                            tab === 'adjust'
                                ? "bg-amber-500/20 text-amber-400 border-amber-500/50 shadow-lg shadow-amber-900/20"
                                : "bg-zinc-800 text-zinc-500 border-zinc-700 hover:bg-zinc-700 hover:text-zinc-300 hover:border-zinc-600"
                        )}
                    >
                        <IconAdjustments size={14} /> Ajuste
                    </button>
                </div>

                {/* Giant Stepper */}
                <div className="flex items-center justify-center gap-3 mb-4">
                    <button
                        onClick={() => setAmount(Math.max(0, amount - 1))}
                        className="w-12 h-12 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/50 transition-all flex items-center justify-center active:scale-95"
                    >
                        <IconMinus size={20} />
                    </button>

                    <div className="relative">
                        <input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                            className="w-24 h-12 bg-zinc-900 border border-zinc-700 rounded-lg text-center text-2xl text-white font-bold outline-none focus:border-zinc-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                    </div>

                    <button
                        onClick={() => setAmount(amount + 1)}
                        className="w-12 h-12 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-400 hover:bg-emerald-500/20 hover:text-emerald-400 hover:border-emerald-500/50 transition-all flex items-center justify-center active:scale-95"
                    >
                        <IconPlus size={20} />
                    </button>
                </div>

                {/* Notes Field - Available for all tabs */}
                <input
                    type="text"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder={tab === 'entry' ? "Nota (ej. proveedor, factura)..." : "Motivo (ej. se cayó, caducó)..."}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-600 outline-none focus:border-zinc-500 mb-4"
                />

                {/* Action Button */}
                <Button
                    onClick={handleApply}
                    className={clsx(
                        "w-full h-11 font-bold text-sm",
                        tab === 'entry' && "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 hover:border-emerald-500/50",
                        tab === 'exit' && "bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 hover:border-red-500/50",
                        tab === 'adjust' && "bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30 hover:border-amber-500/50"
                    )}
                    disabled={amount <= 0 && tab !== 'adjust'}
                >
                    {getButtonText()}
                </Button>
            </div>

            {/* ═══════════════ BLOQUE 3: CONFIGURACIÓN ═══════════════ */}
            <div className="border-t border-zinc-800 pt-4">
                <span className="text-xs text-zinc-500 uppercase tracking-wider font-bold">Límites de Alerta</span>

                <div className="grid grid-cols-2 gap-3 mt-3">
                    <div>
                        <label className="block text-[10px] text-amber-500/80 uppercase tracking-wider font-bold mb-1">Mínimo</label>
                        <div className="bg-zinc-800/50 border border-zinc-700 rounded-lg px-3 py-2 text-white font-mono text-center">
                            {minStock} {unit}
                        </div>
                    </div>
                    <div>
                        <label className="block text-[10px] text-zinc-500 uppercase tracking-wider font-bold mb-1">Ideal</label>
                        <div className="bg-zinc-800/50 border border-zinc-700 rounded-lg px-3 py-2 text-white font-mono text-center">
                            {idealStock} {unit}
                        </div>
                    </div>
                    <p className="col-span-2 text-[9px] text-zinc-600 text-center">
                        Edita estos valores desde el modo edición
                    </p>
                </div>
            </div>
        </div>
    );
}
