export type InventoryCategory = string;

export type StockStatus = 'critical' | 'low' | 'good' | 'overstock';

// Base types for different inventory roles
export type ItemType = 'ingredient' | 'supply' | 'condiment' | 'product_composite';

export interface RecipeIngredient {
    itemId: string; // ID of the inventory item (e.g., Meat ID)
    quantity: number; // Amount required per product unit
    unit: string; // Unit of the ingredient
}

// Ingredients for a specific variant option (e.g., "BBQ sauce" for BBQ option)
export interface VariantRecipeIngredient {
    variantOptionId: string; // ID of the menu variant option
    ingredients: RecipeIngredient[];
}

// Full recipe structure for a menu product
export interface ProductRecipe {
    menuItemId: string;
    baseIngredients: RecipeIngredient[]; // Always consumed
    variantIngredients: VariantRecipeIngredient[]; // Only consumed when option selected
}

export interface InventoryItem {
    id: string;
    name: string;
    category: InventoryCategory;
    currentStock: number;
    minThreshold: number;
    idealStock: number;
    unit: string;
    costAvg: number;
    lastUpdated: Date;

    // New Extended Logic
    type: ItemType;
    // For 'product_composite' (Menu Items)
    linkedProductId?: string; // Link to MENU_ITEMS
    recipe?: RecipeIngredient[]; // Legacy: simple flat recipe
    productRecipe?: ProductRecipe; // New: full recipe with variants

    // For 'ingredient'/'condiment' (Base Items)
    estimatedYield?: number; // Optional manual yield if not using full recipe logic
}

// Logic to determine status
export const getStockStatus = (current: number, min: number, ideal: number): StockStatus => {
    if (current <= min) return 'critical';
    if (current <= ideal * 0.5) return 'low';
    if (current > ideal * 1.2) return 'overstock';
    return 'good';
};

export const getStatusColor = (status: StockStatus): string => {
    switch (status) {
        case 'critical': return 'bg-red-500';
        case 'low': return 'bg-amber-500';
        case 'good': return 'bg-emerald-500';
        case 'overstock': return 'bg-blue-500';
    }
};

export const getCategoryColor = (category: InventoryCategory): string => {
    switch (category) {
        case 'meat': return 'bg-red-900/50 text-red-200';
        case 'produce': return 'bg-green-900/50 text-green-200';
        case 'dairy': return 'bg-yellow-900/50 text-yellow-200';
        case 'alcohol': return 'bg-purple-900/50 text-purple-200';
        default: return 'bg-zinc-800 text-zinc-400';
    }
};
