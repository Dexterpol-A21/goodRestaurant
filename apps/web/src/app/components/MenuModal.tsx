'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    IconX, IconPlus, IconTrash,
    IconToolsKitchen2, IconArmchair, IconCheck,
    IconChevronDown, IconChevronLeft, IconPaperBag, IconMotorbike, IconUser, IconMapPin, IconNote,
    IconMinus, IconSparkles
} from '@tabler/icons-react';
import clsx from 'clsx';
import {
    EditorMenuCategory, EditorMenuItem, EditorVariantOption,
    COLOR_CLASSES
} from '../menuEditorTypes';
import { getIconComponent } from './IconPicker';
import { MenuGrid } from './menu/MenuGrid';
import { MenuItemCard } from './menu/MenuItemCard';
import { OrderItem } from '../types';

interface TableOption {
    id: string;
    name: string;
    seats?: number;
}

interface MenuModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (items: OrderItem[], tableId: string, takeoutInfo?: { deliveryType: 'pickup' | 'delivery', customerName: string, address?: string }) => void;
    title: string;
    initialItems?: OrderItem[];
    categories: EditorMenuCategory[];
    menuItems: EditorMenuItem[];
    tables?: TableOption[];
    initialTableId?: string;
    isTakeout?: boolean;
}

interface SelectedVariant {
    groupId: string;
    groupName: string;
    option: EditorVariantOption;
}

interface CartItem extends OrderItem {
    menuItemId: string;
    seatIndex: number;
    selectedVariants?: SelectedVariant[];
}

export default function MenuModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    initialItems = [],
    categories,
    menuItems,
    tables = [],
    initialTableId,
    isTakeout = false
}: MenuModalProps) {
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [cart, setCart] = useState<CartItem[]>(
        initialItems.map(item => ({ ...item, menuItemId: item.id, seatIndex: 0 }))
    );
    const [searchQuery, setSearchQuery] = useState('');
    const [activeSeat, setActiveSeat] = useState(0);
    const [numSeats, setNumSeats] = useState(4);

    // Table selection
    const [selectedTableId, setSelectedTableId] = useState(initialTableId || '');
    const [showTableDropdown, setShowTableDropdown] = useState(false);
    const selectedTable = tables.find(t => t.id === selectedTableId);

    // Takeout state
    const [deliveryType, setDeliveryType] = useState<'pickup' | 'delivery'>('pickup');
    const [customerName, setCustomerName] = useState('');
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [orderNotes, setOrderNotes] = useState('');

    // Variant selection state
    const [pendingItem, setPendingItem] = useState<EditorMenuItem | null>(null);
    const [selectedVariants, setSelectedVariants] = useState<Record<string, EditorVariantOption[]>>({});
    const [pendingQuantity, setPendingQuantity] = useState(1);
    const [pendingNotes, setPendingNotes] = useState('');

    // Confirmation states for buttons
    const [confirmCancel, setConfirmCancel] = useState(false);
    const [confirmSend, setConfirmSend] = useState(false);

    // Extra seats
    const [extraSeats, setExtraSeats] = useState(0);
    const totalSeats = numSeats + extraSeats;

    // Custom product form
    const [showCustomProduct, setShowCustomProduct] = useState(false);
    const [customProductName, setCustomProductName] = useState('');
    const [customProductPrice, setCustomProductPrice] = useState(0);
    const [customProductDesc, setCustomProductDesc] = useState('');

    // Reset all states when modal closes
    useEffect(() => {
        if (!isOpen) {
            setConfirmCancel(false);
            setConfirmSend(false);
            setSelectedCategory(null);
            setPendingItem(null);
            setSelectedVariants({});
            setShowTableDropdown(false);
            setPendingQuantity(1);
            setPendingNotes('');
            setDeliveryType('pickup');
            setCustomerName('');
            setDeliveryAddress('');
            setOrderNotes('');
            setExtraSeats(0);
            setShowCustomProduct(false);
            setCustomProductName('');
            setCustomProductPrice(0);
            setCustomProductDesc('');
        }
    }, [isOpen]);

    // Update numSeats when selected table changes
    useEffect(() => {
        if (selectedTable?.seats) {
            setNumSeats(selectedTable.seats);
        }
    }, [selectedTable]);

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

    // Handle product click - always show confirmation modal
    const handleProductClick = useCallback((menuItem: EditorMenuItem) => {
        setPendingItem(menuItem);
        setPendingQuantity(1);
        setPendingNotes('');
        // Pre-select required options with first value
        const defaults: Record<string, EditorVariantOption[]> = {};
        menuItem.variantGroups.forEach(group => {
            if (group.required && group.options.length > 0) {
                defaults[group.id] = [group.options[0]];
            } else {
                defaults[group.id] = [];
            }
        });
        setSelectedVariants(defaults);
    }, []);

    // Add to cart directly
    const addToCartDirect = useCallback((menuItem: EditorMenuItem, variants: SelectedVariant[], quantity: number, notes: string) => {
        const priceModifier = variants.reduce((sum, v) => sum + v.option.priceModifier, 0);
        const variantString = variants.map(v => v.option.name).join(', ');
        const fullNotes = [variantString, notes].filter(Boolean).join(' - ');

        setCart(prev => {
            const existing = prev.find(
                item =>
                    item.menuItemId === menuItem.id &&
                    item.seatIndex === activeSeat &&
                    item.notes === fullNotes
            );
            if (existing) {
                return prev.map(item =>
                    item === existing
                        ? { ...item, quantity: item.quantity + quantity }
                        : item
                );
            }
            const newItem: CartItem = {
                id: `item-${Date.now()}`,
                menuItemId: menuItem.id,
                name: menuItem.name,
                quantity: quantity,
                unitPrice: menuItem.basePrice + priceModifier,
                seatIndex: activeSeat,
                selectedVariants: variants,
                notes: fullNotes || undefined,
            };
            return [...prev, newItem];
        });
    }, [activeSeat]);

    // Confirm and add to cart
    const handleConfirmVariants = useCallback(() => {
        if (!pendingItem) return;

        const variants: SelectedVariant[] = [];
        pendingItem.variantGroups.forEach(group => {
            const selected = selectedVariants[group.id] || [];
            selected.forEach(option => {
                variants.push({
                    groupId: group.id,
                    groupName: group.name,
                    option: option,
                });
            });
        });

        addToCartDirect(pendingItem, variants, pendingQuantity, pendingNotes);
        setPendingItem(null);
        setSelectedVariants({});
        setPendingQuantity(1);
        setPendingNotes('');
    }, [pendingItem, selectedVariants, pendingQuantity, pendingNotes, addToCartDirect]);

    // Cancel and close confirmation modal
    const handleCancelVariants = useCallback(() => {
        setPendingItem(null);
        setSelectedVariants({});
        setPendingQuantity(1);
        setPendingNotes('');
    }, []);

    // Add custom product to cart
    const addCustomProduct = useCallback(() => {
        if (!customProductName.trim() || customProductPrice <= 0) return;

        const customItem: CartItem = {
            id: `custom-${Date.now()}`,
            menuItemId: 'custom',
            name: customProductName.trim(),
            quantity: 1,
            unitPrice: customProductPrice,
            seatIndex: isTakeout ? 0 : activeSeat,
            notes: customProductDesc.trim() || undefined,
            modifiers: ['Producto personalizado'],
        };

        setCart(prev => [...prev, customItem]);
        setShowCustomProduct(false);
        setCustomProductName('');
        setCustomProductPrice(0);
        setCustomProductDesc('');
    }, [customProductName, customProductPrice, customProductDesc, activeSeat, isTakeout]);

    // Update quantity
    const updateQuantity = useCallback((itemId: string, delta: number) => {
        setCart(prev => {
            return prev.map(item => {
                if (item.id === itemId) {
                    const newQty = item.quantity + delta;
                    if (newQty <= 0) return null;
                    return { ...item, quantity: newQty };
                }
                return item;
            }).filter(Boolean) as CartItem[];
        });
    }, []);

    // Remove item
    const removeItem = useCallback((itemId: string) => {
        setCart(prev => prev.filter(item => item.id !== itemId));
    }, []);

    // Get items for a specific seat
    const getItemsForSeat = (seatIndex: number) => {
        return cart.filter(item => item.seatIndex === seatIndex);
    };

    // Calculate totals
    const subtotal = cart.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    const tax = subtotal * 0.16;
    const total = subtotal + tax;
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    // Handle confirm
    const handleConfirm = useCallback(() => {
        const orderItems: OrderItem[] = cart.map(item => ({
            id: item.id,
            name: item.name,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            modifiers: item.modifiers,
            notes: item.notes,
        }));
        onConfirm(orderItems, selectedTableId);
        setCart([]);
    }, [cart, onConfirm, selectedTableId]);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
                style={{ left: 56 }}
            >
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="w-full h-full flex flex-col bg-zinc-950"
                >
                    {/* MAIN CONTENT */}
                    <div className="flex flex-1 overflow-hidden">
                        {/* PRODUCTS SECTION */}
                        <section className="flex-1 flex flex-col min-w-0 bg-zinc-950">
                            {/* Page Header */}
                            <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-6 bg-zinc-950 backdrop-blur-md shrink-0">
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={onClose}
                                        className="p-2 -ml-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full transition-colors"
                                    >
                                        <IconChevronLeft size={24} />
                                    </button>
                                    <div>
                                        <h1 className="text-lg font-bold text-white leading-none">
                                            Crear Orden
                                        </h1>
                                        <p className="text-xs text-zinc-500 mt-0.5">Selecciona productos para agregar al pedido</p>
                                    </div>
                                </div>
                            </header>

                            {/* Category Pills */}
                            <div className="h-12 border-b border-zinc-800 flex items-center px-6 gap-2 overflow-x-auto shrink-0 bg-zinc-900/50">
                                <button
                                    onClick={() => setSelectedCategory(null)}
                                    className={clsx(
                                        "flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-medium whitespace-nowrap transition-all",
                                        !selectedCategory
                                            ? "bg-white text-black border-white shadow-sm"
                                            : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-600"
                                    )}
                                >
                                    Todos
                                </button>
                                {categories.map(category => {
                                    const CategoryIcon = getIconComponent(category.icon);
                                    const isSelected = selectedCategory === category.id;
                                    // Color RGB values for inline styles with opacity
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
                                            className="px-4 py-1.5 rounded-full font-medium text-sm border transition-all whitespace-nowrap flex items-center gap-2"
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
                            <MenuGrid
                                isEmpty={displayItems.length === 0}
                                emptyMessage="No hay productos disponibles"
                                emptySubMessage="Agrega productos en el Editor de Menú"
                                variant="dots"
                            >
                                {displayItems.map(item => {
                                    const inCart = cart.find(c => c.menuItemId === item.id);
                                    const hasVariants = item.variantGroups.length > 0;

                                    return (
                                        <MenuItemCard
                                            key={item.id}
                                            name={item.name}
                                            price={item.basePrice}
                                            description={item.description}
                                            icon={item.icon}
                                            color={item.color}
                                            onClick={() => handleProductClick(item)}
                                            isActive={!!inCart}
                                            badges={[
                                                hasVariants && (
                                                    <span key="opts" className="text-amber-400 text-[10px] font-medium">
                                                        Con opciones
                                                    </span>
                                                )
                                            ].filter(Boolean)}
                                        />
                                    );
                                })}

                                {/* Custom Product Card */}
                                <button
                                    onClick={() => setShowCustomProduct(true)}
                                    className="group flex items-stretch bg-zinc-900 border border-dashed border-amber-500/50 rounded-xl overflow-hidden text-left relative active:scale-[0.98] transition-all hover:border-amber-400 shadow-lg shadow-black/20"
                                >
                                    {/* Icon column */}
                                    <div className="w-16 shrink-0 flex items-center justify-center bg-amber-500/20">
                                        <IconSparkles
                                            size={32}
                                            className="text-amber-400 group-hover:scale-110 transition-transform"
                                        />
                                    </div>

                                    {/* Content column */}
                                    <div className="flex-1 p-3 min-w-0 flex flex-col justify-center">
                                        <div className="flex items-start justify-between gap-2">
                                            <h3 className="font-bold text-white text-sm leading-tight">
                                                Personalizado
                                            </h3>
                                            <span className="text-amber-400 font-bold text-sm shrink-0">
                                                $?
                                            </span>
                                        </div>
                                        <p className="text-zinc-500 text-xs mt-1 line-clamp-1">
                                            Item especial
                                        </p>
                                    </div>
                                </button>
                            </MenuGrid>
                        </section>

                        {/* ORDER SIDEBAR */}
                        <aside className="w-[400px] bg-zinc-900 border-l border-zinc-800 flex flex-col shrink-0">
                            {/* Header with table selector */}
                            <div className="p-4 border-b border-zinc-800 bg-zinc-950">
                                <div className="flex justify-between items-center mb-4">
                                    {/* Title - Dynamic based on order type */}
                                    {isTakeout ? (
                                        // Takeout: Show dynamic title based on delivery type
                                        <h2 className="text-white font-bold text-lg">
                                            {deliveryType === 'pickup' ? 'Orden para Recoger' : 'Orden a Domicilio'}
                                        </h2>
                                    ) : (
                                        // Table: Show table selector dropdown
                                        <div className="relative">
                                            <button
                                                onClick={() => setShowTableDropdown(!showTableDropdown)}
                                                className="flex items-center gap-2 text-white font-bold text-lg hover:text-red-400 transition-colors"
                                            >
                                                {selectedTable?.name || title}
                                                {tables.length > 0 && (
                                                    <IconChevronDown
                                                        size={18}
                                                        className={clsx(
                                                            "text-zinc-400 transition-transform",
                                                            showTableDropdown && "rotate-180"
                                                        )}
                                                    />
                                                )}
                                            </button>

                                            {/* Dropdown menu */}
                                            {showTableDropdown && tables.length > 0 && (
                                                <div className="absolute top-full left-0 mt-2 w-48 bg-zinc-800 border border-zinc-700 rounded-lg shadow-xl z-50 max-h-60 overflow-y-auto">
                                                    {tables.map(table => (
                                                        <button
                                                            key={table.id}
                                                            onClick={() => {
                                                                setSelectedTableId(table.id);
                                                                setShowTableDropdown(false);
                                                            }}
                                                            className={clsx(
                                                                "w-full px-4 py-2 text-left text-sm hover:bg-zinc-700 transition-colors flex items-center justify-between",
                                                                selectedTableId === table.id
                                                                    ? "text-red-400 bg-zinc-700/50"
                                                                    : "text-zinc-300"
                                                            )}
                                                        >
                                                            {table.name}
                                                            {selectedTableId === table.id && <IconCheck size={14} />}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    <span className="text-xs font-mono font-normal text-zinc-500 bg-zinc-800 px-2 py-1 rounded">
                                        {itemCount} items
                                    </span>
                                </div>
                                {/* Seat Selector OR Pickup/Delivery Selector */}
                                {isTakeout ? (
                                    <div className="flex flex-col gap-3 pb-2">
                                        {/* Delivery Type Toggle */}
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setDeliveryType('pickup')}
                                                className={clsx(
                                                    "flex-1 flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg border transition-all text-sm",
                                                    deliveryType === 'pickup'
                                                        ? "bg-red-500/20 border-red-500 text-white ring-2 ring-red-500/30"
                                                        : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700"
                                                )}
                                            >
                                                <IconPaperBag size={16} className={deliveryType === 'pickup' ? "text-red-400" : ""} />
                                                <span className="font-medium">Recoger</span>
                                            </button>
                                            <button
                                                onClick={() => setDeliveryType('delivery')}
                                                className={clsx(
                                                    "flex-1 flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg border transition-all text-sm",
                                                    deliveryType === 'delivery'
                                                        ? "bg-red-500/20 border-red-500 text-white ring-2 ring-red-500/30"
                                                        : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:bg-zinc-700"
                                                )}
                                            >
                                                <IconMotorbike size={16} className={deliveryType === 'delivery' ? "text-red-400" : ""} />
                                                <span className="font-medium">Delivery</span>
                                            </button>
                                        </div>

                                        {/* Customer Name (always shown) */}
                                        <div className="flex items-center gap-2 bg-zinc-800 rounded-lg border border-zinc-700 px-3 py-2 focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500/30">
                                            <IconUser size={16} className="text-zinc-500" />
                                            <input
                                                type="text"
                                                value={customerName}
                                                onChange={e => setCustomerName(e.target.value)}
                                                placeholder="Nombre del cliente"
                                                className="flex-1 bg-transparent text-white text-sm placeholder-zinc-500 focus:outline-none"
                                            />
                                        </div>

                                        {/* Address (only for delivery) */}
                                        {deliveryType === 'delivery' && (
                                            <div className="flex items-start gap-2 bg-zinc-800 rounded-lg border border-zinc-700 px-3 py-2 focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500/30">
                                                <IconMapPin size={16} className="text-zinc-500 mt-0.5" />
                                                <textarea
                                                    value={deliveryAddress}
                                                    onChange={e => setDeliveryAddress(e.target.value)}
                                                    placeholder="Dirección de entrega"
                                                    rows={2}
                                                    className="flex-1 bg-transparent text-white text-sm placeholder-zinc-500 focus:outline-none resize-none"
                                                />
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="flex gap-2 overflow-x-auto pb-1 items-center">
                                        {Array.from({ length: totalSeats }).map((_, idx) => {
                                            const seatItems = getItemsForSeat(idx);
                                            const isActive = activeSeat === idx;
                                            const isExtraSeat = idx >= numSeats;
                                            return (
                                                <div key={idx} className="relative group">
                                                    <button
                                                        onClick={() => setActiveSeat(idx)}
                                                        className={clsx(
                                                            "flex flex-col items-center gap-1 min-w-[60px] p-2 rounded-lg border transition-all",
                                                            isActive
                                                                ? "bg-red-500/20 border-red-500 text-white ring-2 ring-red-500/30"
                                                                : seatItems.length > 0
                                                                    ? "bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700"
                                                                    : "bg-zinc-800/50 border-zinc-700 text-zinc-500 hover:bg-zinc-800"
                                                        )}
                                                    >
                                                        <IconArmchair size={20} className={isActive ? "text-red-400" : isExtraSeat ? "text-amber-400" : ""} />
                                                        <span className="text-xs font-medium">{isExtraSeat ? `Extra ${idx - numSeats + 1}` : `Silla ${idx + 1}`}</span>
                                                        {seatItems.length > 0 && (
                                                            <span className="text-[10px] text-zinc-400">{seatItems.length} items</span>
                                                        )}
                                                    </button>
                                                    {/* Delete button on extra seats - always visible */}
                                                    {isExtraSeat && (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setExtraSeats(prev => Math.max(0, prev - 1));
                                                                if (activeSeat >= totalSeats - 1) setActiveSeat(totalSeats - 2);
                                                            }}
                                                            className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500/20 border border-red-500/50 rounded-full flex items-center justify-center hover:bg-red-500/30 hover:border-red-500 hover:scale-110 transition-all"
                                                            title="Quitar silla extra"
                                                        >
                                                            <IconMinus size={10} className="text-red-400" />
                                                        </button>
                                                    )}
                                                </div>
                                            );
                                        })}
                                        {/* Add seat button */}
                                        <button
                                            onClick={() => setExtraSeats(prev => prev + 1)}
                                            className="w-10 h-full min-h-[60px] rounded-lg bg-zinc-800/50 border border-dashed border-zinc-600 hover:bg-zinc-700 hover:border-zinc-500 flex items-center justify-center text-zinc-400 hover:text-white transition-all"
                                            title="Añadir silla extra"
                                        >
                                            <IconPlus size={16} />
                                        </button>
                                    </div>
                                )}

                                {/* General Order Notes */}
                                <div className="flex items-start gap-2 bg-zinc-800/50 rounded-lg border border-zinc-700 px-3 py-2 mt-3 focus-within:border-amber-500 focus-within:ring-1 focus-within:ring-amber-500/30">
                                    <IconNote size={16} className="text-amber-400 mt-0.5 shrink-0" />
                                    <input
                                        type="text"
                                        value={orderNotes}
                                        onChange={e => setOrderNotes(e.target.value)}
                                        placeholder="Notas de la orden (alergias, ocasión especial...)"
                                        className="flex-1 bg-transparent text-white text-sm placeholder-zinc-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Order Items */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                {isTakeout ? (
                                    /* Takeout: Flat list without seats */
                                    cart.length > 0 ? (
                                        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
                                            <div className="px-3 py-2 bg-zinc-800/50 border-b border-zinc-800 flex justify-between items-center">
                                                <span className="font-bold text-sm text-white">Pedido</span>
                                                <span className="font-mono font-bold text-sm text-red-400">${subtotal.toFixed(0)}</span>
                                            </div>
                                            <div className="p-2 space-y-1">
                                                {cart.map(item => (
                                                    <div key={item.id} className="flex justify-between items-start p-2 hover:bg-white/5 rounded-lg group">
                                                        <div className="flex gap-3">
                                                            <div className="w-6 h-6 rounded bg-zinc-800 flex items-center justify-center text-xs font-bold text-white border border-zinc-700">
                                                                {item.quantity}
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-medium text-white">{item.name}</p>
                                                                {item.notes && (
                                                                    <p className="text-xs text-amber-400">{item.notes}</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="text-right flex items-center gap-2">
                                                            <p className="text-sm font-bold text-white">${(item.quantity * item.unitPrice).toFixed(0)}</p>
                                                            <button
                                                                onClick={(e) => { e.stopPropagation(); removeItem(item.id); }}
                                                                className="text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                                            >
                                                                <IconTrash size={14} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/30 px-4 py-8 flex flex-col items-center justify-center text-zinc-500">
                                            {deliveryType === 'pickup'
                                                ? <IconPaperBag size={32} className="mb-2 opacity-50" />
                                                : <IconMotorbike size={32} className="mb-2 opacity-50" />
                                            }
                                            <span className="text-sm">Agrega productos al pedido</span>
                                        </div>
                                    )
                                ) : (
                                    /* Table: Grouped by seats */
                                    Array.from({ length: numSeats }).map((_, seatIdx) => {
                                        const seatItems = getItemsForSeat(seatIdx);
                                        const seatTotal = seatItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
                                        const isActive = activeSeat === seatIdx;

                                        if (seatItems.length === 0 && !isActive) return null;

                                        return (
                                            <div
                                                key={seatIdx}
                                                onClick={() => setActiveSeat(seatIdx)}
                                                className={clsx(
                                                    "rounded-xl border overflow-hidden cursor-pointer transition-all",
                                                    isActive
                                                        ? "border-red-500/50 bg-red-500/5"
                                                        : seatItems.length > 0
                                                            ? "border-zinc-800 bg-zinc-900/50 opacity-80 hover:opacity-100"
                                                            : "border-zinc-800 border-dashed bg-zinc-900/30"
                                                )}
                                            >
                                                {/* Seat header */}
                                                <div className={clsx(
                                                    "px-3 py-2 flex justify-between items-center border-b",
                                                    isActive ? "bg-red-500/10 border-red-500/20" : "bg-zinc-800/50 border-zinc-800"
                                                )}>
                                                    <div className="flex items-center gap-2">
                                                        <IconArmchair size={14} className={isActive ? "text-red-400" : "text-zinc-500"} />
                                                        <h3 className={clsx("font-bold text-sm", isActive ? "text-white" : "text-zinc-300")}>
                                                            Silla {seatIdx + 1}
                                                        </h3>
                                                        {isActive && (
                                                            <span className="text-[10px] bg-red-500 text-white px-1.5 rounded font-bold uppercase">Activa</span>
                                                        )}
                                                    </div>
                                                    {seatItems.length > 0 && (
                                                        <span className={clsx("font-mono font-bold text-sm", isActive ? "text-red-400" : "text-zinc-400")}>
                                                            ${seatTotal.toFixed(0)}
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Seat items */}
                                                {seatItems.length > 0 ? (
                                                    <div className="p-2 space-y-1">
                                                        {seatItems.map(item => (
                                                            <div key={item.id} className="flex justify-between items-start p-2 hover:bg-white/5 rounded-lg group">
                                                                <div className="flex gap-3">
                                                                    <div className="w-6 h-6 rounded bg-zinc-800 flex items-center justify-center text-xs font-bold text-white border border-zinc-700">
                                                                        {item.quantity}
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-sm font-medium text-white">{item.name}</p>
                                                                        {item.notes && (
                                                                            <p className="text-xs text-amber-400">{item.notes}</p>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                                <div className="text-right flex items-center gap-2">
                                                                    <p className="text-sm font-bold text-white">${(item.quantity * item.unitPrice).toFixed(0)}</p>
                                                                    <button
                                                                        onClick={(e) => { e.stopPropagation(); removeItem(item.id); }}
                                                                        className="text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                                                    >
                                                                        <IconTrash size={14} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="px-3 py-3 flex items-center gap-2 text-zinc-500">
                                                        <span className="text-xs font-normal opacity-50 italic">- Vacío -</span>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            {/* Footer with totals */}
                            <div className="p-4 border-t border-zinc-800 bg-zinc-950 space-y-4">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-zinc-400 text-sm">
                                        <span>Subtotal</span>
                                        <span>${subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-zinc-400 text-sm">
                                        <span>IVA (16%)</span>
                                        <span>${tax.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-white font-bold text-lg pt-2 border-t border-zinc-800">
                                        <span>Total</span>
                                        <span>${total.toFixed(2)}</span>
                                    </div>
                                </div>

                                {/* Action buttons */}
                                <div className="grid grid-cols-4 gap-2">
                                    {/* Cancel button */}
                                    <button
                                        onClick={() => {
                                            if (confirmCancel) {
                                                onClose();
                                            } else {
                                                setConfirmCancel(true);
                                                setTimeout(() => setConfirmCancel(false), 3000);
                                            }
                                        }}
                                        className={clsx(
                                            "col-span-1 h-12 rounded-lg font-bold border flex items-center justify-center transition-all duration-300 active:scale-95",
                                            confirmCancel
                                                ? "bg-red-500/20 text-red-400 border-red-500 ring-2 ring-red-500/30 scale-105"
                                                : "bg-zinc-800 text-zinc-400 border-zinc-700 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30"
                                        )}
                                    >
                                        {confirmCancel ? <IconCheck size={20} /> : <IconX size={20} />}
                                    </button>

                                    {/* Send button */}
                                    <button
                                        onClick={() => {
                                            if (cart.length === 0) return;
                                            if (confirmSend) {
                                                handleConfirm();
                                            } else {
                                                setConfirmSend(true);
                                                setTimeout(() => setConfirmSend(false), 3000);
                                            }
                                        }}
                                        disabled={cart.length === 0}
                                        className={clsx(
                                            "col-span-3 h-12 rounded-lg font-bold flex items-center justify-center gap-2 border transition-all duration-300 active:scale-95",
                                            cart.length === 0
                                                ? "bg-zinc-800 text-zinc-500 border-zinc-700 cursor-not-allowed"
                                                : confirmSend
                                                    ? "bg-emerald-500/30 text-emerald-400 border-emerald-500 ring-2 ring-emerald-500/30 scale-105"
                                                    : "bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/30 hover:border-emerald-500/50"
                                        )}
                                    >
                                        {confirmSend ? (
                                            <>
                                                <IconCheck size={20} />
                                                Confirmar
                                            </>
                                        ) : (
                                            <>
                                                <IconToolsKitchen2 size={20} />
                                                Enviar a Cocina
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </aside>
                    </div>
                </motion.div>

                {/* PRODUCT CONFIRMATION MODAL */}
                <AnimatePresence>
                    {pendingItem && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/70 flex items-center justify-center z-50"
                            onClick={handleCancelVariants}
                        >
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                onClick={e => e.stopPropagation()}
                                className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
                            >
                                {/* Header */}
                                <div className="p-4 border-b border-zinc-800 bg-zinc-950">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-lg font-bold text-white">{pendingItem.name}</h3>
                                            <p className="text-sm text-zinc-500">{pendingItem.description}</p>
                                        </div>
                                        <button
                                            onClick={handleCancelVariants}
                                            className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center"
                                        >
                                            <IconX size={16} className="text-zinc-400" />
                                        </button>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-4 space-y-5 max-h-[60vh] overflow-y-auto">
                                    {/* Quantity Selector */}
                                    <div className="flex flex-col items-center">
                                        <label className="text-sm font-medium text-zinc-400 mb-2">Cantidad</label>
                                        <div className="flex items-center gap-4">
                                            <button
                                                onClick={() => setPendingQuantity(Math.max(1, pendingQuantity - 1))}
                                                className="w-12 h-12 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 flex items-center justify-center text-white text-xl font-bold"
                                            >
                                                −
                                            </button>
                                            <span className="w-16 text-center text-white font-bold text-2xl">{pendingQuantity}</span>
                                            <button
                                                onClick={() => setPendingQuantity(pendingQuantity + 1)}
                                                className="w-12 h-12 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 flex items-center justify-center text-white text-xl font-bold"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    {/* Variant Groups */}
                                    {pendingItem.variantGroups.length > 0 && pendingItem.variantGroups.map(group => {
                                        const selected = selectedVariants[group.id] || [];
                                        const isSingleSelect = group.maxSelect === 1;

                                        return (
                                            <div key={group.id}>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <h4 className="font-bold text-white text-sm">{group.name}</h4>
                                                    {group.required && (
                                                        <span className="text-[10px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded font-bold">
                                                            REQUERIDO
                                                        </span>
                                                    )}
                                                    {!isSingleSelect && (
                                                        <span className="text-[10px] text-zinc-500">
                                                            (máx. {group.maxSelect})
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    {group.options.map(option => {
                                                        const isSelected = selected.some(s => s.id === option.id);

                                                        const handleOptionClick = () => {
                                                            if (isSingleSelect) {
                                                                // Single select - replace
                                                                setSelectedVariants(prev => ({
                                                                    ...prev,
                                                                    [group.id]: [option]
                                                                }));
                                                            } else {
                                                                // Multi select - toggle
                                                                setSelectedVariants(prev => {
                                                                    const current = prev[group.id] || [];
                                                                    if (isSelected) {
                                                                        return {
                                                                            ...prev,
                                                                            [group.id]: current.filter(o => o.id !== option.id)
                                                                        };
                                                                    } else if (current.length < group.maxSelect) {
                                                                        return {
                                                                            ...prev,
                                                                            [group.id]: [...current, option]
                                                                        };
                                                                    }
                                                                    return prev;
                                                                });
                                                            }
                                                        };

                                                        return (
                                                            <button
                                                                key={option.id}
                                                                onClick={handleOptionClick}
                                                                className={clsx(
                                                                    "w-full p-3 rounded-lg border text-left transition-all flex items-center gap-3",
                                                                    isSelected
                                                                        ? "bg-red-500/20 border-red-500"
                                                                        : "bg-zinc-800 border-zinc-700 hover:border-zinc-600"
                                                                )}
                                                            >
                                                                {/* Radio or Checkbox indicator */}
                                                                <div className={clsx(
                                                                    "w-5 h-5 flex items-center justify-center shrink-0",
                                                                    isSingleSelect ? "rounded-full border-2" : "rounded border-2",
                                                                    isSelected
                                                                        ? "border-red-500 bg-red-500"
                                                                        : "border-zinc-500"
                                                                )}>
                                                                    {isSelected && (
                                                                        isSingleSelect
                                                                            ? <div className="w-2 h-2 rounded-full bg-white" />
                                                                            : <IconCheck size={12} className="text-white" />
                                                                    )}
                                                                </div>

                                                                <div className="flex-1 flex items-center justify-between">
                                                                    <span className={clsx(
                                                                        "font-medium text-sm",
                                                                        isSelected ? "text-white" : "text-zinc-300"
                                                                    )}>
                                                                        {option.name}
                                                                    </span>
                                                                    {option.priceModifier !== 0 && (
                                                                        <span className={clsx(
                                                                            "text-xs font-medium",
                                                                            option.priceModifier > 0 ? "text-amber-400" : "text-green-400"
                                                                        )}>
                                                                            {option.priceModifier > 0 ? '+' : ''}${option.priceModifier}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {/* Notes */}
                                    {pendingItem.allowNotes && (
                                        <div>
                                            <label className="text-sm font-medium text-zinc-400 mb-2 block">Notas (opcional)</label>
                                            <textarea
                                                value={pendingNotes}
                                                onChange={e => setPendingNotes(e.target.value)}
                                                placeholder="Ej: Sin cebolla, bien cocido..."
                                                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-red-500 resize-none"
                                                rows={2}
                                            />
                                        </div>
                                    )}
                                </div>

                                {/* Footer */}
                                <div className="p-4 border-t border-zinc-800 bg-zinc-950 flex gap-2">
                                    <button
                                        onClick={handleCancelVariants}
                                        className="flex-1 h-11 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-medium border border-zinc-700"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        onClick={handleConfirmVariants}
                                        className="flex-1 h-11 rounded-lg bg-red-500 hover:bg-red-600 text-white font-bold flex items-center justify-center gap-2"
                                    >
                                        <IconPlus size={18} />
                                        Agregar - ${(
                                            (pendingItem.basePrice +
                                                Object.values(selectedVariants)
                                                    .flat()
                                                    .reduce((sum, opt) => sum + opt.priceModifier, 0)
                                            ) * pendingQuantity
                                        ).toFixed(0)}
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}

                    {/* Custom Product Modal */}
                    {showCustomProduct && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/80 flex items-center justify-center z-50 p-8"
                            onClick={() => setShowCustomProduct(false)}
                        >
                            <motion.div
                                initial={{ scale: 0.9, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.9, opacity: 0 }}
                                className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
                                onClick={e => e.stopPropagation()}
                            >
                                {/* Header */}
                                <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-gradient-to-r from-amber-500/10 to-orange-500/10">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                                            <IconSparkles size={20} className="text-amber-400" />
                                        </div>
                                        <h3 className="font-bold text-lg text-white">Producto Personalizado</h3>
                                    </div>
                                    <button
                                        onClick={() => setShowCustomProduct(false)}
                                        className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg"
                                    >
                                        <IconX size={20} />
                                    </button>
                                </div>

                                {/* Form */}
                                <div className="p-4 space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-zinc-400 mb-1.5 block">Nombre del producto *</label>
                                        <input
                                            type="text"
                                            value={customProductName}
                                            onChange={e => setCustomProductName(e.target.value)}
                                            placeholder="Ej: Pastel especial del chef"
                                            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30"
                                            autoFocus
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium text-zinc-400 mb-1.5 block">Precio *</label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 font-medium">$</span>
                                            <input
                                                type="number"
                                                value={customProductPrice || ''}
                                                onChange={e => setCustomProductPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                                                placeholder="0"
                                                min={0}
                                                step={5}
                                                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg pl-7 pr-3 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium text-zinc-400 mb-1.5 block">Descripción (opcional)</label>
                                        <textarea
                                            value={customProductDesc}
                                            onChange={e => setCustomProductDesc(e.target.value)}
                                            placeholder="Detalles o notas adicionales..."
                                            rows={2}
                                            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30 resize-none"
                                        />
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="p-4 border-t border-zinc-800 bg-zinc-950 flex gap-2">
                                    <button
                                        onClick={() => setShowCustomProduct(false)}
                                        className="flex-1 h-11 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-medium border border-zinc-700"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        onClick={addCustomProduct}
                                        disabled={!customProductName.trim() || customProductPrice <= 0}
                                        className={clsx(
                                            "flex-1 h-11 rounded-lg font-bold flex items-center justify-center gap-2 transition-all",
                                            customProductName.trim() && customProductPrice > 0
                                                ? "bg-amber-500 hover:bg-amber-600 text-black"
                                                : "bg-zinc-700 text-zinc-500 cursor-not-allowed"
                                        )}
                                    >
                                        <IconPlus size={18} />
                                        Agregar {customProductPrice > 0 ? `- $${customProductPrice}` : ''}
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div >
        </AnimatePresence >
    );
}
