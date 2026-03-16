'use client';

import {
    IconChevronLeft,
    IconSearch,
    IconFilter,
    IconPlus,
    IconLayoutGrid,
    IconList,
    IconAlertTriangle,
    IconCurrencyDollar,
    IconPackage,
    IconTrendingUp,
    IconChartBar,
    IconArrowRight,
    IconBox
} from '@tabler/icons-react';
import { InventoryItem, InventoryCategory, getCategoryColor, ProductRecipe } from '../inventoryTypes';
import InventoryCard from './InventoryCard';
import StockAdjustmentDialog from './StockAdjustmentDialog';
import QuickRestockModal from './QuickRestockModal';
import NewItemModal from './NewItemModal';
import NewCategoryModal from './NewCategoryModal';
import RecipeConfigurationView from './RecipeConfigurationView';
import IngredientsManagementView from './IngredientsManagementView';
import { INITIAL_MENU_CATEGORIES, INITIAL_MENU_ITEMS } from '../menuEditorTypes';
import clsx from 'clsx';
import { useState, useMemo, useEffect, useCallback } from 'react';

interface InventoryPageProps { }

// MOCK DATA with hamburger ingredients - varied stock levels for visual variety
const INITIAL_ITEMS: InventoryItem[] = [
    // Proteins - Mixed states
    { id: 'ing_carne_res', name: 'Carne de Res Molida', category: 'proteins', currentStock: 9000, minThreshold: 500, idealStock: 8000, unit: 'gr', costAvg: 0.15, lastUpdated: new Date(), type: 'ingredient' }, // EXCESS (blue)
    { id: 'ing_tocino', name: 'Tocino', category: 'proteins', currentStock: 120, minThreshold: 300, idealStock: 3000, unit: 'gr', costAvg: 0.25, lastUpdated: new Date(), type: 'ingredient' }, // CRITICAL (red)
    { id: 'ing_pollo', name: 'Pechuga de Pollo', category: 'proteins', currentStock: 250, minThreshold: 400, idealStock: 5000, unit: 'gr', costAvg: 0.12, lastUpdated: new Date(), type: 'ingredient' }, // ALERT (orange)
    // Dairy - Mixed states  
    { id: 'ing_queso_cheddar', name: 'Queso Cheddar', category: 'dairy', currentStock: 1500, minThreshold: 200, idealStock: 2500, unit: 'gr', costAvg: 0.20, lastUpdated: new Date(), type: 'ingredient' }, // HEALTHY (green)
    { id: 'ing_queso_americano', name: 'Queso Americano', category: 'dairy', currentStock: 80, minThreshold: 200, idealStock: 2000, unit: 'gr', costAvg: 0.18, lastUpdated: new Date(), type: 'ingredient' }, // CRITICAL (red)
    { id: 'ing_queso_suizo', name: 'Queso Suizo', category: 'dairy', currentStock: 2000, minThreshold: 150, idealStock: 1500, unit: 'gr', costAvg: 0.22, lastUpdated: new Date(), type: 'ingredient' }, // EXCESS (blue)
    // Vegetables - Mixed states
    { id: 'ing_lechuga', name: 'Lechuga', category: 'vegetables', currentStock: 50, minThreshold: 10, idealStock: 80, unit: 'pz', costAvg: 15, lastUpdated: new Date(), type: 'ingredient' },
    { id: 'ing_tomate', name: 'Tomate', category: 'vegetables', currentStock: 8, minThreshold: 15, idealStock: 100, unit: 'pz', costAvg: 8, lastUpdated: new Date(), type: 'ingredient' }, // CRITICAL
    { id: 'ing_cebolla', name: 'Cebolla', category: 'vegetables', currentStock: 12, minThreshold: 10, idealStock: 60, unit: 'pz', costAvg: 6, lastUpdated: new Date(), type: 'ingredient' }, // LOW
    { id: 'ing_pepinillos', name: 'Pepinillos', category: 'vegetables', currentStock: 800, minThreshold: 100, idealStock: 1500, unit: 'gr', costAvg: 0.08, lastUpdated: new Date(), type: 'ingredient' },
    { id: 'ing_jalapenos', name: 'Jalapeños', category: 'vegetables', currentStock: 500, minThreshold: 80, idealStock: 800, unit: 'gr', costAvg: 0.10, lastUpdated: new Date(), type: 'ingredient' },
    { id: 'ing_aguacate', name: 'Aguacate', category: 'vegetables', currentStock: 5, minThreshold: 8, idealStock: 50, unit: 'pz', costAvg: 35, lastUpdated: new Date(), type: 'ingredient' }, // CRITICAL
    // Bread - Mixed states
    { id: 'ing_pan_brioche', name: 'Pan Brioche', category: 'bread', currentStock: 80, minThreshold: 20, idealStock: 120, unit: 'pz', costAvg: 12, lastUpdated: new Date(), type: 'ingredient' },
    { id: 'ing_pan_integral', name: 'Pan Integral', category: 'bread', currentStock: 18, minThreshold: 15, idealStock: 80, unit: 'pz', costAvg: 10, lastUpdated: new Date(), type: 'ingredient' }, // LOW
    { id: 'ing_bollo_artesanal', name: 'Bollo Artesanal', category: 'bread', currentStock: 100, minThreshold: 20, idealStock: 150, unit: 'pz', costAvg: 8, lastUpdated: new Date(), type: 'ingredient' },
    // Sauces - Mixed states
    { id: 'ing_mayonesa', name: 'Mayonesa', category: 'sauces', currentStock: 2000, minThreshold: 300, idealStock: 3000, unit: 'ml', costAvg: 0.05, lastUpdated: new Date(), type: 'ingredient' },
    { id: 'ing_ketchup', name: 'Ketchup', category: 'sauces', currentStock: 2500, minThreshold: 400, idealStock: 4000, unit: 'ml', costAvg: 0.04, lastUpdated: new Date(), type: 'ingredient' },
    { id: 'ing_mostaza', name: 'Mostaza', category: 'sauces', currentStock: 200, minThreshold: 250, idealStock: 2500, unit: 'ml', costAvg: 0.06, lastUpdated: new Date(), type: 'ingredient' }, // CRITICAL
    { id: 'ing_bbq', name: 'Salsa BBQ', category: 'sauces', currentStock: 280, minThreshold: 200, idealStock: 2000, unit: 'ml', costAvg: 0.08, lastUpdated: new Date(), type: 'ingredient' }, // LOW
    { id: 'ing_salsa_secreta', name: 'Salsa Secreta de la Casa', category: 'sauces', currentStock: 800, minThreshold: 150, idealStock: 1500, unit: 'ml', costAvg: 0.15, lastUpdated: new Date(), type: 'ingredient' },
];

const INITIAL_CATEGORIES: { id: InventoryCategory | 'all', label: string, icon?: string, color?: string }[] = [
    { id: 'all', label: 'Todo', icon: 'package' },
    { id: 'proteins', label: 'Proteínas', icon: 'meat', color: 'red' },
    { id: 'dairy', label: 'Lácteos', icon: 'cheese', color: 'yellow' },
    { id: 'vegetables', label: 'Vegetales', icon: 'salad', color: 'green' },
    { id: 'bread', label: 'Panes', icon: 'bread', color: 'amber' },
    { id: 'sauces', label: 'Salsas', icon: 'bottle', color: 'orange' },
];

export default function InventoryPage({ }: InventoryPageProps) {
    const [items, setItems] = useState<InventoryItem[]>(INITIAL_ITEMS);
    const [categories, setCategories] = useState(INITIAL_CATEGORIES);

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<InventoryCategory | 'all' | 'critical'>('all');
    const [view, setView] = useState<'dashboard' | 'list' | 'recipe_config' | 'ingredients'>('dashboard');

    // Modal States
    const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
    const [isNewItemModalOpen, setIsNewItemModalOpen] = useState(false);
    const [isNewCategoryModalOpen, setIsNewCategoryModalOpen] = useState(false);
    const [adjustmentItem, setAdjustmentItem] = useState<InventoryItem | null>(null);
    const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
    const [newIngredientName, setNewIngredientName] = useState(''); // For pre-filling from recipe view
    const [forceIngredientType, setForceIngredientType] = useState(false);

    // Sync MENU_ITEMS to InventoryItems on mount
    useEffect(() => {
        setItems(prev => {
            const newItems = [...prev];
            let changed = false;

            INITIAL_MENU_ITEMS.forEach(menuItem => {
                const existingIndex = newItems.findIndex(i => i.linkedProductId === menuItem.id);

                const hamburgerProductRecipe: ProductRecipe = {
                    menuItemId: 'item-4',
                    baseIngredients: [
                        { itemId: 'ing_carne_res', quantity: 150, unit: 'gr' },
                        { itemId: 'ing_bollo_artesanal', quantity: 1, unit: 'pz' },
                    ],
                    variantIngredients: [
                        { variantOptionId: 'vo-9', ingredients: [{ itemId: 'ing_lechuga', quantity: 1, unit: 'pz' }] },
                        { variantOptionId: 'vo-10', ingredients: [{ itemId: 'ing_tomate', quantity: 1, unit: 'pz' }] },
                        { variantOptionId: 'vo-11', ingredients: [{ itemId: 'ing_cebolla', quantity: 1, unit: 'pz' }] },
                        { variantOptionId: 'vo-13', ingredients: [{ itemId: 'ing_tocino', quantity: 2, unit: 'pz' }] },
                        { variantOptionId: 'vo-14', ingredients: [{ itemId: 'ing_queso_americano', quantity: 1, unit: 'pz' }] },
                    ]
                };

                if (existingIndex === -1) {
                    // Create virtual inventory item for the Menu Product
                    newItems.push({
                        id: `product_${menuItem.id}`,
                        name: menuItem.name,
                        category: 'menu_product', // Special category
                        currentStock: 0,
                        minThreshold: 0,
                        idealStock: 0,
                        unit: 'pz',
                        costAvg: 0, // Could be derived
                        lastUpdated: new Date(),
                        type: 'product_composite',
                        linkedProductId: menuItem.id,
                        productRecipe: menuItem.id === 'item-4' ? hamburgerProductRecipe : undefined
                    });
                    changed = true;
                } else if (menuItem.id === 'item-4') {
                    // Force update productRecipe if it's the hamburger
                    // Simple check if it's undefined or different (naïve check)
                    const existingRecipe = newItems[existingIndex].productRecipe;
                    if (!existingRecipe || JSON.stringify(existingRecipe) !== JSON.stringify(hamburgerProductRecipe)) {
                        newItems[existingIndex] = {
                            ...newItems[existingIndex],
                            productRecipe: hamburgerProductRecipe
                        };
                        changed = true;
                    }
                }
            });
            return changed ? newItems : prev;
        });
    }, []);

    const handleCreateItem = (itemData: any) => {
        if (itemData.id) {
            // Update existing
            setItems(prev => prev.map(item =>
                item.id === itemData.id ? { ...item, ...itemData } : item
            ));
        } else {
            // Create new
            const item: InventoryItem = {
                ...itemData,
                id: Date.now().toString(),
            };
            setItems(prev => [...prev, item]);
        }
    };

    const handleCreateCategory = (label: string, icon?: string, color?: string) => {
        const newId = label.toLowerCase().replace(/\s+/g, '_');
        setCategories(prev => [...prev, { id: newId, label, icon, color }]);
    };

    const handleConfirmRestock = (updates: { itemId: string; quantity: number }[]) => {
        const newItems = items.map(item => {
            const update = updates.find(u => u.itemId === item.id);
            if (update) {
                return {
                    ...item,
                    currentStock: item.currentStock + update.quantity,
                    lastUpdated: new Date()
                };
            }
            return item;
        });
        setItems(newItems);
    };

    const handleConfirmAdjustment = (itemId: string, newStock: number, reason: string) => {
        setItems(prev => prev.map(item => {
            if (item.id === itemId) {
                return { ...item, currentStock: newStock, lastUpdated: new Date() };
            }
            return item;
        }));
        console.log(`Adjusted ${itemId}: ${newStock} (${reason})`);
    };

    // Recalculate stocks for composite items (Recipes)
    const itemsWithCalculatedStock = useMemo(() => {
        return items.map(item => {
            if (item.type === 'product_composite' && item.recipe && item.recipe.length > 0) {
                // Calculate max possible servings based on ingredients
                const maxServings = item.recipe.reduce((min, ing) => {
                    const ingredient = items.find(i => i.id === ing.itemId);
                    if (!ingredient || ingredient.currentStock <= 0) return 0;
                    const possible = Math.floor(ingredient.currentStock / ing.quantity);
                    return possible < min ? possible : min;
                }, Infinity);

                // If Infinity (no ingredients or logic error), default to 0
                return {
                    ...item,
                    currentStock: maxServings === Infinity ? 0 : maxServings
                };
            }
            return item;
        });
    }, [items]);

    // Derived Stats
    const criticalItems = itemsWithCalculatedStock.filter(i => i.currentStock <= i.minThreshold);
    const criticalCount = criticalItems.length;
    const totalValue = itemsWithCalculatedStock.reduce((sum, item) => sum + (item.currentStock * item.costAvg), 0);
    const totalItems = itemsWithCalculatedStock.length;

    // Category Distribution for Chart
    const categoryDistribution = categories.filter(c => c.id !== 'all').map(cat => {
        const catItems = itemsWithCalculatedStock.filter(i => i.category === cat.id);
        const value = catItems.reduce((sum, i) => sum + (i.currentStock * i.costAvg), 0);
        return {
            id: cat.id,
            label: cat.label,
            value,
            count: catItems.length,
            percent: totalValue > 0 ? (value / totalValue) * 100 : 0
        };
    }).sort((a, b) => b.value - a.value);

    // Filter Logic
    const filteredItems = useMemo(() => {
        return itemsWithCalculatedStock.filter(item => {
            const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());

            if (!matchesSearch) return false;

            if (selectedCategory === 'all') return true;
            if (selectedCategory === 'critical') {
                return item.currentStock <= item.minThreshold;
            }
            return item.category === selectedCategory;
        });
    }, [itemsWithCalculatedStock, searchQuery, selectedCategory]);

    const handleAdjust = (item: InventoryItem) => {
        setAdjustmentItem(item);
    };

    // Helper to get stats per category
    const getCategoryStats = (catId: InventoryCategory) => {
        const catItems = itemsWithCalculatedStock.filter(i => i.category === catId);
        return {
            count: catItems.length,
            critical: catItems.filter(i => i.currentStock <= i.minThreshold).length
        };
    };

    return (
        <div className="flex-1 w-full flex flex-col h-full bg-[#121214] text-zinc-100 font-sans overflow-hidden">
            {/* Main Header - hide in recipe_config and ingredients views */}
            {view !== 'recipe_config' && view !== 'ingredients' && (
                <header className="flex-shrink-0 h-16 border-b border-zinc-800 flex items-center justify-between px-6 bg-zinc-950 backdrop-blur-md z-20">
                    <div className="flex items-center gap-4">
                        {view === 'list' && (
                            <button
                                onClick={() => {
                                    setView('dashboard');
                                    setSelectedCategory('all');
                                }}
                                className="p-2 -ml-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full transition-colors"
                            >
                                <IconChevronLeft size={24} />
                            </button>
                        )}
                        <div className="flex items-center gap-2">
                            <IconBox size={20} className="text-red-400" />
                            <h1 className="text-lg font-bold text-white leading-none">
                                {view === 'dashboard'
                                    ? 'Control de Inventario'
                                    : selectedCategory === 'all'
                                        ? 'Todos los Productos'
                                        : selectedCategory === 'critical'
                                            ? 'Productos Críticos'
                                            : categories.find(c => c.id === selectedCategory)?.label || 'Inventario'
                                }
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setIsNewCategoryModalOpen(true)}
                            className="p-1 px-3 text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors border border-transparent hover:border-zinc-700"
                        >
                            + Sección
                        </button>

                        <button
                            onClick={() => setView('ingredients')}
                            className="p-1 px-3 text-sm text-emerald-400 hover:text-white hover:bg-emerald-600/20 rounded-lg transition-colors border border-emerald-500/30 hover:border-emerald-500"
                        >
                            Ingredientes
                        </button>

                        <button
                            onClick={() => setView('recipe_config')}
                            className="p-1 px-3 text-sm text-purple-400 hover:text-white hover:bg-purple-600/20 rounded-lg transition-colors border border-purple-500/30 hover:border-purple-500"
                        >
                            Recetas del Menú
                        </button>

                        <div className="h-6 w-px bg-zinc-800 mx-1" />

                        {/* View Switcher */}
                        <div className="flex p-1 bg-zinc-800 rounded-lg">
                            <button
                                onClick={() => setView('dashboard')}
                                className={clsx(
                                    "p-1.5 rounded-md transition-all",
                                    view === 'dashboard' ? "bg-zinc-700 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200"
                                )}
                                title="Deshboard"
                            >
                                <IconLayoutGrid size={18} />
                            </button>
                            <button
                                onClick={() => setView('list')}
                                className={clsx(
                                    "p-1.5 rounded-md transition-all",
                                    view === 'list' ? "bg-zinc-700 text-white shadow-sm" : "text-zinc-400 hover:text-zinc-200"
                                )}
                                title="Lista Detallada"
                            >
                                <IconList size={18} />
                            </button>
                        </div>

                        <div className="h-6 w-px bg-zinc-800 mx-1" />

                        <button
                            onClick={() => setIsRestockModalOpen(true)}
                            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold transition-colors shadow-lg shadow-emerald-900/20 text-sm"
                        >
                            <IconPlus size={18} />
                            <span className="hidden md:inline">Recepción</span>
                        </button>
                    </div>
                </header>
            )}

            {/* Recipe Configuration Full View */}
            {view === 'recipe_config' && (
                <RecipeConfigurationView
                    onBack={() => setView('dashboard')}
                    categories={INITIAL_MENU_CATEGORIES}
                    menuItems={INITIAL_MENU_ITEMS}
                    inventoryItems={items}
                    onSaveRecipe={(menuItemId, newRecipe) => {
                        setItems(prev => {
                            const existingItem = prev.find(i => i.linkedProductId === menuItemId);
                            if (existingItem) {
                                return prev.map(i =>
                                    i.id === existingItem.id ? { ...i, productRecipe: newRecipe } : i
                                );
                            }
                            return prev;
                        });
                    }}
                    getRecipeForItem={(menuItemId) => {
                        const inventoryItem = items.find(i => i.linkedProductId === menuItemId);
                        return inventoryItem?.productRecipe || null;
                    }}
                    onCreateIngredient={(name) => {
                        // Open the new item modal with ingredient type forced
                        setNewIngredientName(name);
                        setForceIngredientType(true);
                        setIsNewItemModalOpen(true);
                    }}
                />
            )}

            {/* Ingredients Management Full View */}
            {view === 'ingredients' && (
                <IngredientsManagementView
                    onBack={() => setView('dashboard')}
                    items={items}
                    categories={categories}
                    onItemsChange={setItems}
                    onCategoriesChange={setCategories}
                    onSaveItem={handleCreateItem}
                    onOpenNewCategoryModal={() => setIsNewCategoryModalOpen(true)}
                    onOpenStockModal={(item) => setAdjustmentItem(item)}
                />
            )}

            {/* Content Area - hide in recipe_config and ingredients views */}
            {view !== 'recipe_config' && view !== 'ingredients' && (
                <div className="flex-1 overflow-hidden relative">
                    {/* Dashboard View */}
                    {view === 'dashboard' && (
                        <div className="absolute inset-0 p-6 pb-32 overflow-y-auto scrollbar-hide">
                            <div className="flex flex-col lg:flex-row gap-6 h-full">

                                {/* Left Column: KPI & Main Content */}
                                <div className="flex-1 flex flex-col gap-6">
                                    {/* KPI Cards */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl shadow-sm">
                                            <div className="flex items-start justify-between mb-2">
                                                <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-500">
                                                    <IconCurrencyDollar size={20} />
                                                </div>
                                                <span className="text-xs text-emerald-400 font-medium">+2.5%</span>
                                            </div>
                                            <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">Valor Total</p>
                                            <p className="text-xl font-bold text-white mt-0.5">${totalValue.toLocaleString('es-MX')}</p>
                                        </div>

                                        <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl shadow-sm">
                                            <div className="flex items-start justify-between mb-2">
                                                <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500">
                                                    <IconPackage size={20} />
                                                </div>
                                            </div>
                                            <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">Productos</p>
                                            <p className="text-xl font-bold text-white mt-0.5">{totalItems}</p>
                                        </div>

                                        <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl shadow-sm">
                                            <div className="flex items-start justify-between mb-2">
                                                <div className="p-2 bg-purple-500/10 rounded-lg text-purple-500">
                                                    <IconTrendingUp size={20} />
                                                </div>
                                            </div>
                                            <p className="text-zinc-500 text-xs font-medium uppercase tracking-wider">Top Cat.</p>
                                            <p className="text-xl font-bold text-white mt-0.5">{categoryDistribution[0]?.label || '-'}</p>
                                        </div>
                                    </div>

                                    {/* Chart Section */}
                                    <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl">
                                        <h3 className="text-white font-bold mb-6 flex items-center gap-2">
                                            <IconChartBar size={20} className="text-zinc-400" />
                                            Distribución de Valor por Categoría
                                        </h3>
                                        <div className="space-y-4">
                                            {categoryDistribution.map((cat) => (
                                                <div key={cat.id} className="group">
                                                    <div className="flex justify-between text-sm mb-1.5">
                                                        <span className="text-zinc-300 font-medium">{cat.label}</span>
                                                        <span className="text-zinc-500">${cat.value.toLocaleString()} ({cat.percent.toFixed(1)}%)</span>
                                                    </div>
                                                    <div className="h-2.5 bg-zinc-800 rounded-full overflow-hidden">
                                                        <div
                                                            className={clsx("h-full rounded-full transition-all group-hover:brightness-110", getCategoryColor(cat.id as InventoryCategory).replace('text-', 'bg-').replace('-400', '-500'))}
                                                            style={{ width: `${cat.percent}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Category Grid */}
                                    <div>
                                        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                            Secciones
                                            <span className="text-xs font-normal text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded-full">{categories.length - 1}</span>
                                        </h2>

                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {categories.filter(c => c.id !== 'all').map((cat) => {
                                                const stats = getCategoryStats(cat.id as InventoryCategory);
                                                return (
                                                    <button
                                                        key={cat.id}
                                                        onClick={() => {
                                                            setSelectedCategory(cat.id as InventoryCategory);
                                                            setView('list');
                                                        }}
                                                        className="bg-zinc-900 border border-zinc-800 hover:border-zinc-600 p-4 rounded-xl text-left transition-all group flex items-center justify-between"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className={clsx("w-10 h-10 rounded-lg flex items-center justify-center bg-zinc-800", getCategoryColor(cat.id as InventoryCategory))}>
                                                                <div className="w-2.5 h-2.5 rounded-full bg-current" />
                                                            </div>
                                                            <div>
                                                                <span className="font-bold text-zinc-200 block">{cat.label}</span>
                                                                <span className="text-xs text-zinc-500">{stats.count} items</span>
                                                            </div>
                                                        </div>
                                                        <IconChevronLeft size={18} className="rotate-180 text-zinc-600 group-hover:text-white transition-colors" />
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column: Alerts Panel */}
                                <div className="w-full lg:w-80 flex-shrink-0 flex flex-col gap-6">
                                    <div className="bg-zinc-900/50 border border-zinc-800 p-5 rounded-2xl h-full backdrop-blur-sm flex flex-col">
                                        <h3 className="text-white font-bold mb-4 flex items-center gap-2 text-red-500">
                                            <IconAlertTriangle size={20} />
                                            Alertas Críticas
                                        </h3>

                                        <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-track-zinc-900 scrollbar-thumb-zinc-700">
                                            {criticalItems.length === 0 ? (
                                                <div className="text-center py-10 text-zinc-500">
                                                    <p>Todo en orden 👍</p>
                                                </div>
                                            ) : (
                                                criticalItems.map(item => (
                                                    <div key={item.id} className="bg-red-500/5 p-3 rounded-xl border border-red-500/20 flex gap-3">
                                                        <div className="flex-1 min-w-0">
                                                            <p className="font-medium text-zinc-200 truncate">{item.name}</p>
                                                            <div className="flex items-center gap-2 mt-1">
                                                                <span className="text-xs font-bold text-red-400">{item.currentStock} {item.unit}</span>
                                                                <span className="text-[10px] text-zinc-500">Min: {item.minThreshold}</span>
                                                            </div>
                                                            <div className="mt-2 h-1 bg-red-900/30 rounded-full overflow-hidden">
                                                                <div
                                                                    className="h-full bg-red-500 rounded-full"
                                                                    style={{ width: `${(item.currentStock / item.minThreshold) * 100}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => setAdjustmentItem(item)}
                                                            className="text-zinc-500 hover:text-white hover:bg-zinc-800 p-1 rounded-lg self-start"
                                                        >
                                                            <IconPlus size={16} />
                                                        </button>
                                                    </div>
                                                ))
                                            )}
                                        </div>

                                        <div className="mt-4 pt-4 border-t border-zinc-800">
                                            <button
                                                onClick={() => setIsRestockModalOpen(true)}
                                                className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm font-medium rounded-lg transition-colors"
                                            >
                                                Ir a Recepción Rápida
                                            </button>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>
                    )}

                    {/* List View */}
                    {view === 'list' && (
                        <div className="absolute inset-0 flex flex-col">
                            {/* Secondary Header / Toolbar */}
                            <div className="flex-shrink-0 p-4 border-b border-zinc-800 flex flex-col md:flex-row gap-4 bg-zinc-900/30">
                                {/* Search Bar */}
                                <div className="flex-1 max-w-md relative">
                                    <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
                                    <input
                                        type="text"
                                        placeholder="Buscar..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:border-zinc-600 transition-colors placeholder:text-zinc-600"
                                    />
                                </div>

                                {/* Filters */}
                                <div className="flex gap-2 overflow-x-auto scrollbar-hide flex-1">
                                    <button
                                        onClick={() => setSelectedCategory('all')}
                                        className={clsx(
                                            "px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap",
                                            selectedCategory === 'all'
                                                ? "bg-zinc-100 text-zinc-900 border-zinc-100"
                                                : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-white"
                                        )}
                                    >
                                        Todo
                                    </button>

                                    <button
                                        onClick={() => setSelectedCategory('critical')}
                                        className={clsx(
                                            "px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap flex items-center gap-1.5",
                                            selectedCategory === 'critical'
                                                ? "bg-red-500/10 text-red-500 border-red-500/50"
                                                : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-red-900/50 hover:text-red-400"
                                        )}
                                    >
                                        <IconAlertTriangle size={14} />
                                        Crítico
                                        {criticalCount > 0 && (
                                            <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 rounded-full min-w-[16px] h-4 flex items-center justify-center">
                                                {criticalCount}
                                            </span>
                                        )}
                                    </button>

                                    <div className="w-px h-6 bg-zinc-800 mx-1 self-center" />

                                    {categories.filter(c => c.id !== 'all').map(cat => (
                                        <button
                                            key={cat.id}
                                            onClick={() => setSelectedCategory(cat.id as InventoryCategory)}
                                            className={clsx(
                                                "px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap",
                                                selectedCategory === cat.id
                                                    ? "bg-zinc-800 text-white border-zinc-600"
                                                    : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-white"
                                            )}
                                        >
                                            {cat.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-32 scrollbar-hide">
                                {/* Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                    {filteredItems.map(item => (
                                        <InventoryCard
                                            key={item.id}
                                            item={item}
                                            onAdjust={handleAdjust}
                                        />
                                    ))}
                                </div>

                                {filteredItems.length === 0 && (
                                    <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
                                        <IconFilter size={48} stroke={1} className="mb-4 opacity-30" />
                                        <p className="text-lg font-medium">No se encontraron productos</p>
                                        <p className="text-sm">Intenta cambiar los filtros de búsqueda</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}

            <QuickRestockModal
                isOpen={isRestockModalOpen}
                onClose={() => setIsRestockModalOpen(false)}
                items={items}
                onConfirmRestock={handleConfirmRestock}
            />

            {adjustmentItem && (
                <StockAdjustmentDialog
                    isOpen={!!adjustmentItem}
                    onClose={() => setAdjustmentItem(null)}
                    item={adjustmentItem}
                    onConfirm={handleConfirmAdjustment}
                />
            )}

            <NewItemModal
                isOpen={isNewItemModalOpen}
                onClose={() => {
                    setIsNewItemModalOpen(false);
                    setNewIngredientName('');
                    setForceIngredientType(false);
                    setEditingItem(null);
                }}
                editingItem={editingItem || undefined}
                onConfirm={handleCreateItem}
                categories={categories.filter(c => c.id !== 'all')}
                existingItems={items.map(i => ({ id: i.id, name: i.name, unit: i.unit }))}
                forceType={forceIngredientType ? 'ingredient' : undefined}
                defaultName={newIngredientName}
                onCreateCategory={handleCreateCategory}
                defaultCategoryId={selectedCategory && selectedCategory !== 'all' && selectedCategory !== 'critical' ? selectedCategory : undefined}
            />

            <NewCategoryModal
                isOpen={isNewCategoryModalOpen}
                onClose={() => setIsNewCategoryModalOpen(false)}
                onConfirm={handleCreateCategory}
            />


        </div>
    );
}
