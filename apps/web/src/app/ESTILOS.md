# Estilos Estándar - GoodRestaurant

## Headers de Página

Todas las páginas principales (Tickets, Menú, Inventario) deben seguir este estándar:

### Estructura
```tsx
<header className="h-16 border-b border-zinc-800 flex items-center justify-between px-6 bg-zinc-950 shrink-0">
    <div className="flex items-center gap-2">
        <IconNombre size={20} className="text-red-400" />
        <h1 className="text-lg font-bold text-white">Título</h1>
    </div>
    {/* Acciones a la derecha */}
</header>
```

### Especificaciones
| Propiedad | Valor |
|-----------|-------|
| Altura | `h-16` (64px) |
| Padding horizontal | `px-6` (24px) |
| Fondo | `bg-zinc-950` |
| Borde inferior | `border-b border-zinc-800` |
| Icono | size={20}, color `text-red-400` |
| Título (h1) | `text-lg font-bold text-white` |

### Páginas que usan este estándar
- `TicketsPage.tsx` - IconReceipt
- `MenuEditorPage.tsx` - IconToolsKitchen2
- `InventoryPage.tsx` - IconBox

---

## Botones

Usar el componente `Button` de `@/components/ui/button` con las variantes de la app:

### Variantes Disponibles

| Variante | Uso | Estilo |
|----------|-----|--------|
| `app-primary` | Acciones principales (Nuevo, Agregar) | Rojo semi-transparente |
| `app-success` | Confirmación (Listo, Guardar) | Verde semi-transparente |
| `app-danger` | Eliminar, Cancelar | Gris → Rojo en hover |
| `app-secondary` | Acciones secundarias | Gris |
| `app-dashed` | Añadir nuevo (categoría) | Borde punteado |

### Ejemplos de Uso

```tsx
import { Button } from '@/components/ui/button';
import { IconPlus, IconCheck, IconTrash } from '@tabler/icons-react';

// Botón primario (agregar)
<Button variant="app-primary">
    <IconPlus size={16} />
    Nuevo Producto
</Button>

// Botón de confirmación (verde)
<Button variant="app-success">
    <IconCheck size={18} />
    Listo
</Button>

// Botón de eliminar
<Button variant="app-danger">
    <IconTrash size={16} />
    Eliminar
</Button>

// Botón para añadir sección
<Button variant="app-dashed">
    <IconPlus size={14} />
    Nueva Categoría
</Button>
```

### Características
- `active:scale-95` - Efecto de presión al click
- Transiciones suaves
- Sin cambio de color base en hover (solo opacidad)
- Fondo semi-transparente con borde sutil

---

## Fondos de Contenido

### Cuadrícula de Edición
```tsx
style={{
    backgroundColor: '#121214',
    backgroundImage: 'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
    backgroundSize: '40px 40px'
}}
```

### Puntos Sutiles (modo operativo)
```tsx
style={{
    backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)',
    backgroundSize: '24px 24px'
}}
```

---

## Sidebar

### Anchos
- Colapsado: `56px`
- Expandido: `220px`

### Animación
```tsx
transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
```
