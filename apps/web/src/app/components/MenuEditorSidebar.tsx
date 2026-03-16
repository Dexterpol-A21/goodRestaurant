'use client';

import { useState, useEffect } from 'react';
import {
    IconPackage, IconPlus, IconSearch, IconCheck, IconTrash,
    IconEdit, IconBowl, IconX, IconAdjustments, IconMinus, IconPalette, IconChartBar, IconList
} from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { NumberInput } from '@/components/ui/number-input'; // Ensure this exists or use standard input
import IconPicker, { getIconComponent } from './IconPicker';
import ColorPicker from './ColorPicker';
import { MenuIconName, MenuColorName, COLOR_CLASSES, EditorMenuItem, EditorMenuCategory, EditorVariantGroup, EditorMode } from '../menuEditorTypes';
import clsx from 'clsx';
import { motion } from 'framer-motion';

export interface MenuEditorSidebarProps {
    mode: EditorMode;
    selectedItem: EditorMenuItem | null;
    selectedCategory: EditorMenuCategory | null;
    categories: EditorMenuCategory[];
    menuItems: EditorMenuItem[]; // Needed for stats

    // Actions
    onSaveItem: (item: Partial<EditorMenuItem>) => void;
    onSaveCategory: (category: Partial<EditorMenuCategory>) => void;
    onDeleteCategory: (categoryId: string) => void;
    onDeleteItem: (itemId: string) => void;
    onCancel: () => void;
}

export default function MenuEditorSidebar({
    mode,
    selectedItem,
    selectedCategory,
    categories,
    menuItems,
    onSaveItem,
    onSaveCategory,
    onDeleteCategory,
    onDeleteItem,
    onCancel,
}: MenuEditorSidebarProps) {
    // --- ITEM STATE ---
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [basePrice, setBasePrice] = useState(0);
    const [categoryId, setCategoryId] = useState('');
    const [categorySearch, setCategorySearch] = useState('');
    const [itemIcon, setItemIcon] = useState<MenuIconName>('bowl');
    const [itemColor, setItemColor] = useState<MenuColorName>('zinc');
    const [isAvailable, setIsAvailable] = useState(true);

    // --- CATEGORY STATE ---
    const [catName, setCatName] = useState('');
    const [catIcon, setCatIcon] = useState<MenuIconName>('bowl');
    const [catColor, setCatColor] = useState<MenuColorName>('emerald');

    // Reset or Populate form when mode/selection changes
    useEffect(() => {
        if (mode === 'edit_item' && selectedItem) {
            setName(selectedItem.name);
            setDescription(selectedItem.description || '');
            setBasePrice(selectedItem.basePrice);
            setCategoryId(selectedItem.categoryId);
            setItemIcon(selectedItem.icon);
            setItemColor(selectedItem.color);
            setIsAvailable(selectedItem.available);

            const cat = categories.find(c => c.id === selectedItem.categoryId);
            if (cat) setCategorySearch(cat.name);

        } else if (mode === 'create_item') {
            setName('');
            setDescription('');
            setBasePrice(0);
            setCategoryId(selectedCategory?.id || categories[0]?.id || '');
            setCategorySearch('');
            setItemIcon('bowl');
            setItemColor('zinc');
            setIsAvailable(true);

            if (selectedCategory) {
                setCategorySearch(selectedCategory.name);
            } else if (categories.length > 0) {
                setCategorySearch(categories[0].name);
            }
        } else if (mode === 'edit_category' && selectedCategory) {
            setCatName(selectedCategory.name);
            setCatIcon(selectedCategory.icon);
            setCatColor(selectedCategory.color);
        } else if (mode === 'create_category') {
            setCatName('');
            setCatIcon('bowl');
            setCatColor('emerald');
        }
    }, [mode, selectedItem, selectedCategory, categories]);

    // Handle Category Save logic (Live update optional but user asked for "input in title refreshing constantly")
    // Note: The user said "actualizandose constantemente" (constantly updating).
    // In React, typing in input updates state. If we want it to reflect in the main view IMMEDIATELY before saving,
    // we would need to lift the state up or call onSave on every change. 
    // However, usually "constantly updating" means the UI element they are typing in IS the title.
    // I will implement the UI where the title input IS the edit field, just like IngredientEditorSidebar.
    // But for the main view to update, we'd need to emit changes. 
    // IngredientEditorSidebar doesn't emit on change, it emits on Save.
    // Wait, IngredientEditorSidebar just updates local state 'catName'. 
    // The visual effect of "updating constantly" in the sidebar itself is achieved by binding the title to 'catName'.
    // That's what I will do.

    const handleItemSubmit = () => {
        if (!name || !categoryId) return;
        onSaveItem({
            id: selectedItem?.id, // undefined if creating
            name,
            description,
            basePrice,
            categoryId,
            icon: itemIcon,
            color: itemColor,
            available: isAvailable,
            // Variants preserved if editing, empty if new (handled by parent or default)
        });
    };

    const handleCategorySubmit = () => {
        if (!catName.trim()) return;
        onSaveCategory({
            id: mode === 'edit_category' ? selectedCategory?.id : undefined,
            name: catName,
            icon: catIcon,
            color: catColor
        });
    };

    // Placeholder if no mode
    if (mode === 'none' || mode === 'view_item') {
        return (
            <aside className="w-[420px] bg-zinc-900 border-l border-zinc-800 flex flex-col shrink-0 items-center justify-center p-8 text-zinc-500 h-full">
                <IconEdit size={48} className="mb-4 opacity-30" />
                <p className="text-lg font-medium text-center">Selecciona un elemento</p>
                <p className="text-sm text-center mt-2 max-w-[200px]">
                    Haz clic en un producto o categoría para editar.
                </p>
            </aside>
        );
    }

    // --- CATEGORY EDITOR RENDER ---
    if (mode === 'create_category' || mode === 'edit_category') {
        const isEditing = mode === 'edit_category';
        const CategoryIcon = getIconComponent(catIcon);
        const colorClasses = COLOR_CLASSES[catColor] || COLOR_CLASSES.emerald;

        // Calculate Stats
        const categoryItems = menuItems.filter(i => i.categoryId === selectedCategory?.id);
        const itemCount = categoryItems.length;
        // Calculate average price or other relevant stats
        const avgPrice = itemCount > 0
            ? categoryItems.reduce((acc, curr) => acc + curr.basePrice, 0) / itemCount
            : 0;

        return (
            <aside className="w-[420px] bg-zinc-900 border-l border-zinc-800 flex flex-col shrink-0 h-full overflow-hidden">
                {/* Header */}
                <div className="flex-shrink-0 p-5 border-b border-zinc-800 bg-zinc-950">
                    <div className="flex justify-between items-start">
                        <div className="w-full mr-4">
                            <span className="text-amber-500 text-xs font-bold uppercase tracking-wider">
                                {isEditing ? 'Editar Categoría' : 'Nueva Categoría'}
                            </span>
                            <div className="flex items-center gap-2 mt-1">
                                <CategoryIcon size={28} className={colorClasses?.text} />
                                <input
                                    type="text"
                                    value={catName}
                                    onChange={e => setCatName(e.target.value)}
                                    // This input IS the title, satisfying "input in the title" request
                                    className="bg-transparent text-xl font-bold text-white outline-none placeholder-zinc-600 w-full border-b border-transparent focus:border-zinc-700 transition-colors"
                                    placeholder="Nombre Categoría"
                                    autoFocus={!isEditing}
                                />
                            </div>
                        </div>
                        <button onClick={onCancel} className="p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg shrink-0">
                            <IconX size={18} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-5 space-y-8 custom-scrollbar">

                    {/* Pickers: Side by Side */}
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

                    {/* Info Section (Only if editing) */}
                    {isEditing && (
                        <div className="bg-zinc-800/30 rounded-xl p-4 border border-zinc-800 space-y-4">
                            <div className="flex items-center gap-2 text-sm font-medium text-zinc-300 border-b border-zinc-800 pb-2">
                                <IconChartBar size={16} />
                                Estadísticas
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <div className="text-zinc-500 text-xs">Total Productos</div>
                                    <div className="text-white text-lg font-mono font-bold">{itemCount}</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-zinc-500 text-xs">Precio Promedio</div>
                                    <div className="text-white text-lg font-mono font-bold">${avgPrice.toFixed(0)}</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Items List Preview */}
                    {isEditing && itemCount > 0 && (
                        <div>
                            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-2">Productos ({itemCount})</label>
                            <div className="space-y-1">
                                {categoryItems.slice(0, 5).map(item => (
                                    <div key={item.id} className="flex justify-between text-xs py-1 px-2 hover:bg-zinc-800 rounded transition-colors text-zinc-400">
                                        <span>{item.name}</span>
                                        <span className="font-mono">${item.basePrice}</span>
                                    </div>
                                ))}
                                {itemCount > 5 && (
                                    <div className="text-[10px] text-zinc-500 text-center pt-1 italic">
                                        + {itemCount - 5} más...
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex-shrink-0 p-5 border-t border-zinc-800 bg-zinc-950 flex gap-3">
                    {isEditing && (
                        <button
                            onClick={() => selectedCategory && onDeleteCategory(selectedCategory.id)}
                            className="px-4 py-2.5 rounded-lg font-medium text-sm flex items-center gap-2 border border-zinc-800 hover:bg-red-500/10 text-zinc-500 hover:text-red-400 hover:border-red-500/30 transition-colors"
                            title="Eliminar Categoría"
                        >
                            <IconTrash size={18} />
                        </button>
                    )}
                    <Button
                        variant="app-success"
                        onClick={handleCategorySubmit}
                        className="flex-1"
                        disabled={!catName.trim()}
                    >
                        <IconCheck size={18} />
                        {isEditing ? 'Guardar Cambios' : 'Crear Categoría'}
                    </Button>
                </div>
            </aside>
        );
    }

    // --- ITEM EDITOR RENDER (Default) ---
    return (
        <aside className="w-[420px] bg-zinc-900 border-l border-zinc-800 flex flex-col shrink-0 h-full overflow-hidden">
            {/* Header */}
            <div className="flex-shrink-0 p-5 border-b border-zinc-800 bg-zinc-950">
                <div className="flex justify-between items-start">
                    <div className="w-full mr-4">
                        <span className="text-emerald-500 text-xs font-bold uppercase tracking-wider">
                            {mode === 'create_item' ? 'Nuevo Producto' : 'Editar Producto'}
                        </span>
                        {/* Inline Name Edit for Item too, for consistency */}
                        <div className="flex items-center gap-2 mt-1">
                            <input
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="bg-transparent text-xl font-bold text-white outline-none placeholder-zinc-600 w-full border-b border-transparent focus:border-zinc-700 transition-colors"
                                placeholder="Nombre del Producto"
                                autoFocus={mode === 'create_item'}
                            />
                        </div>
                    </div>
                    <button
                        onClick={onCancel}
                        className="p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg shrink-0"
                    >
                        <IconX size={18} />
                    </button>
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar">

                {/* Basic Info: Description, Price, Category */}
                <div className="space-y-4">

                    {/* Description */}
                    <div>
                        <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Descripción</label>
                        <textarea
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            placeholder="Descripción del platillo..."
                            rows={3}
                            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 text-white text-sm focus:border-emerald-500 outline-none transition-colors resize-none"
                        />
                    </div>

                    {/* Price and Category Row */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Precio Base</label>
                            <NumberInput
                                value={basePrice}
                                onChange={setBasePrice}
                                min={0}
                                prefix="$"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Categoría</label>
                            {/* Simple Dropdown for now as per IngredientEditor style */}
                            <div className="relative">
                                <select
                                    value={categoryId}
                                    onChange={e => {
                                        setCategoryId(e.target.value);
                                        const cat = categories.find(c => c.id === e.target.value);
                                        if (cat) setCategorySearch(cat.name);
                                    }}
                                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 text-white text-sm focus:border-emerald-500 outline-none appearance-none"
                                >
                                    {categories.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                                <IconSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" size={16} />
                            </div>
                        </div>
                    </div>

                </div>

                <div className="h-px bg-zinc-800 my-4" />

                {/* Visuals: Icon & Color */}
                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Icono</label>
                        <IconPicker value={itemIcon} onChange={setItemIcon} color={COLOR_CLASSES[itemColor]?.text} />
                    </div>
                    <div className="space-y-3">
                        <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Color</label>
                        <ColorPicker value={itemColor} onChange={setItemColor} />
                    </div>
                </div>

                <div className="h-px bg-zinc-800 my-4" />

                {/* Availability */}
                <div className="flex items-center justify-between bg-zinc-800/50 p-3 rounded-lg border border-zinc-800">
                    <span className="text-sm font-medium text-zinc-300">Disponible para ordenar</span>
                    <button
                        onClick={() => setIsAvailable(!isAvailable)}
                        className={clsx(
                            "w-12 h-6 rounded-full transition-colors relative",
                            isAvailable ? "bg-emerald-500" : "bg-zinc-700"
                        )}
                    >
                        <motion.div
                            animate={{ x: isAvailable ? 24 : 2 }}
                            className="absolute to-1 left-0 w-5 h-5 bg-white rounded-full shadow-sm"
                        />
                    </button>
                </div>

            </div>

            {/* Footer */}
            <div className="flex-shrink-0 p-5 border-t border-zinc-800 bg-zinc-950 flex gap-3">
                {mode === 'edit_item' && (
                    <button
                        onClick={() => selectedItem && onDeleteItem(selectedItem.id)}
                        className="px-4 py-2.5 rounded-lg font-medium text-sm flex items-center gap-2 border border-transparen hover:bg-zinc-800 text-zinc-500 hover:text-red-400 transition-colors"
                    >
                        <IconTrash size={18} />
                    </button>
                )}

                <Button
                    variant="app-success"
                    onClick={handleItemSubmit}
                    className="flex-1"
                    disabled={!name || !categoryId}
                >
                    <IconCheck size={18} />
                    {mode === 'edit_item' ? 'Guardar Cambios' : 'Crear Producto'}
                </Button>
            </div>
        </aside>
    );
}
