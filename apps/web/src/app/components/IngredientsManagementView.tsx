'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    IconChevronLeft, IconSearch, IconPlus, IconTrash, IconEdit,
    IconCheck, IconX, IconPackage, IconPalette, IconQuestionMark,
    IconSettings
} from '@tabler/icons-react';
import clsx from 'clsx';
import { InventoryItem, InventoryCategory } from '../inventoryTypes';
import IconPicker, { getIconComponent } from './IconPicker';
import ColorPicker from './ColorPicker';
import { MenuIconName, MenuColorName, COLOR_CLASSES } from '../menuEditorTypes';
import { Button } from '@/components/ui/button';
import IngredientEditorSidebar, { EditorMode } from './IngredientEditorSidebar';

interface IngredientCategory {
    id: InventoryCategory | 'all';
    label: string;
    color?: string;
    icon?: string;
}

// Default icons for categories
const DEFAULT_CATEGORY_ICONS: Record<string, MenuIconName> = {
    proteins: 'meat',
    dairy: 'cheese',
    vegetables: 'salad',
    bread: 'bread',
    sauces: 'bottle',
};

interface IngredientsManagementViewProps {
    onBack: () => void;
    items: InventoryItem[];
    categories: IngredientCategory[];
    onItemsChange: (items: InventoryItem[]) => void;
    onCategoriesChange: (categories: IngredientCategory[]) => void;
    onSaveItem: (item: any) => void;
    onOpenNewCategoryModal?: () => void; // Deprecated but kept for compatibility
}

export default function IngredientsManagementView({
    onBack,
    items,
    categories,
    onItemsChange,
    onCategoriesChange,
    onSaveItem,
}: IngredientsManagementViewProps) {
    // State
    const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState('');

    // Sidebar State
    const [sidebarMode, setSidebarMode] = useState<EditorMode>('none');

    // Selection State
    const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
    const [selectedCategoryToEdit, setSelectedCategoryToEdit] = useState<IngredientCategory | null>(null);

    const ingredientItems = items.filter(item => item.type === 'ingredient' || item.type === 'condiment' || item.type === 'supply');

    // Get items for selected category
    const displayItems = selectedCategoryFilter === 'all'
        ? ingredientItems
        : ingredientItems.filter(item => item.category === selectedCategoryFilter);

    // Apply search filter
    const filteredItems = searchQuery
        ? displayItems.filter(item =>
            item.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : displayItems;

    // Helper: Category Info
    const getCategoryInfo = (catId: string) => {
        const cat = categories.find(c => c.id === catId);
        return {
            label: cat?.label || catId,
            color: (cat?.color as MenuColorName) || 'zinc',
            icon: (cat?.icon as MenuIconName) || DEFAULT_CATEGORY_ICONS[catId] || 'package'
        };
    };

    // Color RGB Definition
    const COLORS_RGB: Record<string, string> = {
        emerald: '16, 185, 129', red: '239, 68, 68', blue: '59, 130, 246',
        amber: '245, 158, 11', zinc: '161, 161, 170', orange: '249,115,22',
        lime: '132,204,22', green: '34,197,94', cyan: '6,182,212',
        indigo: '99,102,241', purple: '168,85,247', pink: '236,72,153',
        yellow: '234,179,8'
    };

    // --- HANDLERS ---

    const handleCategoryClick = (catId: string) => {
        setSelectedCategoryFilter(catId);

        if (catId !== 'all') {
            // Always switch to category edit mode when clicking a category
            const cat = categories.find(c => c.id === catId);
            if (cat) {
                setSelectedItem(null);
                setSelectedCategoryToEdit(cat);
                setSidebarMode('edit_category');
            }
        } else {
            setSelectedItem(null);
            setSelectedCategoryToEdit(null);
            setSidebarMode('none');
        }
    };

    const handleCreateCategory = () => {
        setSelectedItem(null);
        setSelectedCategoryToEdit(null);
        setSidebarMode('create_category');
    };

    const handleCreateItem = () => {
        setSelectedItem(null);
        // Default category for new item is current filter if not 'all'
        setSidebarMode('create_item');
    };

    const handleEditItem = (item: InventoryItem) => {
        setSelectedItem(item);
        setSidebarMode('edit_item');
    };

    const handleManageStock = (item: InventoryItem) => {
        setSelectedItem(item);
        setSidebarMode('manage_stock');
    };

    const handleCancelSidebar = () => {
        // Return to category context if applicable
        if (selectedItem && selectedItem.category) {
            const cat = categories.find(c => c.id === selectedItem.category);
            if (cat) {
                setSelectedItem(null);
                setSelectedCategoryToEdit(cat);
                setSidebarMode('edit_category');
                setSelectedCategoryFilter(cat.id as string);
                return;
            }
        } else if (sidebarMode === 'create_item' && selectedCategoryFilter !== 'all') {
            const cat = categories.find(c => c.id === selectedCategoryFilter);
            if (cat) {
                setSelectedItem(null);
                setSelectedCategoryToEdit(cat);
                setSidebarMode('edit_category');
                return;
            }
        }

        // Default close
        setSidebarMode('none');
        setSelectedItem(null);
        setSelectedCategoryToEdit(null);
    };

    const handleSaveSidebarItem = (itemData: any) => {
        onSaveItem(itemData);
        // Close sidebar after save? Or allow continue?
        // Let's keep it open or close depending on UX preference.
        // Usually safer to close to confirm save visually (list update).
        handleCancelSidebar();
    };

    const handleSaveSidebarCategory = (catData: any) => {
        if (catData.id) {
            // Update existing
            onCategoriesChange(categories.map(c =>
                c.id === catData.id ? { ...c, ...catData } : c
            ));
        } else {
            // Create New
            const newCat = {
                ...catData,
                id: `cat-${Date.now()}` // Generate ID
            };
            onCategoriesChange([...categories, newCat]);
            setSelectedCategoryFilter(newCat.id); // Switch to new cat
        }
        handleCancelSidebar();
    };

    const handleDeleteSidebarCategory = (catId: string) => {
        if (confirm('¿Estás seguro de eliminar esta categoría?')) {
            onCategoriesChange(categories.filter(c => c.id !== catId));
            setSelectedCategoryFilter('all');
            handleCancelSidebar();
        }
    };

    return (
        <div className="flex-1 w-full h-full bg-zinc-950 flex overflow-hidden">
            {/* LEFT SECTION: Header + Categories + Grid */}
            <section className="flex-1 flex flex-col min-w-0">
                {/* HEADER */}
                <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-6 bg-zinc-950 shrink-0">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onBack}
                            className="p-2 -ml-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full transition-colors"
                        >
                            <IconChevronLeft size={24} />
                        </button>
                        <div>
                            <h1 className="text-lg font-bold text-white leading-none">
                                Gestión de Ingredientes
                            </h1>
                            <p className="text-xs text-zinc-500 mt-0.5">Inventario y existencias</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative w-64">
                            <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                            <input
                                type="text"
                                placeholder="Buscar..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:border-zinc-700 outline-none"
                            />
                        </div>
                        <Button
                            onClick={handleCreateItem}
                            variant="app-success"
                            className="gap-2"
                        >
                            <IconPlus size={18} />
                            Nuevo Ingrediente
                        </Button>
                    </div>
                </header>

                {/* CATEGORIES BAR */}
                <div className="h-14 border-b border-zinc-800 flex items-center px-6 gap-2 overflow-x-auto shrink-0 bg-zinc-900/50 custom-scrollbar">
                    {/* All Category */}
                    <button
                        onClick={() => setSelectedCategoryFilter('all')}
                        className={clsx(
                            "flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-medium whitespace-nowrap transition-all",
                            selectedCategoryFilter === 'all'
                                ? "bg-white text-black border-white shadow-sm"
                                : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-600"
                        )}
                    >
                        <IconPackage size={16} />
                        Todos
                    </button>

                    <div className="w-px h-6 bg-zinc-800 mx-1" />

                    {/* Categories List */}
                    {categories.filter(c => c.id !== 'all').map(cat => {
                        const isSelected = selectedCategoryFilter === cat.id;
                        const iconName = (cat.icon as MenuIconName) || DEFAULT_CATEGORY_ICONS[cat.id] || 'package';
                        const IconComponent = getIconComponent(iconName);

                        const colorName = (cat.color as MenuColorName) || 'zinc';
                        const rgb = COLORS_RGB[colorName] || COLORS_RGB.zinc;

                        return (
                            <div key={cat.id} className="group relative">
                                <button
                                    onClick={() => handleCategoryClick(cat.id as string)}
                                    className="px-4 py-1.5 rounded-full font-medium text-sm border transition-all whitespace-nowrap flex items-center gap-2 shrink-0"
                                    style={{
                                        backgroundColor: `rgba(${rgb}, ${isSelected ? 0.2 : 0.1})`,
                                        color: `rgb(${rgb})`,
                                        borderColor: `rgba(${rgb}, ${isSelected ? 0.6 : 0.3})`,
                                        boxShadow: isSelected ? `0 0 0 2px rgba(${rgb}, 0.25)` : 'none'
                                    }}
                                >
                                    <span style={{ color: `rgb(${rgb})` }} className="flex items-center justify-center">
                                        <IconComponent size={16} />
                                    </span>
                                    {cat.label}
                                </button>
                            </div>
                        );
                    })}

                    <button
                        onClick={handleCreateCategory}
                        className="px-4 py-1.5 rounded-full border border-dashed border-zinc-700 text-zinc-500 text-sm font-medium hover:border-emerald-500 hover:text-emerald-400 hover:bg-emerald-500/5 active:scale-95 flex items-center gap-2 shrink-0 transition-all duration-200"
                        title="Nueva Categoría"
                    >
                        <IconPlus size={14} />
                        Nueva
                    </button>
                </div>

                {/* GRID CONTENT */}
                <div className="flex-1 flex overflow-hidden">
                    <div
                        className="flex-1 overflow-y-auto p-6"
                        style={{
                            backgroundColor: '#09090b',
                            backgroundImage: `
                                linear-gradient(to right, #27272a 1px, transparent 1px),
                                linear-gradient(to bottom, #27272a 1px, transparent 1px)
                            `,
                            backgroundSize: '24px 24px'
                        }}
                    >
                        {filteredItems.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-zinc-500 opacity-60">
                                <IconPackage size={64} className="mb-4 text-zinc-700" />
                                <p>No se encontraron ingredientes</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 content-start">
                                {filteredItems.map(item => {
                                    const catInfo = getCategoryInfo(item.category);
                                    const colorClasses = COLOR_CLASSES[catInfo.color] || COLOR_CLASSES.red;
                                    const stockPercent = Math.min(100, (item.currentStock / item.idealStock) * 100);

                                    // 4-Level Stock Status based on minStock and idealStock
                                    const getStockStatus = () => {
                                        if (item.currentStock <= item.minThreshold * 0.5) {
                                            // CRÍTICO: Less than 50% of minimum
                                            return { level: 'critical', barColor: 'bg-red-600', textColor: 'text-red-400' };
                                        }
                                        if (item.currentStock <= item.minThreshold) {
                                            // ALERTA: Between 50% and 100% of minimum  
                                            return { level: 'alert', barColor: 'bg-orange-500', textColor: 'text-orange-400' };
                                        }
                                        if (item.currentStock <= item.idealStock) {
                                            // SALUDABLE: Above minimum, at or below ideal
                                            return { level: 'healthy', barColor: 'bg-emerald-500', textColor: 'text-emerald-400' };
                                        }
                                        // EXCESO: Above ideal stock
                                        return { level: 'excess', barColor: 'bg-blue-500', textColor: 'text-blue-400' };
                                    };
                                    const stockStatus = getStockStatus();
                                    const isCritical = stockStatus.level === 'critical' || stockStatus.level === 'alert';
                                    const IconComponent = getIconComponent(catInfo.icon);
                                    const isSelected = selectedItem?.id === item.id;
                                    const rgb = COLORS_RGB[catInfo.color] || COLORS_RGB.zinc;

                                    return (
                                        <div
                                            key={item.id}
                                            onClick={() => handleManageStock(item)}
                                            style={isSelected ? {
                                                borderColor: `rgba(${rgb}, 0.5)`,
                                                boxShadow: `0 0 0 2px rgba(${rgb}, 0.5)`
                                            } : undefined}
                                            className={clsx(
                                                "relative bg-zinc-900/80 backdrop-blur-sm border rounded-xl p-4 group hover:border-zinc-600 transition-all cursor-pointer shadow-sm hover:shadow-md",
                                                !isSelected && "border-zinc-800",
                                                isCritical && !isSelected && "border-red-500/30 bg-red-500/5"
                                            )}
                                        >
                                            <div className="flex justify-between items-start mb-3">
                                                <div className={clsx(
                                                    "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
                                                    colorClasses.bg + "/20"
                                                )}>
                                                    <IconComponent size={20} className={colorClasses.text} />
                                                </div>
                                                <div
                                                    className={clsx(
                                                        "p-1.5 rounded-lg transition-colors cursor-pointer",
                                                        isSelected
                                                            ? "opacity-100"
                                                            : "text-zinc-500 hover:text-white opacity-0 group-hover:opacity-100"
                                                    )}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleEditItem(item);
                                                    }}
                                                >
                                                    <IconEdit size={16} style={isSelected ? { color: `rgb(${rgb})` } : undefined} />
                                                </div>
                                            </div>

                                            <div className="mb-3">
                                                <h3 className="font-bold text-white text-sm leading-tight truncate">{item.name}</h3>
                                                <span className={clsx("text-[10px] uppercase font-bold tracking-wider opacity-70", colorClasses.text)}>
                                                    {catInfo.label}
                                                </span>
                                            </div>

                                            {/* Stock Bar */}
                                            <div className="space-y-1.5">
                                                <div className="flex justify-between text-xs">
                                                    <span className="text-zinc-500">Stock</span>
                                                    <span className={clsx("font-bold font-mono", stockStatus.textColor)}>
                                                        {item.currentStock} <span className="text-[10px] text-zinc-500">{item.unit}</span>
                                                    </span>
                                                </div>
                                                <div className="relative h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                                    {/* Progress bar fill */}
                                                    <div
                                                        className={clsx("h-full rounded-full transition-all", stockStatus.barColor)}
                                                        style={{ width: `${stockPercent}%` }}
                                                    />
                                                    {/* Min threshold marker */}
                                                    <div
                                                        className="absolute top-0 h-full w-0.5 bg-zinc-500/60"
                                                        style={{ left: `${Math.min(100, (item.minThreshold / item.idealStock) * 100)}%` }}
                                                        title={`Mínimo: ${item.minThreshold}`}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* RIGHT SIDEBAR - POLYMORPHIC */}
            <IngredientEditorSidebar
                mode={sidebarMode}
                selectedItem={selectedItem}
                selectedCategory={selectedCategoryToEdit}
                categories={categories.map(c => ({
                    id: c.id,
                    label: c.label,
                    icon: c.icon,
                    color: c.color
                }))}
                existingItems={items.map(i => ({
                    id: i.id,
                    name: i.name,
                    unit: i.unit,
                    category: i.category,
                    costAvg: i.costAvg,
                    currentStock: i.currentStock,
                    minThreshold: i.minThreshold,
                    idealStock: i.idealStock
                }))}
                defaultCategoryId={selectedCategoryFilter !== 'all' ? selectedCategoryFilter : undefined}
                onSaveItem={handleSaveSidebarItem}
                onSaveCategory={handleSaveSidebarCategory}
                onDeleteCategory={handleDeleteSidebarCategory}
                onCancel={handleCancelSidebar}
            />
        </div>
    );
}
