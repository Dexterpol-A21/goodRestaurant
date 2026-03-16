'use client';

import { useState, useCallback, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
    IconPlus, IconToolsKitchen2
} from '@tabler/icons-react';
import {
    EditorMenuCategory, EditorMenuItem, EditorMode
} from '../menuEditorTypes';
import { MenuGrid } from './menu/MenuGrid';
import { MenuItemCard } from './menu/MenuItemCard';
import MenuEditorSidebar from './MenuEditorSidebar';
import { getIconComponent } from './IconPicker';

interface MenuEditorPageProps {
    categories: EditorMenuCategory[];
    items: EditorMenuItem[];
    onCategoriesChange: (categories: EditorMenuCategory[]) => void;
    onItemsChange: (items: EditorMenuItem[]) => void;
}

export default function MenuEditorPage({
    categories,
    items,
    onCategoriesChange,
    onItemsChange
}: MenuEditorPageProps) {
    // UI state
    const [selectedCategory, setSelectedCategory] = useState<string | null>(categories[0]?.id || null);

    // Sidebar State
    // We combine mode + selected item ID logic into specifics
    const [sidebarMode, setSidebarMode] = useState<EditorMode>('create_item');
    const [editingItemId, setEditingItemId] = useState<string | null>(null);
    const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);

    // Derived State
    const activeItem = useMemo(() =>
        items.find(i => i.id === editingItemId) || null
        , [items, editingItemId]);

    const activeCategory = useMemo(() =>
        categories.find(c => c.id === editingCategoryId) || null
        , [categories, editingCategoryId]);

    // Available Grid Items
    const availableItems = selectedCategory
        ? items.filter(i => i.categoryId === selectedCategory)
        : items;

    // --- HANDLERS ---

    // 1. Sidebar Triggers
    const handleCreateItem = () => {
        setSidebarMode('create_item');
        setEditingItemId(null);
        setEditingCategoryId(null); // Deselect category editing
    };

    const handleEditItem = (item: EditorMenuItem) => {
        setSidebarMode('edit_item');
        setEditingItemId(item.id);
        setEditingCategoryId(null);
    };

    const handleCreateCategory = () => {
        setSidebarMode('create_category');
        setEditingCategoryId(null);
        setEditingItemId(null);
    };

    const handleEditCategory = (categoryId: string) => {
        setSidebarMode('edit_category');
        setEditingCategoryId(categoryId);
        setEditingItemId(null);
        setSelectedCategory(categoryId); // Also select it for filtering
    };

    // 2. Data Actions

    // SAVE ITEM (Create or Update)
    const handleSaveItem = (itemData: Partial<EditorMenuItem>) => {
        if (sidebarMode === 'create_item') {
            const newItem: EditorMenuItem = {
                id: `item-${Date.now()}`,
                name: itemData.name || 'Nuevo Producto',
                categoryId: itemData.categoryId || selectedCategory || categories[0]?.id || '',
                description: itemData.description,
                basePrice: itemData.basePrice || 0,
                icon: itemData.icon || 'bowl',
                color: itemData.color || 'zinc',
                available: itemData.available ?? true,
                allowNotes: true,
                variantGroups: [],
                sortOrder: items.length,
                ...itemData
            } as EditorMenuItem; // Cast safe enough

            onItemsChange([...items, newItem]);
            // Stay in edit mode or switch to create new? usually nice to stay in view or reset
            // Let's switch to view or edit this item
            handleEditItem(newItem);
        } else if (sidebarMode === 'edit_item' && activeItem && itemData.id === activeItem.id) {
            const updated = { ...activeItem, ...itemData };
            onItemsChange(items.map(i => i.id === updated.id ? updated : i));
        }
    };

    // DELETE ITEM
    const handleDeleteItem = (itemId: string) => {
        if (confirm('¿Estás seguro de eliminar este producto?')) {
            onItemsChange(items.filter(i => i.id !== itemId));
            setSidebarMode('create_item'); // Reset to default
        }
    };

    // SAVE CATEGORY (Create or Update)
    const handleSaveCategory = (catData: Partial<EditorMenuCategory>) => {
        if (sidebarMode === 'create_category') {
            const newCat: EditorMenuCategory = {
                id: `cat-${Date.now()}`,
                name: catData.name || 'Nueva Categoría',
                icon: catData.icon || 'bowl',
                color: catData.color || 'emerald',
                sortOrder: categories.length,
                ...catData
            } as EditorMenuCategory;

            onCategoriesChange([...categories, newCat]);
            // Auto Select
            handleEditCategory(newCat.id);
        } else if (sidebarMode === 'edit_category' && activeCategory && catData.id === activeCategory.id) {
            const updated = { ...activeCategory, ...catData };
            onCategoriesChange(categories.map(c => c.id === updated.id ? updated : c));
        }
    };

    // DELETE CATEGORY
    const handleDeleteCategory = (catId: string) => {
        if (confirm('¿Eliminar categoría y sus productos?')) {
            onCategoriesChange(categories.filter(c => c.id !== catId));
            onItemsChange(items.filter(i => i.categoryId !== catId));

            if (selectedCategory === catId) setSelectedCategory(null);
            setSidebarMode('create_category'); // Reset
        }
    };

    return (
        <div className="flex-1 flex h-full bg-zinc-950 overflow-hidden">
            {/* LEFT SIDE: Product Grid */}
            <section className="flex-1 flex flex-col min-w-0">
                <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-6 bg-zinc-950 shrink-0">
                    <div className="flex items-center gap-2">
                        <IconToolsKitchen2 size={20} className="text-red-400" />
                        <h1 className="text-lg font-bold text-white">Editor de Menú</h1>
                    </div>
                    <button
                        onClick={handleCreateItem}
                        className="px-4 py-2 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 hover:border-emerald-500/50 active:scale-95 rounded-lg font-medium text-sm flex items-center gap-2 transition-all duration-200"
                    >
                        <IconPlus size={16} />
                        Nuevo Producto
                    </button>
                </header>

                {/* Category Pills */}
                <div className="h-14 border-b border-zinc-800 flex items-center px-6 gap-2 overflow-x-auto shrink-0 bg-zinc-900/50">
                    {categories.map(category => {
                        const CategoryIcon = getIconComponent(category.icon);
                        const isSelected = selectedCategory === category.id;
                        const isEditing = sidebarMode === 'edit_category' && editingCategoryId === category.id;

                        // Color Logic
                        const colorRgb: Record<string, string> = {
                            red: '239,68,68', orange: '249,115,22', amber: '245,158,11', yellow: '234,179,8',
                            lime: '132,204,22', green: '34,197,94', emerald: '16,185,129', cyan: '6,182,212',
                            blue: '59,130,246', indigo: '99,102,241', purple: '168,85,247', pink: '236,72,153',
                        };
                        const rgb = colorRgb[category.color] || colorRgb.red;
                        const activeStyle = isSelected || isEditing;

                        return (
                            <button
                                key={category.id}
                                onClick={() => {
                                    setSelectedCategory(category.id);
                                    handleEditCategory(category.id);
                                }}
                                onDoubleClick={() => handleEditCategory(category.id)}
                                className="px-4 py-1.5 rounded-full font-medium text-sm border transition-all whitespace-nowrap flex items-center gap-2 shrink-0"
                                style={{
                                    backgroundColor: `rgba(${rgb}, ${activeStyle ? 0.2 : 0.1})`,
                                    color: `rgb(${rgb})`,
                                    borderColor: `rgba(${rgb}, ${activeStyle ? 0.6 : 0.3})`,
                                    boxShadow: activeStyle ? `0 0 0 2px rgba(${rgb}, 0.25)` : 'none'
                                }}
                            >
                                <span style={{ color: `rgb(${rgb})` }}><CategoryIcon size={16} /></span>
                                {category.name}
                            </button>
                        );
                    })}
                    <button
                        onClick={handleCreateCategory}
                        className="px-4 py-1.5 rounded-full border border-dashed border-zinc-700 text-zinc-500 text-sm font-medium hover:border-emerald-500 hover:text-emerald-400 hover:bg-emerald-500/5 active:scale-95 flex items-center gap-2 shrink-0 transition-all duration-200"
                    >
                        <IconPlus size={14} />
                        Nueva
                    </button>
                </div>

                {/* Product Grid */}
                <MenuGrid
                    isEmpty={availableItems.length === 0}
                    emptyMessage="No hay productos"
                    emptySubMessage="Crea un producto con el botón de arriba"
                >
                    {availableItems.map(item => (
                        <MenuItemCard
                            key={item.id}
                            name={item.name}
                            price={item.basePrice}
                            description={item.description}
                            icon={item.icon}
                            color={item.color}
                            onClick={() => handleEditItem(item)}
                            isSelected={editingItemId === item.id}
                            badges={[
                                item.variantGroups.length > 0 && (
                                    <span key="opts" className="text-amber-400 text-[10px] font-medium">
                                        {item.variantGroups.length} grupo{item.variantGroups.length > 1 ? 's' : ''}
                                    </span>
                                ),
                                !item.available && (
                                    <span key="avail" className="text-red-400 text-[10px] font-medium">
                                        No disponible
                                    </span>
                                )
                            ].filter(Boolean)}
                        />
                    ))}
                </MenuGrid>
            </section>

            {/* RIGHT SIDE: Unified Sidebar */}
            <MenuEditorSidebar
                mode={sidebarMode}
                selectedItem={activeItem}
                selectedCategory={activeCategory}
                categories={categories}
                menuItems={items}
                onSaveItem={handleSaveItem}
                onSaveCategory={handleSaveCategory}
                onDeleteItem={handleDeleteItem}
                onDeleteCategory={handleDeleteCategory}
                onCancel={() => {
                    // Return to category context
                    if (activeItem && activeItem.categoryId) {
                        handleEditCategory(activeItem.categoryId);
                    } else if (selectedCategory) {
                        handleEditCategory(selectedCategory);
                    } else {
                        // Default fallback
                        setSidebarMode('create_item');
                        setEditingItemId(null);
                        setEditingCategoryId(null);
                    }
                }}
            />
        </div>
    );
}
