import './global.css';
import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { Canvas, Circle, Group, Rect, Paint, vec, Shadow } from "@shopify/react-native-skia";
import { styled } from 'nativewind';

// Datos falsos para visualizar el concepto
const TABLES = [
  { id: '1', x: 100, y: 100, type: 'round', status: 'occupied', label: 'M-01', time: '12:40' },
  { id: '2', x: 300, y: 100, type: 'rect', status: 'free', label: 'M-02', time: '' },
  { id: '3', x: 100, y: 300, type: 'rect', status: 'bill', label: 'M-03', time: '45:10' },
  { id: '4', x: 350, y: 250, type: 'round', status: 'occupied', label: 'VIP', time: '05:00' },
];

const STATUS_COLORS = {
  free: '#10B981', // Emerald 500
  occupied: '#EF4444', // Red 500 (Fuego)
  bill: '#F59E0B', // Amber 500
};

export default function App() {
  // Calculamos el ancho/alto del canvas (simulado)
  const width = 2000;
  const height = 2000;

  return (
    <View className="flex-1 bg-zinc-950 flex-row">
      <StatusBar barStyle="light-content" />
      
      {/* SIDEBAR (Herramientas) */}
      <View className="w-20 bg-zinc-900 border-r border-zinc-800 items-center py-10 space-y-8">
        <View className="w-10 h-10 bg-fuego rounded-xl items-center justify-center shadow-lg shadow-red-500/50">
          <Text className="text-white font-bold text-xl">G</Text>
        </View>
        
        {/* Iconos simulados de herramientas */}
        <ToolIcon label="Map" active />
        <ToolIcon label="KDS" />
        <ToolIcon label="Menú" />
        <ToolIcon label="$" />
      </View>

      {/* MAIN CONTENT */}
      <View className="flex-1 relative">
        {/* HEADER FLOTANTE */}
        <View className="absolute top-5 left-5 right-5 h-16 bg-zinc-900/90 border border-zinc-800 rounded-2xl flex-row items-center px-6 justify-between z-50 backdrop-blur-md">
          <View>
            <Text className="text-white font-bold text-lg">Salón Principal</Text>
            <Text className="text-zinc-400 text-xs">4 Mesas Activas • 2 Libres</Text>
          </View>
          <View className="flex-row space-x-4">
             <View className="bg-zinc-800 px-4 py-2 rounded-lg border border-zinc-700">
                <Text className="text-fuego font-bold">$1,240.00</Text>
             </View>
          </View>
        </View>

        {/* EL MAPA (SKIA CANVAS) */}
        <Canvas style={{ flex: 1 }}>
          {/* Fondo Grid (Simulado con patrón) */}
          <Paint color="#18181B" />
          <Rect x={0} y={0} width={width} height={height} />
          
          {/* Dibujamos las mesas */}
          {TABLES.map((table) => (
            <Group key={table.id} transform={[{ translateX: table.x }, { translateY: table.y }]}>
              {/* Sombra / Glow */}
              <Group>
                 <Paint color={STATUS_COLORS[table.status]} opacity={0.2} style="fill" />
                 {table.type === 'round' ? (
                    <Circle cx={40} cy={40} r={50}>
                       <Shadow dx={0} dy={0} blur={15} color={STATUS_COLORS[table.status]} />
                    </Circle>
                 ) : (
                    <Rect x={-10} y={-10} width={100} height={100} color={STATUS_COLORS[table.status]} opacity={0.1} />
                 )}
              </Group>

              {/* La Mesa Física */}
              {table.type === 'round' ? (
                <Circle cx={40} cy={40} r={40} color="#27272A" />
              ) : (
                <Rect x={0} y={0} width={80} height={80} color="#27272A" r={12} />
              )}

              {/* Indicador de Estado (Borde) */}
              {table.type === 'round' ? (
                <Circle cx={40} cy={40} r={38} color={STATUS_COLORS[table.status]} style="stroke" strokeWidth={3} />
              ) : (
                <Rect x={2} y={2} width={76} height={76} color={STATUS_COLORS[table.status]} style="stroke" strokeWidth={3} r={10} />
              )}

              {/* Timer (Gamification) - Solo si está ocupada */}
              {table.status !== 'free' && (
                 <Group>
                    <Rect x={20} y={-20} width={40} height={20} color="#000000" opacity={0.8} r={4} />
                 </Group>
              )}
            </Group>
          ))}
        </Canvas>

        {/* Overlay de Texto (Porque Skia Text requiere cargar fuentes y es más complejo para demo rápido) */}
        {TABLES.map((table) => (
            <View 
                key={`text-${table.id}`} 
                style={{ 
                    position: 'absolute', 
                    left: table.x, 
                    top: table.y, 
                    width: 80, 
                    height: 80, 
                    justifyContent: 'center', 
                    alignItems: 'center' 
                }}
            >
                <Text className="text-white font-bold text-lg">{table.label}</Text>
                {table.time ? (
                    <View className="absolute -top-6 bg-black/80 px-2 py-0.5 rounded border border-zinc-700">
                        <Text className="text-white text-[10px] font-mono">{table.time}</Text>
                    </View>
                ) : null}
            </View>
        ))}

      </View>
    </View>
  );
}

function ToolIcon({ label, active }) {
    return (
        <TouchableOpacity className={`w-12 h-12 rounded-xl items-center justify-center ${active ? 'bg-zinc-800 border border-zinc-700' : ''}`}>
            <View className={`w-6 h-6 rounded-full ${active ? 'bg-white' : 'bg-zinc-600'}`} />
        </TouchableOpacity>
    )
}