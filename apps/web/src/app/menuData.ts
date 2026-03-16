// Menu data types and mock products

export interface MenuCategory {
    id: string;
    name: string;
    icon: string; // emoji
}

export interface MenuItem {
    id: string;
    categoryId: string;
    name: string;
    description?: string;
    price: number;
    image?: string;
    popular?: boolean;
    modifiers?: MenuModifier[];
}

export interface MenuModifier {
    id: string;
    name: string;
    options: { id: string; name: string; price: number }[];
    required?: boolean;
}

// Categories
export const MENU_CATEGORIES: MenuCategory[] = [
    { id: 'entradas', name: 'Entradas', icon: '🥗' },
    { id: 'sopas', name: 'Sopas', icon: '🍜' },
    { id: 'platos-fuertes', name: 'Platos Fuertes', icon: '🍽️' },
    { id: 'hamburguesas', name: 'Hamburguesas', icon: '🍔' },
    { id: 'pizzas', name: 'Pizzas', icon: '🍕' },
    { id: 'pastas', name: 'Pastas', icon: '🍝' },
    { id: 'mariscos', name: 'Mariscos', icon: '🦐' },
    { id: 'bebidas', name: 'Bebidas', icon: '🥤' },
    { id: 'cocteles', name: 'Cócteles', icon: '🍹' },
    { id: 'postres', name: 'Postres', icon: '🍰' },
];

// Modifiers
export const COOKING_TERMS: MenuModifier = {
    id: 'termino',
    name: 'Término',
    required: true,
    options: [
        { id: 'rare', name: 'Rojo', price: 0 },
        { id: 'medium-rare', name: 'Medio Rojo', price: 0 },
        { id: 'medium', name: 'Término Medio', price: 0 },
        { id: 'medium-well', name: 'Tres Cuartos', price: 0 },
        { id: 'well-done', name: 'Bien Cocido', price: 0 },
    ]
};

export const SIDE_OPTIONS: MenuModifier = {
    id: 'guarnicion',
    name: 'Guarnición',
    required: false,
    options: [
        { id: 'papas-fritas', name: 'Papas Fritas', price: 0 },
        { id: 'ensalada', name: 'Ensalada', price: 0 },
        { id: 'arroz', name: 'Arroz', price: 0 },
        { id: 'verduras', name: 'Verduras al Vapor', price: 25 },
        { id: 'pure', name: 'Puré de Papa', price: 20 },
    ]
};

// Menu Items
export const MENU_ITEMS: MenuItem[] = [
    // Entradas
    { id: 'e1', categoryId: 'entradas', name: 'Ensalada César', description: 'Lechuga romana, parmesano, crutones, aderezo césar', price: 145, popular: true },
    { id: 'e2', categoryId: 'entradas', name: 'Nachos con Queso', description: 'Totopos con queso fundido, jalapeños, pico de gallo', price: 165 },
    { id: 'e3', categoryId: 'entradas', name: 'Alitas BBQ', description: '10 alitas bañadas en salsa BBQ casera', price: 185, popular: true },
    { id: 'e4', categoryId: 'entradas', name: 'Guacamole', description: 'Aguacate, cebolla, cilantro, chile serrano', price: 125 },
    { id: 'e5', categoryId: 'entradas', name: 'Calamares Fritos', description: 'Calamares empanizados con salsa tártara', price: 195 },

    // Sopas
    { id: 's1', categoryId: 'sopas', name: 'Sopa Azteca', description: 'Caldo de jitomate, tortilla, aguacate, queso', price: 95 },
    { id: 's2', categoryId: 'sopas', name: 'Crema de Elote', description: 'Crema de elote con chile poblano', price: 85 },
    { id: 's3', categoryId: 'sopas', name: 'Consomé de Pollo', description: 'Caldo de pollo con verduras', price: 75 },

    // Platos Fuertes
    { id: 'pf1', categoryId: 'platos-fuertes', name: 'Filete de Res', description: '300g de filete con guarnición', price: 385, popular: true, modifiers: [COOKING_TERMS, SIDE_OPTIONS] },
    { id: 'pf2', categoryId: 'platos-fuertes', name: 'Costillas BBQ', description: 'Costillas de cerdo bañadas en BBQ', price: 345, modifiers: [SIDE_OPTIONS] },
    { id: 'pf3', categoryId: 'platos-fuertes', name: 'Pollo a la Parrilla', description: 'Pechuga marinada con hierbas', price: 245, modifiers: [SIDE_OPTIONS] },
    { id: 'pf4', categoryId: 'platos-fuertes', name: 'Arrachera', description: '250g de arrachera con guarnición', price: 325, popular: true, modifiers: [COOKING_TERMS, SIDE_OPTIONS] },

    // Hamburguesas
    { id: 'h1', categoryId: 'hamburguesas', name: 'Hamburguesa Clásica', description: 'Carne de res, lechuga, tomate, cebolla', price: 185, popular: true },
    { id: 'h2', categoryId: 'hamburguesas', name: 'Hamburguesa BBQ', description: 'Carne, tocino, aros de cebolla, salsa BBQ', price: 215 },
    { id: 'h3', categoryId: 'hamburguesas', name: 'Hamburguesa Hawaiana', description: 'Carne, piña, jamón, queso', price: 205 },
    { id: 'h4', categoryId: 'hamburguesas', name: 'Hamburguesa Doble', description: 'Doble carne, doble queso', price: 265 },

    // Pizzas
    { id: 'pz1', categoryId: 'pizzas', name: 'Pizza Margarita', description: 'Tomate, mozzarella, albahaca', price: 195 },
    { id: 'pz2', categoryId: 'pizzas', name: 'Pizza Pepperoni', description: 'Pepperoni, queso mozzarella', price: 225, popular: true },
    { id: 'pz3', categoryId: 'pizzas', name: 'Pizza Hawaiana', description: 'Jamón, piña, queso', price: 215 },
    { id: 'pz4', categoryId: 'pizzas', name: 'Pizza 4 Quesos', description: 'Mozzarella, parmesano, gorgonzola, cheddar', price: 245 },

    // Pastas
    { id: 'pa1', categoryId: 'pastas', name: 'Spaghetti Boloñesa', description: 'Pasta con salsa de carne', price: 175 },
    { id: 'pa2', categoryId: 'pastas', name: 'Fettuccine Alfredo', description: 'Pasta en salsa cremosa', price: 185, popular: true },
    { id: 'pa3', categoryId: 'pastas', name: 'Pasta Carbonara', description: 'Pasta con tocino, huevo, parmesano', price: 195 },
    { id: 'pa4', categoryId: 'pastas', name: 'Lasaña', description: 'Lasaña de carne gratinada', price: 215 },

    // Mariscos
    { id: 'm1', categoryId: 'mariscos', name: 'Camarones al Mojo', description: 'Camarones en mantequilla con ajo', price: 295 },
    { id: 'm2', categoryId: 'mariscos', name: 'Filete de Pescado', description: 'Filete a la plancha con verduras', price: 265 },
    { id: 'm3', categoryId: 'mariscos', name: 'Coctel de Camarón', description: 'Camarones en salsa cóctel', price: 225 },
    { id: 'm4', categoryId: 'mariscos', name: 'Torre de Mariscos', description: 'Variedad de mariscos', price: 395, popular: true },

    // Bebidas
    { id: 'b1', categoryId: 'bebidas', name: 'Coca-Cola', description: 'Refresco 355ml', price: 45 },
    { id: 'b2', categoryId: 'bebidas', name: 'Limonada Natural', description: 'Limonada fresca', price: 55 },
    { id: 'b3', categoryId: 'bebidas', name: 'Agua Mineral', description: 'Topo Chico 355ml', price: 40 },
    { id: 'b4', categoryId: 'bebidas', name: 'Jugo de Naranja', description: 'Jugo natural', price: 65 },
    { id: 'b5', categoryId: 'bebidas', name: 'Café Americano', description: 'Café de la casa', price: 55 },
    { id: 'b6', categoryId: 'bebidas', name: 'Cerveza Corona', description: 'Cerveza 355ml', price: 65 },
    { id: 'b7', categoryId: 'bebidas', name: 'Cerveza Modelo', description: 'Cerveza 355ml', price: 65 },

    // Cócteles
    { id: 'c1', categoryId: 'cocteles', name: 'Margarita', description: 'Tequila, triple sec, limón', price: 125 },
    { id: 'c2', categoryId: 'cocteles', name: 'Mojito', description: 'Ron, hierba buena, limón, soda', price: 115 },
    { id: 'c3', categoryId: 'cocteles', name: 'Piña Colada', description: 'Ron, crema de coco, piña', price: 125 },
    { id: 'c4', categoryId: 'cocteles', name: 'Michelada', description: 'Cerveza, limón, clamato, salsas', price: 95 },

    // Postres
    { id: 'd1', categoryId: 'postres', name: 'Flan Napolitano', description: 'Flan casero con caramelo', price: 85 },
    { id: 'd2', categoryId: 'postres', name: 'Pastel de Chocolate', description: 'Pastel con ganache', price: 95, popular: true },
    { id: 'd3', categoryId: 'postres', name: 'Helado', description: '3 bolas, sabor a elegir', price: 75 },
    { id: 'd4', categoryId: 'postres', name: 'Tiramisú', description: 'Postre italiano con café', price: 105 },
    { id: 'd5', categoryId: 'postres', name: 'Churros con Chocolate', description: '6 churros con chocolate caliente', price: 95 },
];

// Helper to get items by category
export const getItemsByCategory = (categoryId: string): MenuItem[] => {
    return MENU_ITEMS.filter(item => item.categoryId === categoryId);
};

// Helper to get popular items
export const getPopularItems = (): MenuItem[] => {
    return MENU_ITEMS.filter(item => item.popular);
};
