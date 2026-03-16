"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconPencil,
  IconEye,
  IconPackage
} from "@tabler/icons-react";
import clsx from "clsx";
import {
  EditorMode,
  ElementType,
  MapElement,
  Floor,
  DEFAULT_SIZES,
  DEFAULT_SEATS,
  ELEMENT_LABELS,
  GRID_SIZE,
  isTableType,
  hasCollision,
  TakeoutOrder,
  TableTicket,
  OrderItem
} from "./types";
import CanvasBackground from "./components/CanvasBackground";
import EditorToolbar from "./components/EditorToolbar";
import MapElementComponent from "./components/MapElement";
import ZoomControls from "./components/ZoomControls";
import FloorSelector from "./components/FloorSelector";
import TableConfigPanel from "./components/TableConfigPanel";
import BottomSheet from "./components/BottomSheet";
import TicketView from "./components/TicketView";
import TableJoinConnector from "./components/TableJoinConnector";
import Sidebar, { UserRole } from "./components/Sidebar";
import SettingsPage from "./components/SettingsPage";
import TakeoutStories from "./components/TakeoutStories";
import MenuModal from "./components/MenuModal";
import PaymentModal, { PaymentInfo } from "./components/PaymentModal";
import MenuEditorPage from "./components/MenuEditorPage";
import InventoryPage from "./components/InventoryPage";
import TicketsPage from "./components/TicketsPage";
import {
  EditorMenuCategory, EditorMenuItem,
  INITIAL_MENU_CATEGORIES, INITIAL_MENU_ITEMS
} from "./menuEditorTypes";

// --- INITIAL FLOORS ---
const INITIAL_FLOORS: Floor[] = [
  { id: "floor-0", name: "Planta Baja", order: 0 },
  { id: "floor-1", name: "Terraza", order: 1 },
];

// --- DATOS MOCK ---
const INITIAL_ELEMENTS: MapElement[] = [
  // ===== WAITING TABLES - 4 URGENCY LEVELS =====
  // Level 1: 10-20 min - subtle effect
  {
    id: "1",
    type: "table-round",
    label: "M-01",
    x: 80,
    y: 80,
    width: 100,
    height: 100,
    floorId: "floor-0",
    status: "waiting",
    seats: 4,
    time: "15:30",
    waiter: "Carlos",
    amount: 320
  },
  // Level 2: 20-30 min - moderate effect
  {
    id: "2",
    type: "table-rect",
    label: "M-02",
    x: 220,
    y: 80,
    width: 140,
    height: 100,
    floorId: "floor-0",
    status: "waiting",
    seats: 6,
    time: "25:15",
    waiter: "Ana",
    amount: 680
  },
  // Level 3: 30-45 min - high urgency
  {
    id: "3",
    type: "table-round",
    label: "M-03",
    x: 400,
    y: 80,
    width: 100,
    height: 100,
    floorId: "floor-0",
    status: "waiting",
    seats: 4,
    time: "38:00",
    waiter: "Luis",
    amount: 450
  },
  // Level 4: 45+ min - CRITICAL
  {
    id: "4",
    type: "table-rect",
    label: "M-04",
    x: 540,
    y: 80,
    width: 120,
    height: 100,
    floorId: "floor-0",
    status: "waiting",
    seats: 4,
    time: "52:30",
    waiter: "Carlos",
    amount: 890
  },
  // ===== OTHER TABLES =====
  // MESA COMIENDO - Verde
  {
    id: "5",
    type: "table-round",
    label: "M-05",
    x: 80,
    y: 240,
    width: 100,
    height: 100,
    floorId: "floor-0",
    status: "eating",
    seats: 4,
    time: "28:00",
    waiter: "Ana",
    amount: 920
  },
  // MESA COMIENDO - Verde
  {
    id: "6",
    type: "table-rect",
    label: "M-06",
    x: 220,
    y: 240,
    width: 140,
    height: 100,
    floorId: "floor-0",
    status: "eating",
    seats: 6,
    time: "45:00",
    waiter: "Luis",
    amount: 1450
  },
  // MESA LIBRE
  {
    id: "7",
    type: "table-round",
    label: "M-07",
    x: 400,
    y: 240,
    width: 100,
    height: 100,
    floorId: "floor-0",
    status: "free",
    seats: 4
  },
  // MESA EN LIMPIEZA - con mesero asignado
  {
    id: "8",
    type: "table-rect",
    label: "M-08",
    x: 540,
    y: 240,
    width: 120,
    height: 100,
    floorId: "floor-0",
    status: "cleaning",
    seats: 4,
    time: "3:00",
    waiter: "Luis"
  },
  // Terraza
  {
    id: "9",
    type: "table-rect",
    label: "T-01",
    x: 200,
    y: 200,
    width: 120,
    height: 80,
    floorId: "floor-1",
    status: "free",
    seats: 4
  },
];

// --- MOCK TAKEOUT ORDERS (function to generate fresh timestamps) ---
const createInitialTakeoutOrders = (): TakeoutOrder[] => [
  // 🟢 VERDE - 5 minutos (recién creado)
  {
    id: "to-1",
    type: "takeout",
    orderNumber: "#T-001",
    customerName: "Juan Pérez",
    customerInitials: "JP",
    customerPhone: "555-1234",
    createdAt: new Date(Date.now() - 5 * 60 * 1000),
    updatedAt: new Date(),
    estimatedPickup: new Date(Date.now() + 25 * 60 * 1000),
    urgency: "new",
    deliveryType: "pickup",
    items: [
      { id: "i1", name: "Hamburguesa Clásica", quantity: 2, unitPrice: 180 },
      { id: "i2", name: "Papas Fritas", quantity: 2, unitPrice: 65 },
    ],
    subtotal: 490,
    tax: 78.4,
    total: 568.4,
    status: "ordering",
    waiter: "Carlos",
  },
  // 🟡 ÁMBAR - 15 minutos
  {
    id: "to-2",
    type: "takeout",
    orderNumber: "#T-002",
    customerName: "María García",
    customerInitials: "MG",
    customerPhone: "555-5678",
    createdAt: new Date(Date.now() - 15 * 60 * 1000),
    updatedAt: new Date(),
    estimatedPickup: new Date(Date.now() + 15 * 60 * 1000),
    urgency: "waiting",
    deliveryType: "delivery",
    items: [
      { id: "i4", name: "Pizza Pepperoni", quantity: 1, unitPrice: 220 },
      { id: "i5", name: "Alitas BBQ", quantity: 1, unitPrice: 165 },
    ],
    subtotal: 385,
    tax: 61.6,
    total: 446.6,
    status: "waiting_food",
    waiter: "Ana",
  },
  // 🟡 ÁMBAR - 25 minutos
  {
    id: "to-3",
    type: "takeout",
    orderNumber: "#T-003",
    customerName: "Roberto López",
    customerInitials: "RL",
    customerPhone: "555-9012",
    createdAt: new Date(Date.now() - 25 * 60 * 1000),
    updatedAt: new Date(),
    estimatedPickup: new Date(Date.now() + 5 * 60 * 1000),
    urgency: "waiting",
    deliveryType: "pickup",
    items: [
      { id: "i6", name: "Ensalada César", quantity: 1, unitPrice: 145 },
      { id: "i7", name: "Sopa del Día", quantity: 1, unitPrice: 85 },
    ],
    subtotal: 230,
    tax: 36.8,
    total: 266.8,
    status: "waiting_food",
    waiter: "Pedro",
  },
  // 🟠 NARANJA - 35 minutos
  {
    id: "to-4",
    type: "takeout",
    orderNumber: "#T-004",
    customerName: "Ana Torres",
    customerInitials: "AT",
    customerPhone: "555-3456",
    createdAt: new Date(Date.now() - 35 * 60 * 1000),
    updatedAt: new Date(),
    estimatedPickup: new Date(Date.now() - 5 * 60 * 1000),
    urgency: "urgent",
    deliveryType: "pickup",
    items: [
      { id: "i9", name: "Tacos al Pastor", quantity: 4, unitPrice: 35 },
      { id: "i10", name: "Guacamole", quantity: 1, unitPrice: 125 },
    ],
    subtotal: 265,
    tax: 42.4,
    total: 307.4,
    status: "bill",
    waiter: "Carlos",
  },
  // 🔴 ROJO - 50 minutos (crítico)
  {
    id: "to-5",
    type: "takeout",
    orderNumber: "#T-005",
    customerName: "Fernando Rodríguez",
    customerInitials: "FR",
    customerPhone: "555-7890",
    createdAt: new Date(Date.now() - 50 * 60 * 1000),
    updatedAt: new Date(),
    estimatedPickup: new Date(Date.now() - 10 * 60 * 1000),
    urgency: "urgent",
    deliveryType: "delivery",
    deliveryAddress: "Av. Revolución 1234, Col. Centro",
    items: [
      { id: "i11", name: "Hamburguesa Doble", quantity: 3, unitPrice: 220 },
      { id: "i12", name: "Papas Fritas Grandes", quantity: 3, unitPrice: 85 },
    ],
    subtotal: 915,
    tax: 146.4,
    total: 1061.4,
    status: "bill",
    waiter: "Ana",
  },
];

// --- MOCK TABLE TICKETS (function to generate fresh timestamps) ---
const createInitialTableTickets = (): Map<string, TableTicket> => new Map([
  // 🟡 Mesa 1 - ÁMBAR CLARO (10 min) - Sin ondas - ORDENANDO
  ["1", {
    id: "tt-1",
    type: "table",
    orderNumber: "#M-001",
    tableId: "1",
    tableLabel: "M-01",
    tableType: "round",
    seatCount: 4,
    createdAt: new Date(Date.now() - 10 * 60 * 1000),
    updatedAt: new Date(),
    items: [
      { id: "ti1", name: "Pizza Margarita", quantity: 1, unitPrice: 180, seatNumber: 1 },
    ],
    subtotal: 180,
    tax: 28.8,
    total: 208.8,
    status: "ordering",
    waiter: "Carlos",
    notes: "Cliente nuevo",
  }],
  // 🟡 Mesa 2 - ÁMBAR (25 min) - 1 onda - ESPERANDO COMIDA
  ["2", {
    id: "tt-2",
    type: "table",
    orderNumber: "#M-002",
    tableId: "2",
    tableLabel: "M-02",
    tableType: "rectangular",
    seatCount: 4,
    createdAt: new Date(Date.now() - 25 * 60 * 1000),
    updatedAt: new Date(),
    items: [
      { id: "ti3", name: "Ensalada César", quantity: 2, unitPrice: 95, seatNumber: 1 },
      { id: "ti4", name: "Pasta Carbonara", quantity: 1, unitPrice: 185, seatNumber: 2 },
    ],
    subtotal: 375,
    tax: 60,
    total: 435,
    status: "waiting_food",
    waiter: "Ana",
    notes: "Urgencia media",
  }],
  // 🟠 Mesa 3 - NARANJA (35 min) - 2 ondas - ESPERANDO COMIDA
  ["3", {
    id: "tt-3",
    type: "table",
    orderNumber: "#M-003",
    tableId: "3",
    tableLabel: "M-03",
    tableType: "rectangular",
    seatCount: 6,
    createdAt: new Date(Date.now() - 35 * 60 * 1000),
    updatedAt: new Date(),
    items: [
      { id: "ti5", name: "Filete de Res", quantity: 2, unitPrice: 320, seatNumber: 1 },
      { id: "ti6", name: "Vino Tinto", quantity: 1, unitPrice: 185, seatNumber: 0 },
    ],
    subtotal: 825,
    tax: 132,
    total: 957,
    status: "waiting_food",
    waiter: "Pedro",
    notes: "Urgencia alta",
  }],
  // 🔴 Mesa 4 - ROJO (50 min) - 3 ondas - PIDIENDO CUENTA
  ["4", {
    id: "tt-4",
    type: "table",
    orderNumber: "#M-004",
    tableId: "4",
    tableLabel: "M-04",
    tableType: "rectangular",
    seatCount: 8,
    createdAt: new Date(Date.now() - 50 * 60 * 1000),
    updatedAt: new Date(),
    items: [
      { id: "ti13", name: "Champagne", quantity: 2, unitPrice: 4500, seatNumber: 0 },
      { id: "ti14", name: "Langosta", quantity: 4, unitPrice: 850, seatNumber: 0 },
    ],
    subtotal: 12400,
    tax: 1984,
    total: 14384,
    status: "bill",
    waiter: "Ana",
    notes: "CRÍTICO - Cliente esperando mucho",
  }],
  // 🟢 Mesa 5 - VERDE - COMIENDO
  ["5", {
    id: "tt-5",
    type: "table",
    orderNumber: "#M-005",
    tableId: "5",
    tableLabel: "M-05",
    tableType: "round",
    seatCount: 2,
    createdAt: new Date(Date.now() - 20 * 60 * 1000),
    updatedAt: new Date(),
    items: [
      { id: "ti19", name: "Tacos", quantity: 4, unitPrice: 35, seatNumber: 1 },
    ],
    subtotal: 140,
    tax: 22.4,
    total: 162.4,
    status: "eating",
    waiter: "Pedro",
    notes: "",
  }],
  // 🟢 Mesa 6 - VERDE - COMIENDO
  ["6", {
    id: "tt-6",
    type: "table",
    orderNumber: "#M-006",
    tableId: "6",
    tableLabel: "M-06",
    tableType: "bar",
    seatCount: 3,
    createdAt: new Date(Date.now() - 30 * 60 * 1000),
    updatedAt: new Date(),
    items: [
      { id: "ti20", name: "Hamburguesa", quantity: 2, unitPrice: 180, seatNumber: 1 },
    ],
    subtotal: 360,
    tax: 57.6,
    total: 417.6,
    status: "eating",
    waiter: "Carlos",
    notes: "Grupo de amigos",
  }],
  // 🔵 Mesa 8 - EN LIMPIEZA - Ticket pendiente hasta que se limpie
  ["8", {
    id: "tt-8",
    type: "table",
    orderNumber: "#M-008",
    tableId: "8",
    tableLabel: "M-08",
    tableType: "rectangular",
    seatCount: 4,
    createdAt: new Date(Date.now() - 45 * 60 * 1000),
    updatedAt: new Date(),
    items: [
      { id: "ti30", name: "Ensalada Mixta", quantity: 2, unitPrice: 85, seatNumber: 1 },
      { id: "ti31", name: "Agua Mineral", quantity: 3, unitPrice: 35, seatNumber: 0 },
    ],
    subtotal: 275,
    tax: 44,
    total: 319,
    status: "cleaning",
    waiter: "Luis",
    notes: "Mesa pagada, en limpieza",
  }],
]);

// --- MOCK PAST TICKETS (Completed today) ---
const createMockPastTickets = (): (TableTicket | TakeoutOrder)[] => {
  const now = new Date();
  const minutesAgo = (m: number) => new Date(now.getTime() - m * 60 * 1000);

  return [
    {
      id: "pt-1",
      type: "table",
      orderNumber: "#M-012",
      tableId: "12",
      tableLabel: "M-12",
      tableType: "rectangular",
      seatCount: 4,
      createdAt: minutesAgo(120),
      updatedAt: minutesAgo(45),
      items: [
        { id: "pi1", name: "Club Sandwich", quantity: 2, unitPrice: 145, seatNumber: 1 },
        { id: "pi2", name: "Limonada", quantity: 2, unitPrice: 45, seatNumber: 1 }
      ],
      subtotal: 380,
      tax: 60.8,
      total: 440.8,
      status: "paid",
      waiter: "Luis",
      paymentMethod: "card"
    } as TableTicket,
    {
      id: "pt-2",
      type: "takeout",
      orderNumber: "#T-098",
      customerName: "Sofia Vergara",
      customerInitials: "SV",
      customerPhone: "555-0000",
      createdAt: minutesAgo(180),
      updatedAt: minutesAgo(150),
      estimatedPickup: minutesAgo(150),
      urgency: "ready",
      deliveryType: "pickup",
      items: [
        { id: "pi3", name: "Cafe Americano", quantity: 1, unitPrice: 45 }
      ],
      subtotal: 45,
      tax: 7.2,
      total: 52.2,
      status: "delivered", // or completed
      waiter: "Ana"
    } as TakeoutOrder,
    {
      id: "pt-3",
      type: "table",
      orderNumber: "#M-005",
      tableId: "5",
      tableLabel: "M-05",
      tableType: "round",
      seatCount: 2,
      createdAt: minutesAgo(240),
      updatedAt: minutesAgo(180),
      items: [
        { id: "pi4", name: "Huevos Rancheros", quantity: 2, unitPrice: 110, seatNumber: 0 }
      ],
      subtotal: 220,
      tax: 35.2,
      total: 255.2,
      status: "paid",
      waiter: "Pedro",
      paymentMethod: "transfer"
    } as TableTicket
  ];
};

// Zoom constants
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2;
const ZOOM_STEP = 0.15;

export default function RestaurantMap() {
  // Floor state
  const [floors, setFloors] = useState<Floor[]>(INITIAL_FLOORS);
  const [currentFloorId, setCurrentFloorId] = useState<string>("floor-0");

  // User role state
  const [currentRole, setCurrentRole] = useState<UserRole>('admin');

  const [elements, setElements] = useState<MapElement[]>(INITIAL_ELEMENTS);
  const [activeTool, setActiveTool] = useState("map");
  const [editorMode, setEditorMode] = useState<EditorMode>("operative");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tableCounter, setTableCounter] = useState(6);
  const [configElementId, setConfigElementId] = useState<string | null>(null);

  // Canvas navigation state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Takeout orders state (using function for fresh timestamps)
  const [takeoutOrders, setTakeoutOrders] = useState<TakeoutOrder[]>(() => createInitialTakeoutOrders());

  // Bottom sheet state
  const [bottomSheetTableId, setBottomSheetTableId] = useState<string | null>(null);
  const [bottomSheetState, setBottomSheetState] = useState<'closed' | 'peek' | 'full'>('closed');
  const [selectedTakeoutOrder, setSelectedTakeoutOrder] = useState<TakeoutOrder | null>(null);
  const [showTakeoutModal, setShowTakeoutModal] = useState(false);

  // Menu modal state
  const [menuModalOpen, setMenuModalOpen] = useState(false);
  const [menuModalTarget, setMenuModalTarget] = useState<{ type: 'table' | 'takeout'; tableId?: string } | null>(null);

  // Table tickets (using function for fresh timestamps)
  const [tableTickets, setTableTickets] = useState(() => createInitialTableTickets());

  // Past/completed tickets (for history)
  const [pastTickets, setPastTickets] = useState<(TableTicket | TakeoutOrder)[]>(() => createMockPastTickets());

  // Urgency settings (time intervals in minutes)
  const [urgencySettings, setUrgencySettings] = useState({
    level2Min: 20,
    level3Min: 30,
    level4Min: 45,
  });

  // Billing settings
  const [includeIVA, setIncludeIVA] = useState(true);
  const [cardCommission, setCardCommission] = useState(4);  // Card commission percentage
  const [transferInstructions, setTransferInstructions] = useState(
    'CLABE: 012180001234567890\nBanco: BBVA\nBeneficiario: Restaurante El Buen Sabor SA de CV\nReferencia: Número de mesa o nombre'
  );  // Transfer payment instructions

  // Payment modal state
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentTarget, setPaymentTarget] = useState<TableTicket | TakeoutOrder | null>(null);

  // Menu editor state - shared between editor and modal
  const [menuCategories, setMenuCategories] = useState<EditorMenuCategory[]>(INITIAL_MENU_CATEGORIES);
  const [menuItems, setMenuItems] = useState<EditorMenuItem[]>(INITIAL_MENU_ITEMS);

  const canvasRef = useRef<HTMLDivElement>(null);

  // Current floor elements
  const currentFloorElements = elements.filter(el => el.floorId === currentFloorId);

  // Toggle between modes
  const toggleMode = useCallback(() => {
    setEditorMode(prev => prev === "operative" ? "edit" : "operative");
    setSelectedId(null);
  }, []);

  // Floor management
  const handleAddFloor = useCallback(() => {
    const newFloor: Floor = {
      id: `floor-${Date.now()}`,
      name: `Piso ${floors.length + 1}`,
      order: floors.length,
    };
    setFloors(prev => [...prev, newFloor]);
    setCurrentFloorId(newFloor.id);
  }, [floors.length]);

  const handleDeleteFloor = useCallback((floorId: string) => {
    if (floors.length <= 1) return;
    setFloors(prev => prev.filter(f => f.id !== floorId));
    setElements(prev => prev.filter(el => el.floorId !== floorId));
    if (currentFloorId === floorId) {
      const remainingFloors = floors.filter(f => f.id !== floorId);
      setCurrentFloorId(remainingFloors[0]?.id || "");
    }
  }, [floors, currentFloorId]);

  const handleRenameFloor = useCallback((floorId: string, newName: string) => {
    setFloors(prev => prev.map(f =>
      f.id === floorId ? { ...f, name: newName } : f
    ));
  }, []);

  // Zoom handlers
  const handleZoomIn = useCallback(() => {
    setZoom(prev => Math.min(MAX_ZOOM, prev + ZOOM_STEP));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom(prev => Math.max(MIN_ZOOM, prev - ZOOM_STEP));
  }, []);

  const handleFitToContent = useCallback(() => {
    if (currentFloorElements.length === 0) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      return;
    }

    const minX = Math.min(...currentFloorElements.map(el => el.x));
    const minY = Math.min(...currentFloorElements.map(el => el.y));
    const maxX = Math.max(...currentFloorElements.map(el => el.x + el.width));
    const maxY = Math.max(...currentFloorElements.map(el => el.y + el.height));

    const contentWidth = maxX - minX + 100;
    const contentHeight = maxY - minY + 100;

    const canvasWidth = canvasRef.current?.clientWidth || 800;
    const canvasHeight = canvasRef.current?.clientHeight || 600;

    const scaleX = canvasWidth / contentWidth;
    const scaleY = canvasHeight / contentHeight;
    const newZoom = Math.min(scaleX, scaleY, 1.5);

    setZoom(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newZoom)));
    setPan({
      x: (canvasWidth - contentWidth * newZoom) / 2 - minX * newZoom + 50,
      y: (canvasHeight - contentHeight * newZoom) / 2 - minY * newZoom + 50,
    });
  }, [currentFloorElements]);

  // Mouse wheel zoom
  const handleWheel = useCallback((e: WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP;
      setZoom(prev => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev + delta)));
    }
  }, []);

  // Timer update effect - runs every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setElements(prev => prev.map(el => {
        if (!isTableType(el.type) || !el.time || el.status === 'free') return el;

        // Update time for active statuses
        if (['waiting', 'ordering', 'waiting_food', 'eating', 'cleaning', 'bill'].includes(el.status || '')) {
          const [minStr, secStr] = el.time.split(':');
          let mins = parseInt(minStr) || 0;
          let secs = parseInt(secStr) || 0;

          // Increment (simulating minute passing, or we could do seconds if we change interval)
          // For now let's assume format is MM:SS and we increment by 1 minute for stability
          mins++;

          return { ...el, time: `${mins}:${secs.toString().padStart(2, '0')}` };
        }
        return el;
      }));
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.addEventListener("wheel", handleWheel, { passive: false });
      return () => canvas.removeEventListener("wheel", handleWheel);
    }
  }, [handleWheel]);

  // Pan with middle mouse button
  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      e.preventDefault();
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    } else if (e.button === 0 && e.target === e.currentTarget) {
      setSelectedId(null);
    }
  }, [pan]);

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      setPan({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      });
    }
  }, [isPanning, panStart]);

  const handleCanvasMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  // Handle drag end (with collision check and table joining)
  const handleDragEnd = useCallback((id: string, x: number, y: number, joinWithTableId?: string) => {
    const element = elements.find(el => el.id === id);
    if (!element) return;

    // If in operative mode and joining tables
    if (editorMode === 'operative' && joinWithTableId && isTableType(element.type)) {
      const otherTable = elements.find(el => el.id === joinWithTableId);
      if (otherTable) {
        // Determine the group ID to use
        let groupId: string;

        if (element.joinGroupId && otherTable.joinGroupId) {
          // Both have groups - merge into element's group
          groupId = element.joinGroupId;
          const otherGroupId = otherTable.joinGroupId;

          // Merge all tables from other group into this group
          setElements(prev => prev.map(el => {
            if (el.joinGroupId === otherGroupId) {
              return { ...el, joinGroupId: groupId };
            }
            return el;
          }));
        } else if (element.joinGroupId) {
          // Element has a group, add other to it
          groupId = element.joinGroupId;
          setElements(prev => prev.map(el => {
            if (el.id === joinWithTableId) {
              return { ...el, joinGroupId: groupId };
            }
            return el;
          }));
        } else if (otherTable.joinGroupId) {
          // Other has a group, add element to it
          groupId = otherTable.joinGroupId;
          setElements(prev => prev.map(el => {
            if (el.id === id) {
              return { ...el, joinGroupId: groupId };
            }
            return el;
          }));
        } else {
          // Neither has a group - create new group
          groupId = `group-${Date.now()}`;
          setElements(prev => prev.map(el => {
            if (el.id === id || el.id === joinWithTableId) {
              return { ...el, joinGroupId: groupId };
            }
            return el;
          }));
        }

        // Count tables in the group for logging
        const groupTableCount = elements.filter(el =>
          el.joinGroupId === groupId ||
          el.id === id ||
          el.id === joinWithTableId
        ).length;

        console.log(`🔗 Grupo de mesas: ${groupTableCount} mesas unidas (${groupId})`);
      }
      return;
    }

    // Normal edit mode drag
    const newBounds = { x, y, width: element.width, height: element.height };
    const collision = hasCollision(newBounds, currentFloorElements, id);

    if (collision) return;

    setElements(prev => prev.map(el =>
      el.id === id ? { ...el, x, y } : el
    ));
  }, [elements, currentFloorElements, editorMode]);

  // Update element size
  const handleResize = useCallback((id: string, width: number, height: number) => {
    const element = elements.find(el => el.id === id);
    if (!element) return;

    const newBounds = { x: element.x, y: element.y, width, height };
    const collision = hasCollision(newBounds, currentFloorElements, id);

    if (collision) return;

    setElements(prev => prev.map(el =>
      el.id === id ? { ...el, width, height } : el
    ));
  }, [elements, currentFloorElements]);

  // Update element properties
  const handleUpdateElement = useCallback((id: string, updates: Partial<MapElement>) => {
    setElements(prev => prev.map(el =>
      el.id === id ? { ...el, ...updates } : el
    ));
  }, []);

  // Select element
  const handleSelect = useCallback((id: string) => {
    setSelectedId(prev => prev === id ? null : id);
  }, []);

  // Double click to open config
  const handleDoubleClick = useCallback((id: string) => {
    if (editorMode === 'edit') {
      setConfigElementId(id);
    }
  }, [editorMode]);

  // Handle table click in operative mode
  const handleTableClick = useCallback((id: string) => {
    const element = elements.find(el => el.id === id);
    if (!element || !isTableType(element.type)) return;

    if (element.status === 'free' || !element.status) {
      // Empty table - open menu modal to create new order
      setMenuModalTarget({ type: 'table', tableId: id });
      setMenuModalOpen(true);
    } else {
      // Occupied table - open bottom sheet with ticket
      setBottomSheetTableId(id);
      setSelectedTakeoutOrder(null);
      setBottomSheetState('peek');
    }
  }, [elements]);

  // Handle takeout order click
  const handleTakeoutOrderClick = useCallback((order: TakeoutOrder) => {
    setSelectedTakeoutOrder(order);
    setBottomSheetTableId(null);
    setBottomSheetState('peek');
  }, []);

  // Handle bottom sheet state change
  const handleBottomSheetStateChange = useCallback((state: 'closed' | 'peek' | 'full') => {
    setBottomSheetState(state);
  }, []);

  // Handle close bottom sheet
  const handleCloseBottomSheet = useCallback(() => {
    setBottomSheetState('closed');
    setBottomSheetTableId(null);
    setSelectedTakeoutOrder(null);
  }, []);

  // Handle menu modal confirm - create new order
  const handleMenuConfirm = useCallback((items: { id: string; name: string; quantity: number; unitPrice: number }[], tableId?: string) => {
    if (!menuModalTarget || items.length === 0) {
      setMenuModalOpen(false);
      setMenuModalTarget(null);
      return;
    }

    // Use tableId from modal if provided (user changed table), otherwise use original target
    const targetTableId = tableId || menuModalTarget.tableId;

    if (menuModalTarget.type === 'table' && targetTableId) {
      // Check if table already has a ticket
      const existingTicket = tableTickets.get(targetTableId);

      if (existingTicket) {
        // ADD items to existing ticket
        const orderItems: OrderItem[] = items.map((item, index) => ({
          id: `${existingTicket.id}-item-${Date.now()}-${index}`,
          name: item.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          seatNumber: 0, // Default seat, could add seat selection later
          modifiers: [],
        }));

        const newItems = [...existingTicket.items, ...orderItems];
        const newSubtotal = newItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
        const newTax = newSubtotal * 0.16;
        const newTotal = newSubtotal + newTax;

        setTableTickets(prev => {
          const newMap = new Map(prev);
          newMap.set(targetTableId, {
            ...existingTicket,
            items: newItems,
            subtotal: newSubtotal,
            tax: newTax,
            total: newTotal,
            updatedAt: new Date(),
          });
          return newMap;
        });

        console.log('Added items to existing ticket:', existingTicket.tableLabel, 'New items:', items);
      } else {
        // CREATE new ticket for table
        const element = elements.find(el => el.id === targetTableId);

        if (element) {
          // Update table status to waiting
          setElements(prev => prev.map(el =>
            el.id === targetTableId
              ? { ...el, status: 'waiting' as const, time: '0:00', phaseTime: '0:00' }
              : el
          ));

          // Create new ticket
          const orderItems: OrderItem[] = items.map((item, index) => ({
            id: `new-ticket-${Date.now()}-${index}`,
            name: item.name,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            seatNumber: 0,
            modifiers: [],
          }));

          const subtotal = orderItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
          const tax = subtotal * 0.16;
          const total = subtotal + tax;

          const newTicket: TableTicket = {
            id: `ticket-${Date.now()}`,
            type: 'table',
            tableId: targetTableId,
            tableLabel: element.label || 'Mesa',
            seatCount: 4,
            orderNumber: `#M-${String(tableTickets.size + 1).padStart(3, '0')}`,
            createdAt: new Date(),
            updatedAt: new Date(),
            waiter: 'Nuevo',
            items: orderItems,
            subtotal,
            tax,
            total,
            status: 'ordering',
          };

          setTableTickets(prev => {
            const newMap = new Map(prev);
            newMap.set(targetTableId, newTicket);
            return newMap;
          });

          console.log('Created new ticket for table:', element.label, 'Items:', items);
        }
      }
    } else if (menuModalTarget.type === 'takeout') {
      // Create new takeout order
      const newOrder: TakeoutOrder = {
        id: `to-${Date.now()}`,
        type: 'takeout',
        orderNumber: `#T-${String(takeoutOrders.length + 1).padStart(3, '0')}`,
        customerName: 'Nuevo Cliente',
        customerInitials: 'NC',
        createdAt: new Date(),
        updatedAt: new Date(),
        urgency: 'new',
        deliveryType: 'pickup',
        items: items,
        subtotal: items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0),
        tax: items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0) * 0.16,
        total: items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0) * 1.16,
        status: 'ordering',
      };
      setTakeoutOrders(prev => [...prev, newOrder]);
      console.log('Created takeout order:', newOrder);
    }

    setMenuModalOpen(false);
    setMenuModalTarget(null);
  }, [menuModalTarget, elements, takeoutOrders.length]);

  // Open payment modal from ticket
  const handleOpenPayment = useCallback((ticket: TableTicket | TakeoutOrder) => {
    setPaymentTarget(ticket);
    setPaymentModalOpen(true);
  }, []);

  // Handle payment confirmation
  const handleConfirmPayment = useCallback((paymentInfo: PaymentInfo) => {
    if (!paymentTarget) return;

    console.log('Payment confirmed:', paymentInfo);

    // If it's a table ticket, reset the table to available
    if (paymentTarget.type === 'table') {
      const tableTicket = paymentTarget as TableTicket;

      // Reset table status to cleaning (keep waiter for cleaning assignment)
      setElements(prev => prev.map(el =>
        el.id === tableTicket.tableId
          ? { ...el, status: 'cleaning' as const, time: '0:00', phaseTime: undefined, waiter: tableTicket.waiter }
          : el
      ));

      // Remove ticket from map
      setTableTickets(prev => {
        const newMap = new Map(prev);
        newMap.delete(tableTicket.tableId);
        return newMap;
      });

      // Archive the ticket
      setPastTickets(prev => [{ ...tableTicket, status: 'paid' as const, updatedAt: new Date() }, ...prev]);
    } else {
      // For takeout, remove from orders
      setTakeoutOrders(prev => prev.filter(o => o.id !== paymentTarget.id));

      // Archive the takeout order
      setPastTickets(prev => [{ ...paymentTarget as TakeoutOrder, status: 'paid' as const, updatedAt: new Date() }, ...prev]);
    }

    // Close everything
    setPaymentModalOpen(false);
    setPaymentTarget(null);
    handleCloseBottomSheet();
  }, [paymentTarget, handleCloseBottomSheet]);

  // Add new element
  const handleAddElement = useCallback((type: ElementType) => {
    const defaultSize = DEFAULT_SIZES[type];
    const defaultSeats = DEFAULT_SEATS[type];
    const label = isTableType(type)
      ? `M-${String(tableCounter).padStart(2, "0")}`
      : ELEMENT_LABELS[type];

    const newElement: MapElement = {
      id: `el-${Date.now()}`,
      type,
      label,
      x: 200,
      y: 200,
      ...defaultSize,
      floorId: currentFloorId,
      ...(isTableType(type) && {
        status: "free" as const,
        seats: defaultSeats,
        tableNumber: tableCounter,
      }),
    };

    setElements(prev => [...prev, newElement]);
    if (isTableType(type)) {
      setTableCounter(prev => prev + 1);
    }
    setSelectedId(newElement.id);
  }, [currentFloorId, tableCounter]);

  // Delete selected element
  const handleDelete = useCallback(() => {
    if (selectedId) {
      setElements(prev => prev.filter(el => el.id !== selectedId));
      setSelectedId(null);
    }
  }, [selectedId]);

  // Get ticket info for bottom sheet
  const getBottomSheetInfo = () => {
    if (bottomSheetTableId) {
      const table = elements.find(el => el.id === bottomSheetTableId);
      const ticket = tableTickets.get(bottomSheetTableId);
      return { table, ticket, type: 'table' as const };
    }
    if (selectedTakeoutOrder) {
      return { order: selectedTakeoutOrder, type: 'takeout' as const };
    }
    return null;
  };

  const bottomSheetInfo = getBottomSheetInfo();

  // Calculate stats
  const activeTablesCount = currentFloorElements.filter(el =>
    isTableType(el.type) && (el.status === "occupied" || el.status === "bill" || el.status === "eating" || el.status === "ordering" || el.status === "waiting_food")
  ).length;

  const totalAmount = currentFloorElements
    .filter(el => el.amount)
    .reduce((sum, el) => sum + (el.amount || 0), 0);

  return (
    <div className="flex flex-col-reverse md:flex-row h-screen w-screen bg-zinc-950 text-white overflow-hidden font-sans selection:bg-red-500/30">

      {/* SIDEBAR */}
      <Sidebar
        currentRole={currentRole}
        activeTool={activeTool}
        onToolChange={(tool) => {
          // Auto-close modals when navigating to new section
          if (bottomSheetState !== 'closed') {
            setBottomSheetState('closed');
            setBottomSheetTableId(null);
          }
          if (menuModalOpen) {
            setMenuModalOpen(false);
            setMenuModalTarget(null);
          }
          setActiveTool(tool);
        }}
        onRoleChange={setCurrentRole}
        disableExpansion={bottomSheetState !== 'closed' || menuModalOpen}
      />

      {/* SETTINGS PAGE - Shows when settings is active */}
      {activeTool === 'settings' ? (
        <SettingsPage
          onBack={() => setActiveTool('floor-view')}
          urgencySettings={urgencySettings}
          onSaveUrgencySettings={setUrgencySettings}
          includeIVA={includeIVA}
          onIncludeIVAChange={setIncludeIVA}
          cardCommission={cardCommission}
          onCardCommissionChange={setCardCommission}
          transferInstructions={transferInstructions}
          onTransferInstructionsChange={setTransferInstructions}
        />
      ) : activeTool === 'menu' ? (
        <MenuEditorPage
          categories={menuCategories}
          items={menuItems}
          onCategoriesChange={setMenuCategories}
          onItemsChange={setMenuItems}
        />
      ) : activeTool === 'inventory' ? (
        <InventoryPage />
      ) : activeTool === 'tickets' ? (
        <TicketsPage
          activeTableTickets={tableTickets}
          activeTakeoutOrders={takeoutOrders}
          pastTickets={pastTickets}
          onTicketClick={(ticket) => {
            if (ticket.type === 'table') {
              const tableTicket = ticket as TableTicket;
              setBottomSheetTableId(tableTicket.tableId);
              setBottomSheetState('full');
            } else {
              setSelectedTakeoutOrder(ticket as TakeoutOrder);
              setBottomSheetState('full');
            }
          }}
          onBack={() => setActiveTool('map')}
          role={currentRole}
        />
      ) : (
        /* MAIN AREA */
        <main className="flex-1 relative bg-[#121214] overflow-hidden">

          {/* HEADER - Responsive with centered TakeoutStories */}
          <header className="absolute top-3 left-3 right-3 md:top-6 md:left-6 md:right-6 h-16 md:h-20 bg-zinc-900/80 backdrop-blur-md border border-zinc-800/50 rounded-xl md:rounded-2xl flex items-center justify-between px-2 md:px-6 z-10 shadow-2xl shadow-black/50">
            {/* LEFT - Floor selector and status */}
            <div className="min-w-0 flex-shrink-0 z-20">
              <div className="flex items-center gap-2 md:gap-3">
                <FloorSelector
                  floors={floors}
                  currentFloorId={currentFloorId}
                  onFloorChange={setCurrentFloorId}
                  onAddFloor={handleAddFloor}
                  onDeleteFloor={handleDeleteFloor}
                  onRenameFloor={handleRenameFloor}
                  isEditing={editorMode === "edit"}
                  stats={{
                    activeTables: activeTablesCount,
                    totalAmount: currentRole === 'waiter' ? 0 : totalAmount
                  }}
                  role={currentRole}
                />
                <span className={clsx(
                  "hidden md:inline px-2 py-0.5 rounded text-xs font-normal border transition-colors whitespace-nowrap",
                  editorMode === "edit"
                    ? "bg-amber-500/20 border-amber-500 text-amber-400"
                    : "bg-zinc-800 border-zinc-700 text-zinc-400"
                )}>
                  {editorMode === "edit" ? "Edición" : (currentRole === 'admin' ? "Operativo" : "Trabajando")}
                </span>
              </div>
              <p className="hidden md:block text-xs text-zinc-500 mt-1 truncate">
                {activeTablesCount} Activas {currentRole !== 'waiter' && `• $${totalAmount}.00`}
              </p>
            </div>

            {/* CENTER - TakeoutStories (Instagram style) */}
            {editorMode === "operative" && (
              <div className="flex flex-1 h-full items-center ml-2 mr-1 md:mx-4 overflow-x-auto scrollbar-hide pl-4 relative z-30">
                <TakeoutStories
                  orders={takeoutOrders}
                  onOrderClick={handleTakeoutOrderClick}
                  onAddNew={() => {
                    setMenuModalTarget({ type: 'takeout' });
                    setMenuModalOpen(true);
                  }}
                  urgencySettings={urgencySettings}
                />
              </div>
            )}

            <div className="flex items-center gap-2 md:gap-4">
              <button
                onClick={toggleMode}
                className={clsx(
                  "flex items-center gap-2 px-2 md:px-4 py-2 rounded-lg border transition-all duration-200",
                  editorMode === "edit"
                    ? "bg-amber-500/20 border-amber-500 text-amber-400 hover:bg-amber-500/30"
                    : "bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700"
                )}
              >
                {editorMode === "edit" ? (
                  <>
                    <IconEye size={16} stroke={1.5} />
                    <span className="hidden md:inline text-sm font-medium">Ver Operativo</span>
                  </>
                ) : (
                  <>
                    <IconPencil size={16} stroke={1.5} />
                    <span className="hidden md:inline text-sm font-medium">Editar Layout</span>
                  </>
                )}
              </button>
            </div>
          </header>

          {/* CANVAS */}
          <div
            ref={canvasRef}
            className={clsx(
              "w-full h-full relative pt-16 md:pt-24 overflow-hidden",
              isPanning ? "cursor-grabbing" : "cursor-default"
            )}
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            onMouseLeave={handleCanvasMouseUp}
          >
            <motion.div
              className="absolute inset-0 origin-top-left"
              animate={{
                scale: zoom,
                x: pan.x,
                y: pan.y,
              }}
              transition={{ type: "tween", duration: 0.1 }}
            >
              {/* Grid background - moves with zoom/pan */}
              {editorMode === 'edit' ? (
                <div
                  className="absolute pointer-events-none"
                  style={{
                    width: '4000px',
                    height: '4000px',
                    left: '-1000px',
                    top: '-1000px',
                    backgroundImage: `
                    linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)
                  `,
                    backgroundSize: '40px 40px',
                    backgroundPosition: '0 0',
                  }}
                />
              ) : (
                <div
                  className="absolute pointer-events-none"
                  style={{
                    width: '4000px',
                    height: '4000px',
                    left: '-1000px',
                    top: '-1000px',
                    backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)`,
                    backgroundSize: '24px 24px',
                  }}
                />
              )}
              <AnimatePresence>
                {currentFloorElements.map((element) => (
                  <MapElementComponent
                    key={element.id}
                    element={element}
                    mode={editorMode}
                    isSelected={selectedId === element.id}
                    allElements={currentFloorElements}
                    joinGroupId={element.joinGroupId}
                    urgencySettings={urgencySettings}
                    onSelect={handleSelect}
                    onDragEnd={handleDragEnd}
                    onResize={handleResize}
                    onDoubleClick={handleDoubleClick}
                    onTableClick={handleTableClick}
                  />
                ))}
              </AnimatePresence>

              {/* Visual connector lines between joined tables */}
              <TableJoinConnector elements={currentFloorElements} />
            </motion.div>
          </div>

          {/* ZOOM CONTROLS */}
          <ZoomControls
            zoom={zoom}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onFitToContent={handleFitToContent}
            isPanning={isPanning}
          />

          {/* EDITOR TOOLBAR */}
          <AnimatePresence>
            {editorMode === "edit" && (
              <EditorToolbar
                onAddElement={handleAddElement}
                onDeleteSelected={handleDelete}
                hasSelection={!!selectedId}
              />
            )}
          </AnimatePresence>

          {/* TABLE CONFIG PANEL */}
          <AnimatePresence>
            {configElementId && (
              <TableConfigPanel
                element={elements.find(el => el.id === configElementId)!}
                floors={floors}
                currentFloorId={currentFloorId}
                onUpdate={(id, updates) => handleUpdateElement(id, updates)}
                onClose={() => setConfigElementId(null)}
              />
            )}
          </AnimatePresence>

        </main>
      )}

      {/* BOTTOM SHEET */}
      {bottomSheetInfo && (
        <BottomSheet
          isOpen={bottomSheetState !== 'closed'}
          state={bottomSheetState}
          onStateChange={handleBottomSheetStateChange}
          onClose={handleCloseBottomSheet}
          peekContent={
            bottomSheetInfo.type === 'table' && bottomSheetInfo.ticket ? (
              <TicketView
                ticket={bottomSheetInfo.ticket}
                mode="peek"
                onAddItem={() => {
                  handleCloseBottomSheet();
                  setMenuModalTarget({ type: 'table', tableId: bottomSheetTableId || undefined });
                  setMenuModalOpen(true);
                }}
              />
            ) : bottomSheetInfo.type === 'takeout' && bottomSheetInfo.order ? (
              <TicketView ticket={bottomSheetInfo.order} mode="peek" />
            ) : (
              <div className="text-zinc-500">Sin orden activa</div>
            )
          }
          fullContent={
            bottomSheetInfo.type === 'table' && bottomSheetInfo.ticket ? (
              <TicketView
                ticket={bottomSheetInfo.ticket}
                mode="full"
                onAddItem={() => {
                  handleCloseBottomSheet();
                  setMenuModalTarget({ type: 'table', tableId: bottomSheetTableId || undefined });
                  setMenuModalOpen(true);
                }}
                onPayment={() => handleOpenPayment(bottomSheetInfo.ticket!)}
              />
            ) : bottomSheetInfo.type === 'takeout' && bottomSheetInfo.order ? (
              <TicketView
                ticket={bottomSheetInfo.order}
                mode="full"
                onPayment={() => handleOpenPayment(bottomSheetInfo.order!)}
              />
            ) : (
              <div className="text-zinc-500">Sin orden activa</div>
            )
          }
        />
      )}

      {/* Menu Modal for creating new orders */}
      <MenuModal
        isOpen={menuModalOpen}
        onClose={() => {
          setMenuModalOpen(false);
          setMenuModalTarget(null);
        }}
        onConfirm={handleMenuConfirm}
        title={
          menuModalTarget?.type === 'table'
            ? `Mesa ${elements.find(el => el.id === menuModalTarget?.tableId)?.label || ''}`
            : 'Orden Para Llevar'
        }
        categories={menuCategories}
        menuItems={menuItems}
        tables={elements
          .filter(el => el.type === 'table-round' || el.type === 'table-rect' || el.type === 'table-bar')
          .map(el => ({
            id: el.id,
            name: el.label || el.id,
            seats: el.seats || 4
          }))
        }
        initialTableId={menuModalTarget?.tableId}
        isTakeout={menuModalTarget?.type === 'takeout'}
      />

      {/* Payment Modal */}
      {paymentTarget && (
        <PaymentModal
          isOpen={paymentModalOpen}
          onClose={() => {
            setPaymentModalOpen(false);
            setPaymentTarget(null);
          }}
          onConfirmPayment={handleConfirmPayment}
          ticket={paymentTarget}
          cardCommission={cardCommission}
          transferInstructions={transferInstructions}
        />
      )}

    </div>
  );
}
