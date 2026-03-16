# Lógica de Estados de Mesas y Pedidos

Este documento describe la lógica de colores e iconos usada para indicar el estado y urgencia de mesas y pedidos para llevar en la aplicación.

---

## Colores por Tiempo Transcurrido (4 niveles)

Los siguientes colores se aplican a mesas en estado `waiting_food` y pedidos para llevar activos, basándose en el tiempo desde que se creó el ticket:

| Tiempo | Nivel | Color | Tailwind Classes | Animacion |
|--------|-------|-------|------------------|-----------|
| < 20 min | Default | Ambar Claro | `amber-300` | Sin ondas |
| 20-30 min | Nivel 1 | Ambar | `amber-500` | 1 onda |
| 30-45 min | Nivel 2 | Naranja | `orange-500` | 2 ondas |
| >= 45 min | Nivel 3 | Rojo | `red-500` | 3 ondas |

### Clases Tailwind Completas

```
Ambar Claro:  bg-amber-300/20  border-amber-300  text-amber-300
Ambar:        bg-amber-500/20  border-amber-500  text-amber-400
Naranja:      bg-orange-500/20 border-orange-500 text-orange-400
Rojo:         bg-red-500/20    border-red-500    text-red-400
```

---

## Estados Especiales (Sin lógica de tiempo)

| Estado | Aplica a | Color | Tailwind Classes |
|--------|----------|-------|------------------|
| eating | Mesas | Verde | `bg-emerald-500/20 border-emerald-500 text-emerald-400` |
| ready | Pedidos para llevar | Verde | `bg-emerald-500/20 border-emerald-500 text-emerald-400` |
| cleaning | Mesas | Azul | `bg-blue-500/20 border-blue-500 text-blue-400` |
| free | Mesas | Gris | `bg-zinc-800 border-zinc-700 text-zinc-500` |

---

## Iconos por Estado

Los iconos cambian segun el estado del ticket en la vista de detalles:

| Estado | Etiqueta | Icono Tabler | Descripcion |
|--------|----------|--------------|-------------|
| waiting_food | Esperando Comida | IconClock | Reloj |
| eating | Comiendo | IconToolsKitchen2 | Cubiertos |
| cleaning | En Limpieza | IconSparkles | Estrellitas |
| ready (takeout) | Listo | IconCheck | Palomita |

### Iconos de Tipo de Mesa

| Tipo | Icono Tabler |
|------|--------------|
| round | IconCircle |
| rectangular | IconSquare |
| bar | IconLayoutRows |

### Iconos de Pedidos Para Llevar

| Tipo | Icono Tabler |
|------|--------------|
| pickup | IconPaperBag |
| delivery | IconMotorbike |

---

## Donde se Aplica esta Logica

1. **MapElement.tsx** - Bordes y badges de tiempo en mesas del mapa
2. **TakeoutStories.tsx** - Circulos de pedidos para llevar en el header
3. **TicketsPage.tsx** - Tarjetas de tickets activos
4. **TicketView.tsx** - Badge de estado en vista de ticket

---

## Configuracion de Tiempos

Los tiempos son configurables desde la pagina de **Configuracion** > **Tiempos de Urgencia**:

```typescript
urgencySettings = {
  level2Min: 20,  // Ambar (20 min default)
  level3Min: 30,  // Naranja (30 min default)
  level4Min: 45,  // Rojo (45 min default)
}
```

---

## Notas Importantes

- Las mesas en estado `eating` (comiendo) siempre son verdes sin importar el tiempo
- Los pedidos para llevar con `urgency: 'ready'` siempre son verdes
- Las mesas en `cleaning` (limpieza) conservan el mesero asignado visible
- Las mesas `free` (libres) no tienen ticket asociado
- El icono del badge de estado en el ticket cambia segun el estado actual
