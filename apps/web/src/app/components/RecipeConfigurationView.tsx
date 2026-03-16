'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    IconChevronLeft, IconChevronRight, IconChevronDown, IconChevronUp,
    IconPlus, IconX, IconSearch, IconChefHat, IconCurrencyDollar,
    IconRuler, IconNotes, IconTrash, IconToolsKitchen2, IconAlertCircle,
    IconPackage, IconCheck
} from '@tabler/icons-react';
import clsx from 'clsx';
import {
    EditorMenuCategory, EditorMenuItem,
    COLOR_CLASSES
} from '../menuEditorTypes';
import { getIconComponent } from './IconPicker';
import { InventoryItem, RecipeIngredient, ProductRecipe, VariantRecipeIngredient } from '../inventoryTypes';

interface RecipeConfigurationViewProps {
    onBack: () => void;
    categories: EditorMenuCategory[];
    menuItems: EditorMenuItem[];
    inventoryItems: InventoryItem[];
    onSaveRecipe: (menuItemId: string, recipe: ProductRecipe) => void;
    getRecipeForItem: (menuItemId: string) => ProductRecipe | null;
    onCreateIngredient: (name: string) => void;
}

export default function RecipeConfigurationView({
    onBack,
    categories,
    menuItems,
    inventoryItems,
    onSaveRecipe,
    getRecipeForItem,
    onCreateIngredient
}: RecipeConfigurationViewProps) {
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedMenuItem, setSelectedMenuItem] = useState<EditorMenuItem | null>(null);

    // Recipe editing state
    const [baseIngredients, setBaseIngredients] = useState<RecipeIngredient[]>([]);
    const [variantIngredients, setVariantIngredients] = useState<VariantRecipeIngredient[]>([]);

    // Ingredient search/add state
    const [ingredientSearch, setIngredientSearch] = useState('');
    const [selectedIngredientId, setSelectedIngredientId] = useState('');
    const [ingredientQty, setIngredientQty] = useState('');
    const [addingToSection, setAddingToSection] = useState<'base' | string | null>(null); // 'base' or variantOptionId

    // Collapsible sections
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['base']));

    // Get available items only
    const availableItems = menuItems.filter(item => item.available);

    // Get items to display based on selected category or search
    const displayItems = selectedCategory
        ? availableItems.filter(item => item.categoryId === selectedCategory)
        : searchQuery
            ? availableItems.filter(item =>
                item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.description?.toLowerCase().includes(searchQuery.toLowerCase())
            )
            : availableItems;

    // Ingredients available for recipes (non-composite items)
    const ingredientsForRecipe = inventoryItems.filter(i => i.type !== 'product_composite');

    // Filtered ingredients for search
    const filteredIngredients = ingredientSearch
        ? ingredientsForRecipe.filter(i => i.name.toLowerCase().includes(ingredientSearch.toLowerCase()))
        : [];

    // Check if search term can create new ingredient
    const canCreateNew = ingredientSearch.length > 2 &&
        !ingredientsForRecipe.some(i => i.name.toLowerCase() === ingredientSearch.toLowerCase());

    const toggleSection = (sectionId: string) => {
        setExpandedSections(prev => {
            const next = new Set(prev);
            if (next.has(sectionId)) next.delete(sectionId);
            else next.add(sectionId);
            return next;
        });
    };

    // Handle selecting a menu item
    const handleSelectMenuItem = useCallback((item: EditorMenuItem) => {
        setSelectedMenuItem(item);
        const existingRecipe = getRecipeForItem(item.id);
        if (existingRecipe) {
            setBaseIngredients(existingRecipe.baseIngredients || []);
            setVariantIngredients(existingRecipe.variantIngredients || []);
        } else {
            setBaseIngredients([]);
            setVariantIngredients([]);
        }
        setIngredientSearch('');
        setSelectedIngredientId('');
        setIngredientQty('');
        setAddingToSection(null);
        setExpandedSections(new Set(['base']));
    }, [getRecipeForItem]);

    // Handle adding ingredient
    const handleAddIngredient = useCallback(() => {
        if (!selectedIngredientId || !ingredientQty || !addingToSection) return;
        const ing = ingredientsForRecipe.find(i => i.id === selectedIngredientId);
        if (!ing) return;

        const newIngredient: RecipeIngredient = {
            itemId: selectedIngredientId,
            quantity: parseFloat(ingredientQty),
            unit: ing.unit
        };

        if (addingToSection === 'base') {
            setBaseIngredients(prev => [...prev, newIngredient]);
        } else {
            // Adding to a variant option
            setVariantIngredients(prev => {
                const existing = prev.find(v => v.variantOptionId === addingToSection);
                if (existing) {
                    return prev.map(v =>
                        v.variantOptionId === addingToSection
                            ? { ...v, ingredients: [...v.ingredients, newIngredient] }
                            : v
                    );
                } else {
                    return [...prev, { variantOptionId: addingToSection, ingredients: [newIngredient] }];
                }
            });
        }

        setSelectedIngredientId('');
        setIngredientQty('');
        setIngredientSearch('');
        setAddingToSection(null);
    }, [selectedIngredientId, ingredientQty, addingToSection, ingredientsForRecipe]);

    // Handle removing ingredient
    const handleRemoveIngredient = useCallback((section: 'base' | string, index: number) => {
        if (section === 'base') {
            setBaseIngredients(prev => prev.filter((_, i) => i !== index));
        } else {
            setVariantIngredients(prev =>
                prev.map(v =>
                    v.variantOptionId === section
                        ? { ...v, ingredients: v.ingredients.filter((_, i) => i !== index) }
                        : v
                ).filter(v => v.ingredients.length > 0)
            );
        }
    }, []);

    // Handle saving recipe
    const handleSaveRecipe = useCallback(() => {
        if (!selectedMenuItem) return;
        const recipe: ProductRecipe = {
            menuItemId: selectedMenuItem.id,
            baseIngredients,
            variantIngredients
        };
        onSaveRecipe(selectedMenuItem.id, recipe);
        setSelectedMenuItem(null);
        setBaseIngredients([]);
        setVariantIngredients([]);
    }, [selectedMenuItem, baseIngredients, variantIngredients, onSaveRecipe]);

    // Calculate potential servings for the selected item
    const potentialServings = useMemo(() => {
        if (!selectedMenuItem || baseIngredients.length === 0) return null;

        const servings = baseIngredients.reduce((min, ing) => {
            const inventoryItem = inventoryItems.find(i => i.id === ing.itemId);
            if (!inventoryItem || inventoryItem.currentStock <= 0) return 0;
            const possible = Math.floor(inventoryItem.currentStock / ing.quantity);
            return possible < min ? possible : min;
        }, Infinity);

        return servings === Infinity ? 0 : servings;
    }, [selectedMenuItem, baseIngredients, inventoryItems]);

    return (
        <div className="flex-1 w-full h-full z-40 bg-zinc-950 flex overflow-hidden">
            {/* LEFT SECTION (Header + Products) */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Header */}
                <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-6 bg-zinc-950 backdrop-blur-md shrink-0">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onBack}
                            className="p-2 -ml-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full transition-colors"
                        >
                            <IconChevronLeft size={24} />
                        </button>
                        <div>
                            <h1 className="text-lg font-bold text-white leading-none">
                                Configurar Recetas del Menú
                            </h1>
                            <p className="text-xs text-zinc-500 mt-0.5">Selecciona un platillo para definir sus ingredientes</p>
                        </div>
                    </div>
                </header>

                {/* PRODUCTS SECTION */}
                <section className="flex-1 flex flex-col min-w-0 overflow-hidden">
                    {/* Category Pills */}
                    <div className="h-14 border-b border-zinc-800 flex items-center px-6 gap-2 overflow-x-auto shrink-0 bg-zinc-900/50">
                        <button
                            onClick={() => setSelectedCategory(null)}
                            className={clsx(
                                "flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-medium whitespace-nowrap transition-all",
                                !selectedCategory
                                    ? "bg-white text-black border-white shadow-sm"
                                    : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-600"
                            )}
                        >
                            <IconPackage size={16} />
                            Todos
                        </button>
                        {categories.map(category => {
                            const CategoryIcon = getIconComponent(category.icon);
                            const isSelected = selectedCategory === category.id;
                            // Color RGB for inline styles
                            const colorRgb: Record<string, string> = {
                                red: '239,68,68', orange: '249,115,22', amber: '245,158,11', yellow: '234,179,8',
                                lime: '132,204,22', green: '34,197,94', emerald: '16,185,129', cyan: '6,182,212',
                                blue: '59,130,246', indigo: '99,102,241', purple: '168,85,247', pink: '236,72,153',
                            };
                            const rgb = colorRgb[category.color] || colorRgb.red;

                            return (
                                <button
                                    key={category.id}
                                    onClick={() => setSelectedCategory(category.id)}
                                    className="px-4 py-1.5 rounded-full font-medium text-sm border transition-all whitespace-nowrap flex items-center gap-2 shrink-0"
                                    style={{
                                        backgroundColor: `rgba(${rgb}, ${isSelected ? 0.2 : 0.1})`,
                                        color: `rgb(${rgb})`,
                                        borderColor: `rgba(${rgb}, ${isSelected ? 0.6 : 0.3})`,
                                        boxShadow: isSelected ? `0 0 0 2px rgba(${rgb}, 0.25)` : 'none'
                                    }}
                                >
                                    <span style={{ color: `rgb(${rgb})` }}><CategoryIcon size={16} /></span>
                                    {category.name}
                                </button>
                            );
                        })}
                    </div>

                    {/* Product Grid */}
                    <div
                        className="flex-1 overflow-y-auto p-6"
                        style={{
                            backgroundColor: '#121214',
                            backgroundImage: 'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
                            backgroundSize: '40px 40px'
                        }}
                    >
                        {displayItems.length === 0 ? (
                            <div className="text-center text-zinc-500 py-12">
                                <p>No hay productos disponibles</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3">
                                {displayItems.map(item => {
                                    const ItemIcon = getIconComponent(item.icon);
                                    const colorClasses = COLOR_CLASSES[item.color];
                                    const isSelected = selectedMenuItem?.id === item.id;
                                    const existingRecipe = getRecipeForItem(item.id);
                                    const hasRecipe = existingRecipe && existingRecipe.baseIngredients.length > 0;

                                    // Color RGB values for inline styles
                                    const colorRgb: Record<string, string> = {
                                        red: '239,68,68', orange: '249,115,22', amber: '245,158,11', yellow: '234,179,8',
                                        lime: '132,204,22', green: '34,197,94', emerald: '16,185,129', cyan: '6,182,212',
                                        blue: '59,130,246', indigo: '99,102,241', purple: '168,85,247', pink: '236,72,153',
                                    };
                                    const rgb = colorRgb[item.color] || colorRgb.red;

                                    return (
                                        <button
                                            key={item.id}
                                            onClick={() => handleSelectMenuItem(item)}
                                            className={clsx(
                                                "group flex items-stretch bg-zinc-900 rounded-xl overflow-hidden text-left relative active:scale-[0.98] transition-all",
                                                !isSelected && hasRecipe && "border border-emerald-500/30 hover:border-emerald-500/50",
                                                !isSelected && !hasRecipe && "border border-zinc-800 hover:border-zinc-600"
                                            )}
                                            style={isSelected ? {
                                                border: `2px solid rgba(${rgb}, 0.6)`,
                                                boxShadow: `0 0 0 3px rgba(${rgb}, 0.2)`
                                            } : undefined}
                                        >
                                            {/* Icon column */}
                                            <div className={clsx(
                                                "w-16 shrink-0 flex items-center justify-center",
                                                colorClasses.bg + "/20"
                                            )}>
                                                <ItemIcon
                                                    size={32}
                                                    className={clsx(
                                                        colorClasses.text,
                                                        "group-hover:scale-110 transition-transform"
                                                    )}
                                                />
                                            </div>

                                            {/* Content column */}
                                            <div className="flex-1 p-3 min-w-0">
                                                <div className="flex items-start justify-between gap-2">
                                                    <h3 className="font-bold text-white text-sm leading-tight truncate">
                                                        {item.name}
                                                    </h3>
                                                </div>
                                                {hasRecipe ? (
                                                    <span className="mt-1 inline-block text-emerald-400 text-[10px] font-medium bg-emerald-500/10 px-1.5 py-0.5 rounded">
                                                        {existingRecipe.baseIngredients.length} ingredientes
                                                    </span>
                                                ) : (
                                                    <span className="mt-1 inline-block text-amber-400 text-[10px] font-medium">
                                                        Sin receta
                                                    </span>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </section>
            </div>

            {/* RECIPE SIDEBAR (Right) - Full height */}
            <aside className="w-[420px] bg-zinc-900 border-l border-zinc-800 flex flex-col shrink-0">
                {selectedMenuItem ? (
                    <>
                        {/* Header */}
                        <div className="p-5 border-b border-zinc-800 bg-zinc-950">
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="text-red-400 mb-1">
                                        <span className="text-xs font-bold uppercase tracking-wider">Receta</span>
                                    </div>
                                    <h2 className="text-xl font-bold text-white">{selectedMenuItem.name}</h2>
                                </div>
                                <button
                                    onClick={() => setSelectedMenuItem(null)}
                                    className="p-1.5 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg"
                                >
                                    <IconX size={18} />
                                </button>
                            </div>

                            {/* Potential Servings Indicator */}
                            {potentialServings !== null && baseIngredients.length > 0 && (
                                <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-emerald-300">Porciones Disponibles:</span>
                                        <span className="text-2xl font-bold text-emerald-400">{potentialServings}</span>
                                    </div>
                                    <p className="text-[10px] text-zinc-500 mt-1">Basado en el inventario actual</p>
                                </div>
                            )}
                        </div>

                        {/* Scrollable Content */}
                        <div className="flex-1 overflow-y-auto">
                            {/* BASE INGREDIENTS SECTION */}
                            <div className="border-b border-zinc-800">
                                <button
                                    onClick={() => {
                                        toggleSection('base');
                                        // Auto-set addingToSection when expanding
                                        if (!expandedSections.has('base')) {
                                            setAddingToSection('base');
                                        }
                                    }}
                                    className="w-full p-4 flex items-center justify-between hover:bg-zinc-800/50"
                                >
                                    <div className="flex items-center gap-2">
                                        {expandedSections.has('base') ? <IconChevronDown size={18} /> : <IconChevronRight size={18} />}
                                        <span className="font-bold text-white">Ingredientes Base</span>
                                        <span className="text-xs text-zinc-500">({baseIngredients.length})</span>
                                    </div>
                                    <span className="text-[10px] text-emerald-400 uppercase">Siempre</span>
                                </button>

                                {expandedSections.has('base') && (
                                    <div className="px-4 pb-4 space-y-2">
                                        {baseIngredients.map((ing, idx) => {
                                            const item = ingredientsForRecipe.find(i => i.id === ing.itemId);
                                            return (
                                                <div key={idx} className="flex items-center justify-between p-2 bg-zinc-950 rounded-lg group">
                                                    <span className="text-zinc-300 text-sm">{item?.name || 'Item'}</span>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-emerald-400 text-sm font-medium">{ing.quantity} {ing.unit}</span>
                                                        <button
                                                            onClick={() => handleRemoveIngredient('base', idx)}
                                                            className="text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100"
                                                        >
                                                            <IconTrash size={14} />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        {baseIngredients.length === 0 && (
                                            <p className="text-zinc-500 text-sm py-2">Sin ingredientes base</p>
                                        )}
                                        {/* Inline add ingredient form for base - always visible when expanded */}
                                        <div className="mt-2 space-y-2 bg-zinc-950 rounded-lg p-3">
                                            {/* Search row with + button */}
                                            <div className="flex gap-2 items-center">
                                                <div className="relative flex-1">
                                                    <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" size={14} />
                                                    <input
                                                        type="text"
                                                        placeholder="Buscar ingrediente..."
                                                        value={addingToSection === 'base' ? ingredientSearch : ''}
                                                        onChange={e => { setAddingToSection('base'); setIngredientSearch(e.target.value); setSelectedIngredientId(''); }}
                                                        onFocus={() => setAddingToSection('base')}
                                                        className="w-full h-7 bg-zinc-900 border border-zinc-700 rounded-lg pl-8 pr-2 text-xs text-white focus:border-emerald-500 outline-none"
                                                    />
                                                </div>
                                                <button
                                                    onClick={() => onCreateIngredient(ingredientSearch || '')}
                                                    className="w-7 h-7 flex items-center justify-center bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 hover:border-emerald-500/50 rounded-md transition-all"
                                                    title="Nuevo ingrediente"
                                                >
                                                    <IconPlus size={14} />
                                                </button>
                                            </div>
                                            {addingToSection === 'base' && ingredientSearch && !selectedIngredientId && (
                                                <div className="max-h-24 overflow-y-auto bg-zinc-900 border border-zinc-700 rounded divide-y divide-zinc-800">
                                                    {filteredIngredients.slice(0, 5).map(item => (
                                                        <button
                                                            key={item.id}
                                                            onClick={() => { setSelectedIngredientId(item.id); setIngredientSearch(item.name); }}
                                                            className="w-full text-left p-2 hover:bg-zinc-800 text-xs text-zinc-300"
                                                        >
                                                            {item.name}
                                                        </button>
                                                    ))}
                                                    {filteredIngredients.length === 0 && (
                                                        <p className="p-2 text-zinc-500 text-xs">No encontrado</p>
                                                    )}
                                                </div>
                                            )}
                                            {addingToSection === 'base' && selectedIngredientId && (
                                                <div className="flex gap-2 items-center">
                                                    <div className="flex-1 bg-zinc-900 rounded-lg px-2 h-7 text-xs text-emerald-400 border border-emerald-500/30 flex items-center justify-between">
                                                        <span className="truncate">{ingredientsForRecipe.find(i => i.id === selectedIngredientId)?.name}</span>
                                                        <button
                                                            onClick={() => { setSelectedIngredientId(''); setIngredientSearch(''); }}
                                                            className="ml-2 text-zinc-500 hover:text-red-400"
                                                        >
                                                            <IconX size={12} />
                                                        </button>
                                                    </div>
                                                    {/* Custom quantity input with +/- and unit */}
                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            onClick={() => setIngredientQty(String(Math.max(0, (parseFloat(ingredientQty) || 0) - 1)))}
                                                            className="w-7 h-7 flex items-center justify-center bg-zinc-800 text-zinc-400 border border-zinc-700 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30 rounded-md transition-all text-sm font-bold"
                                                        >
                                                            −
                                                        </button>
                                                        <div className="flex items-center justify-center h-7 bg-zinc-800 rounded-md border border-zinc-700 focus-within:border-emerald-500 px-2 gap-1 min-w-[55px]">
                                                            <input
                                                                type="number"
                                                                placeholder="0"
                                                                value={ingredientQty}
                                                                onChange={e => setIngredientQty(e.target.value)}
                                                                className="w-5 bg-transparent text-xs text-white text-center outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                                autoFocus
                                                            />
                                                            <span className="text-xs text-zinc-400">
                                                                {ingredientsForRecipe.find(i => i.id === selectedIngredientId)?.unit || ''}
                                                            </span>
                                                        </div>
                                                        <button
                                                            onClick={() => setIngredientQty(String((parseFloat(ingredientQty) || 0) + 1))}
                                                            className="w-7 h-7 flex items-center justify-center bg-zinc-800 text-zinc-400 border border-zinc-700 hover:bg-emerald-500/20 hover:text-emerald-400 hover:border-emerald-500/30 rounded-md transition-all text-sm font-bold"
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                    <button
                                                        onClick={handleAddIngredient}
                                                        disabled={!ingredientQty}
                                                        className="w-7 h-7 flex items-center justify-center bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 hover:border-emerald-500/50 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:border-zinc-700 rounded-md transition-all"
                                                    >
                                                        <IconCheck size={14} />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* VARIANT GROUPS */}
                            {selectedMenuItem.variantGroups && selectedMenuItem.variantGroups.map(group => (
                                <div key={group.id} className="border-b border-zinc-800">
                                    <button
                                        onClick={() => toggleSection(group.id)}
                                        className="w-full p-4 flex items-center justify-between hover:bg-zinc-800/50"
                                    >
                                        <div className="flex items-center gap-2">
                                            {expandedSections.has(group.id) ? <IconChevronDown size={18} /> : <IconChevronRight size={18} />}
                                            <span className="font-bold text-white">{group.name}</span>
                                        </div>
                                        <span className="text-[10px] text-amber-400 uppercase">Por opción</span>
                                    </button>

                                    {expandedSections.has(group.id) && (
                                        <div className="px-4 pb-4 space-y-3">
                                            {group.options.map(option => {
                                                const optionIngredients = variantIngredients.find(v => v.variantOptionId === option.id)?.ingredients || [];
                                                const isAddingToThis = addingToSection === option.id;
                                                return (
                                                    <div
                                                        key={option.id}
                                                        className={`bg-zinc-950 rounded-lg p-3 cursor-pointer transition-all duration-200 border ${isAddingToThis
                                                            ? 'border-emerald-500/50 bg-emerald-500/5 shadow-lg shadow-emerald-500/10'
                                                            : 'border-transparent hover:bg-zinc-900 hover:border-zinc-700'
                                                            }`}
                                                        onClick={() => setAddingToSection(isAddingToThis ? null : option.id)}
                                                    >
                                                        <div className="flex items-center justify-between mb-2">
                                                            <div className="flex items-center gap-2">
                                                                <span className={`text-sm font-medium transition-colors ${isAddingToThis ? 'text-emerald-300' : 'text-zinc-200'}`}>{option.name}</span>
                                                                {option.priceModifier !== 0 && (
                                                                    <span className="text-xs text-zinc-500">
                                                                        {option.priceModifier > 0 ? '+' : ''}{option.priceModifier}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            {isAddingToThis ? (
                                                                <IconChevronDown size={14} className="text-emerald-400" />
                                                            ) : (
                                                                <IconChevronRight size={14} className="text-zinc-500" />
                                                            )}
                                                        </div>
                                                        {optionIngredients.length > 0 && (
                                                            <div className="space-y-1" onClick={e => e.stopPropagation()}>
                                                                {optionIngredients.map((ing, idx) => {
                                                                    const item = ingredientsForRecipe.find(i => i.id === ing.itemId);
                                                                    return (
                                                                        <div key={idx} className="flex items-center justify-between text-xs group">
                                                                            <span className="text-zinc-400">{item?.name}</span>
                                                                            <div className="flex items-center gap-2">
                                                                                <span className="text-emerald-400">{ing.quantity} {ing.unit}</span>
                                                                                <button
                                                                                    onClick={() => handleRemoveIngredient(option.id, idx)}
                                                                                    className="text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100"
                                                                                >
                                                                                    <IconTrash size={12} />
                                                                                </button>
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        )}
                                                        {optionIngredients.length === 0 && !isAddingToThis && (
                                                            <p className="text-zinc-600 text-xs">Sin ingredientes</p>
                                                        )}
                                                        {/* Inline add ingredient form */}
                                                        {isAddingToThis && (
                                                            <div className="mt-2 space-y-2" onClick={e => e.stopPropagation()}>
                                                                {/* Search row with + button */}
                                                                <div className="flex gap-2 items-center">
                                                                    <div className="relative flex-1">
                                                                        <IconSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500" size={14} />
                                                                        <input
                                                                            type="text"
                                                                            placeholder="Buscar ingrediente..."
                                                                            value={ingredientSearch}
                                                                            onChange={e => { setIngredientSearch(e.target.value); setSelectedIngredientId(''); }}
                                                                            className="w-full h-7 bg-zinc-900 border border-zinc-700 rounded-lg pl-8 pr-2 text-xs text-white focus:border-emerald-500 outline-none"
                                                                            autoFocus
                                                                        />
                                                                    </div>
                                                                    <button
                                                                        onClick={() => onCreateIngredient(ingredientSearch || '')}
                                                                        className="w-7 h-7 flex items-center justify-center bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 hover:border-emerald-500/50 rounded-md transition-all"
                                                                        title="Nuevo ingrediente"
                                                                    >
                                                                        <IconPlus size={14} />
                                                                    </button>
                                                                </div>
                                                                {ingredientSearch && !selectedIngredientId && (
                                                                    <div className="max-h-24 overflow-y-auto bg-zinc-900 border border-zinc-700 rounded divide-y divide-zinc-800">
                                                                        {filteredIngredients.slice(0, 5).map(item => (
                                                                            <button
                                                                                key={item.id}
                                                                                onClick={() => { setSelectedIngredientId(item.id); setIngredientSearch(item.name); }}
                                                                                className="w-full text-left p-2 hover:bg-zinc-800 text-xs text-zinc-300"
                                                                            >
                                                                                {item.name}
                                                                            </button>
                                                                        ))}
                                                                        {filteredIngredients.length === 0 && (
                                                                            <p className="p-2 text-zinc-500 text-xs">No encontrado</p>
                                                                        )}
                                                                    </div>
                                                                )}
                                                                {selectedIngredientId && (
                                                                    <div className="flex gap-2 items-center">
                                                                        <div className="flex-1 bg-zinc-900 rounded-lg px-2 h-7 text-xs text-emerald-400 border border-emerald-500/30 flex items-center justify-between">
                                                                            <span className="truncate">{ingredientsForRecipe.find(i => i.id === selectedIngredientId)?.name}</span>
                                                                            <button
                                                                                onClick={() => { setSelectedIngredientId(''); setIngredientSearch(''); }}
                                                                                className="ml-2 text-zinc-500 hover:text-red-400"
                                                                            >
                                                                                <IconX size={12} />
                                                                            </button>
                                                                        </div>
                                                                        {/* Custom quantity input with +/- and unit */}
                                                                        <div className="flex items-center gap-1">
                                                                            <button
                                                                                onClick={() => setIngredientQty(String(Math.max(0, (parseFloat(ingredientQty) || 0) - 1)))}
                                                                                className="w-7 h-7 flex items-center justify-center bg-zinc-800 text-zinc-400 border border-zinc-700 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30 rounded-md transition-all text-sm font-bold"
                                                                            >
                                                                                −
                                                                            </button>
                                                                            <div className="flex items-center justify-center h-7 bg-zinc-800 rounded-md border border-zinc-700 focus-within:border-emerald-500 px-2 gap-1 min-w-[55px]">
                                                                                <input
                                                                                    type="number"
                                                                                    placeholder="0"
                                                                                    value={ingredientQty}
                                                                                    onChange={e => setIngredientQty(e.target.value)}
                                                                                    className="w-5 bg-transparent text-xs text-white text-center outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                                                    autoFocus
                                                                                />
                                                                                <span className="text-xs text-zinc-400">
                                                                                    {ingredientsForRecipe.find(i => i.id === selectedIngredientId)?.unit || ''}
                                                                                </span>
                                                                            </div>
                                                                            <button
                                                                                onClick={() => setIngredientQty(String((parseFloat(ingredientQty) || 0) + 1))}
                                                                                className="w-7 h-7 flex items-center justify-center bg-zinc-800 text-zinc-400 border border-zinc-700 hover:bg-emerald-500/20 hover:text-emerald-400 hover:border-emerald-500/30 rounded-md transition-all text-sm font-bold"
                                                                            >
                                                                                +
                                                                            </button>
                                                                        </div>
                                                                        <button
                                                                            onClick={handleAddIngredient}
                                                                            disabled={!ingredientQty}
                                                                            className="w-7 h-7 flex items-center justify-center bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 hover:border-emerald-500/50 disabled:bg-zinc-800 disabled:text-zinc-500 disabled:border-zinc-700 rounded-md transition-all"
                                                                        >
                                                                            <IconCheck size={14} />
                                                                        </button>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            ))}

                            {/* Help text when no section selected */}
                            {!addingToSection && (
                                <div className="p-4 border-t border-zinc-800 bg-zinc-900/50">
                                    <p className="text-xs text-zinc-500 text-center">
                                        Expande <span className="text-emerald-400">Ingredientes Base</span> o selecciona una <span className="text-amber-400">opción de variante</span> para agregar ingredientes
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="p-4 border-t border-zinc-800 bg-zinc-950 flex gap-3">
                            <button
                                onClick={() => setSelectedMenuItem(null)}
                                className="px-4 py-2.5 rounded-lg font-medium text-red-400 bg-red-500/10 border border-transparent hover:bg-red-500/20 hover:border-red-500/30 active:scale-95 transition-all duration-200"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleSaveRecipe}
                                className="flex-1 py-2.5 rounded-lg font-bold text-emerald-400 bg-emerald-500/20 border border-emerald-500/30 hover:bg-emerald-500/30 hover:border-emerald-500/50 active:scale-95 flex items-center justify-center gap-2 transition-all duration-200"
                            >
                                <IconCheck size={18} />
                                Guardar
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 p-8">
                        <IconChefHat size={48} className="mb-4 opacity-30" />
                        <p className="text-lg font-medium">Selecciona un platillo</p>
                        <p className="text-sm text-center mt-2">
                            Haz clic en cualquier producto del menú para configurar sus ingredientes.
                        </p>
                    </div>
                )}
            </aside>
        </div>
    );
}
