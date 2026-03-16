'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { IconX, IconPackage, IconLink, IconChefHat, IconTrash, IconPlus, IconSearch, IconCheck, IconBowl } from '@tabler/icons-react';
import { RecipeIngredient, ItemType, InventoryItem } from '../inventoryTypes';
import { MENU_ITEMS } from '../menuData';
import { NumberInput } from '@/components/ui/number-input';
import { Button } from '@/components/ui/button';
import IconPicker, { getIconComponent } from './IconPicker';
import ColorPicker from './ColorPicker';
import { MenuIconName, MenuColorName, COLOR_CLASSES } from '../menuEditorTypes';
import clsx from 'clsx';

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

export interface NewItemModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (item: any) => void;
    categories: { id: string; label: string; icon?: string; color?: string }[];
    existingItems?: { id: string; name: string; unit: string }[];
    forceType?: ItemType;
    defaultName?: string;
    onCreateCategory?: (name: string, icon: string, color: string) => void;
    editingItem?: InventoryItem;
    defaultCategoryId?: string;
}

export default function NewItemModal({ isOpen, onClose, onConfirm, categories, existingItems = [], forceType, defaultName = '', onCreateCategory, editingItem, defaultCategoryId }: NewItemModalProps) {
    const [name, setName] = useState(defaultName);
    const [categoryId, setCategoryId] = useState<string>(defaultCategoryId || categories[0]?.id || '');
    const [categorySearch, setCategorySearch] = useState('');
    const [showCategoryResults, setShowCategoryResults] = useState(false);
    const [showNewCategoryModal, setShowNewCategoryModal] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [newCategoryIcon, setNewCategoryIcon] = useState<MenuIconName>('bowl');
    const [newCategoryColor, setNewCategoryColor] = useState<MenuColorName>('emerald');
    const [unit, setUnit] = useState('pz');
    const [minStock, setMinStock] = useState(5);
    const [idealStock, setIdealStock] = useState(20);
    const [cost, setCost] = useState(0);

    // New Fields
    const [type, setType] = useState<ItemType>(forceType || 'ingredient');
    const [linkedProductId, setLinkedProductId] = useState<string>('');
    const [estimatedYield, setEstimatedYield] = useState(1);

    // Recipe Builder State
    const [recipe, setRecipe] = useState<RecipeIngredient[]>([]);
    const [currentIngredientId, setCurrentIngredientId] = useState('');
    const [currentIngredientQty, setCurrentIngredientQty] = useState('');

    // Pre-fill data when editingItem changes
    useEffect(() => {
        if (editingItem && isOpen) {
            console.log('EDITING ITEM:', editingItem);
            setName(editingItem.name);
            setCategoryId(editingItem.category);
            console.log('Category set to:', editingItem.category);
            setUnit(editingItem.unit);
            setMinStock(editingItem.minThreshold);
            setIdealStock(editingItem.idealStock);
            setCost(editingItem.costAvg);
            setType(editingItem.type);
            if (editingItem.productRecipe?.baseIngredients) {
                // Approximate recipe reconstruction if needed,
                // simplified for now as main focus is simple ingredients
                const ingredients = editingItem.productRecipe.baseIngredients.map(bi => ({
                    itemId: bi.id,
                    quantity: bi.quantity,
                    unit: 'units' // simplified
                }));
                // setRecipe(ingredients); // Uncomment if full recipe editing is needed here
            }
        } else if (!editingItem && isOpen) {
            setName(defaultName);
            setCategoryId(defaultCategoryId || categories[0]?.id || '');
            setUnit('pz');
            setMinStock(5);
            setIdealStock(20);
            setCost(0);
            setType(forceType || 'ingredient');
            setRecipe([]);
        }
    }, [editingItem, isOpen, defaultName, categories, forceType, defaultCategoryId]);

    if (!isOpen) return null;

    const handleAddIngredient = () => {
        if (!currentIngredientId || !currentIngredientQty) return;
        const selected = existingItems.find(i => i.id === currentIngredientId);
        if (!selected) return;

        setRecipe(prev => [...prev, {
            itemId: currentIngredientId,
            quantity: parseFloat(currentIngredientQty),
            unit: selected.unit
        }]);

        setCurrentIngredientId('');
        setCurrentIngredientQty('');
    };

    const handleRemoveIngredient = (index: number) => {
        setRecipe(prev => prev.filter((_, i) => i !== index));
    };

    const handleClose = () => {
        onClose();
        setName('');
        setCost(0);
        setType('ingredient');
        setLinkedProductId('');
        setRecipe([]);
        // Reset defaults
        setMinStock(5);
        setIdealStock(20);
        setEstimatedYield(1);
    };

    const handleSubmit = () => {
        if (!name || !categoryId) return;

        onConfirm({
            id: editingItem?.id, // Pass ID if editing
            name,
            category: categoryId,
            currentStock: editingItem ? editingItem.currentStock : 0,
            minThreshold: minStock,
            idealStock: idealStock,
            unit,
            costAvg: cost,
            lastUpdated: new Date(),
            type,
            linkedProductId: linkedProductId || undefined,
            estimatedYield: (type === 'ingredient' || type === 'condiment') ? estimatedYield : undefined,
            recipe: type === 'product_composite' ? recipe : undefined
        });

        handleClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-start md:items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-auto">
            {/* Container with flex for side panel on desktop, stack on mobile */}
            <div className={clsx(
                "flex gap-4",
                showNewCategoryModal ? "flex-col md:flex-row items-start" : "items-center"
            )}>
                {/* Main Modal - fixed size, doesn't shrink */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-zinc-900 border border-zinc-700/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col w-[28rem] flex-shrink-0 max-h-[85vh]"
                >
                    <div className="flex-shrink-0 flex items-center justify-between p-6 border-b border-zinc-800">
                        <h2 className="text-lg font-bold text-white flex items-center gap-2">
                            <IconPackage className="text-emerald-500" />
                            {editingItem ? 'Editar Ingrediente' : (forceType ? 'Nuevo Ingrediente' : 'Nuevo Insumo / Ingrediente')}
                        </h2>
                        <button onClick={handleClose} className="p-1 text-zinc-500 hover:text-white">
                            <IconX size={20} />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar">

                        {/* Type Selection - hidden when forceType is set */}
                        {!forceType && (
                            <div className="grid grid-cols-3 gap-2 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
                                {(['ingredient', 'condiment', 'supply'] as ItemType[]).map((t) => (
                                    <button
                                        key={t}
                                        onClick={() => setType(t)}
                                        className={clsx(
                                            "py-1.5 px-2 rounded-md text-xs font-medium transition-colors capitalize",
                                            type === t ? "bg-zinc-800 text-white shadow-sm" : "text-zinc-500 hover:text-zinc-300"
                                        )}
                                    >
                                        {t === 'ingredient' ? 'Ingrediente' : t === 'condiment' ? 'Condimento' : 'Insumo'}
                                    </button>
                                ))}
                            </div>
                        )}


                        {/* Name Input */}
                        <div>
                            <label className="block text-xs font-medium text-zinc-400 mb-1">Nombre del ingrediente</label>
                            <input
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder="Ej. Harina de Trigo, Aceite de Oliva..."
                                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-2.5 text-white focus:border-emerald-500 outline-none"
                                autoFocus
                            />
                        </div>

                        {/* Category Search */}
                        <div>
                            <label className="block text-xs font-medium text-zinc-400 mb-1">Categoría</label>
                            {/* Search input + Create button on same row */}
                            <div className="flex gap-2">
                                <div className="relative flex-1 flex items-center">
                                    <IconSearch className="absolute left-3 text-zinc-500" size={16} />
                                    <input
                                        type="text"
                                        value={categorySearch}
                                        onChange={e => {
                                            setCategorySearch(e.target.value);
                                            if (!e.target.value) setCategoryId('');
                                        }}
                                        placeholder="Buscar categoría..."
                                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg pl-9 py-2 pr-3 text-white text-sm focus:border-emerald-500 outline-none"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowNewCategoryModal(true)}
                                    className={clsx(
                                        "px-3 py-2 rounded-lg border border-dashed text-sm flex items-center gap-1.5 transition-all whitespace-nowrap",
                                        showNewCategoryModal
                                            ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400"
                                            : "bg-zinc-800/50 border-zinc-700 hover:border-emerald-500/50 hover:bg-emerald-500/5 text-emerald-400"
                                    )}
                                >
                                    <IconPlus size={14} /> Nueva
                                </button>
                            </div>

                            {/* Categories as horizontal scroll */}
                            <div className="mt-3 overflow-x-auto overflow-y-visible scrollbar-hide py-1 -my-1">
                                <div className="flex gap-2">
                                    {categories
                                        .filter(c => !categorySearch || c.label.toLowerCase().includes(categorySearch.toLowerCase()))
                                        .map(c => {
                                            const CategoryIcon = c.icon ? getIconComponent(c.icon as MenuIconName) : IconBowl;
                                            const isSelected = categoryId === c.id;

                                            // Color RGB for inline styles (like recipe tabs)
                                            const colorRgb: Record<string, string> = {
                                                red: '239,68,68', orange: '249,115,22', amber: '245,158,11', yellow: '234,179,8',
                                                lime: '132,204,22', green: '34,197,94', emerald: '16,185,129', cyan: '6,182,212',
                                                blue: '59,130,246', indigo: '99,102,241', purple: '168,85,247', pink: '236,72,153',
                                            };
                                            const rgb = c.color ? colorRgb[c.color] || '113,113,122' : '113,113,122'; // zinc-500 fallback

                                            return (
                                                <motion.button
                                                    key={c.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setCategoryId(c.id);
                                                        setCategorySearch(c.label);
                                                    }}
                                                    whileHover={{ y: -2 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    animate={{
                                                        backgroundColor: `rgba(${rgb}, ${isSelected ? 0.2 : 0.1})`,
                                                        borderColor: `rgba(${rgb}, ${isSelected ? 0.6 : 0.3})`,
                                                        boxShadow: isSelected ? `0 0 0 2px rgba(${rgb}, 0.25)` : '0 0 0 0px rgba(0,0,0,0)'
                                                    }}
                                                    transition={{ duration: 0.15 }}
                                                    className="flex flex-row items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer shrink-0 whitespace-nowrap"
                                                    style={{ color: `rgb(${rgb})` }}
                                                >
                                                    <CategoryIcon size={16} style={{ color: `rgb(${rgb})` }} />
                                                    <span className="text-xs" style={{ color: `rgb(${rgb})` }}>{c.label}</span>
                                                </motion.button>
                                            );
                                        })}
                                    {categories.filter(c => !categorySearch || c.label.toLowerCase().includes(categorySearch.toLowerCase())).length === 0 && (
                                        <p className="col-span-2 p-3 text-zinc-500 text-xs text-center">No se encontraron categorías</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Unit Wheel + Stock Levels in same row */}
                        <div className="grid grid-cols-3 gap-3">
                            {/* Unit Wheel */}
                            <div>
                                <label className="block text-xs font-medium text-zinc-400 mb-1">Unidad</label>
                                <div className="relative h-20 bg-zinc-800 border border-zinc-700 rounded-lg overflow-hidden">
                                    {/* Gradient overlays */}
                                    <div className="absolute inset-x-0 top-0 h-7 bg-gradient-to-b from-zinc-800 to-transparent z-10 pointer-events-none" />
                                    <div className="absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-zinc-800 to-transparent z-10 pointer-events-none" />

                                    {/* Selection highlight - centered */}
                                    <div className="absolute inset-x-1.5 top-1/2 -translate-y-1/2 h-6 bg-emerald-500/20 border border-emerald-500/30 rounded pointer-events-none z-0" />

                                    {/* Wheel container - items centered */}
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

                            {/* Stock Min - centered */}
                            <div className="flex flex-col justify-center">
                                <label className="block text-xs font-medium text-amber-400 mb-1">Stock mínimo</label>
                                <NumberInput
                                    value={minStock}
                                    onChange={setMinStock}
                                    min={0}
                                    step={1}
                                    suffix={unit}
                                    size="sm"
                                />
                            </div>

                            {/* Stock Ideal - centered */}
                            <div className="flex flex-col justify-center">
                                <label className="block text-xs font-medium text-zinc-400 mb-1">Stock ideal</label>
                                <NumberInput
                                    value={idealStock}
                                    onChange={setIdealStock}
                                    min={0}
                                    step={1}
                                    suffix={unit}
                                    size="sm"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex-shrink-0 p-6 border-t border-zinc-800 flex justify-end gap-3 bg-zinc-900/50">
                        <Button
                            variant="app-secondary"
                            onClick={handleClose}
                        >
                            Cancelar
                        </Button>
                        <Button
                            variant="app-success"
                            onClick={handleSubmit}
                            disabled={!name || !categoryId}
                        >
                            <IconCheck size={16} />
                            {editingItem ? 'Guardar Cambios' : (type === 'product_composite' ? 'Crear Receta' : 'Crear Ingrediente')}
                        </Button>
                    </div>
                </motion.div>

                {/* Side Panel for New Category - desktop: right side, mobile: below */}
                {showNewCategoryModal && (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-zinc-900 border border-zinc-700/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col w-full max-w-sm flex-shrink-0"
                    >
                        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
                            <h3 className="text-sm font-bold text-white flex items-center gap-2">
                                <IconPlus className="text-emerald-500" size={18} />
                                Nueva Categoría
                            </h3>
                            <button
                                onClick={() => setShowNewCategoryModal(false)}
                                className="p-1 text-zinc-500 hover:text-white"
                            >
                                <IconX size={16} />
                            </button>
                        </div>

                        <div className="p-4 space-y-4 flex-1">
                            {/* Icon, Color, and Name */}
                            <div className="flex items-start gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-zinc-400 mb-1">Ícono</label>
                                    <IconPicker
                                        value={newCategoryIcon}
                                        onChange={setNewCategoryIcon}
                                        color={COLOR_CLASSES[newCategoryColor]?.text || 'text-emerald-400'}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-zinc-400 mb-1">Color</label>
                                    <ColorPicker
                                        value={newCategoryColor}
                                        onChange={setNewCategoryColor}
                                    />
                                </div>
                                <div className="flex-1">
                                    <label className="block text-xs font-medium text-zinc-400 mb-1">Nombre</label>
                                    <input
                                        type="text"
                                        value={newCategoryName}
                                        onChange={e => setNewCategoryName(e.target.value)}
                                        placeholder="Ej. Carnes, Lácteos..."
                                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-2.5 text-white focus:border-emerald-500 outline-none text-sm"
                                        autoFocus
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="p-4 pt-0 flex justify-end gap-2 border-t border-zinc-800">
                            <Button
                                variant="app-secondary"
                                size="sm"
                                onClick={() => {
                                    setNewCategoryName('');
                                    setNewCategoryIcon('bowl');
                                    setNewCategoryColor('emerald');
                                    setShowNewCategoryModal(false);
                                }}
                            >
                                Cancelar
                            </Button>
                            <Button
                                variant="app-success"
                                size="sm"
                                onClick={() => {
                                    if (newCategoryName && onCreateCategory) {
                                        onCreateCategory(newCategoryName, newCategoryIcon, newCategoryColor);
                                        setCategorySearch(newCategoryName);
                                    }
                                    setNewCategoryName('');
                                    setNewCategoryIcon('bowl');
                                    setNewCategoryColor('emerald');
                                    setShowNewCategoryModal(false);
                                }}
                                disabled={!newCategoryName}
                            >
                                <IconCheck size={14} />
                                Crear
                            </Button>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
