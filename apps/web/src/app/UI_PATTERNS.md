# Patrones de UI Estándar - GoodRestaurant

Este documento define los estándares visuales para las secciones de gestión (Inventario, Menú, Recetas) basados en la implementación "dorada" de `IngredientsManagementView`.

## 1. Barra de Categorías (Category Bar)

La barra superior que contiene los filtros de categoría y acciones de creación.

### Contenedor Principal
```tsx
<div className="h-14 border-b border-zinc-800 flex items-center px-6 gap-2 overflow-x-auto shrink-0 bg-zinc-900/50 custom-scrollbar">
```
- **Altura**: `h-14` (56px)
- **Borde**: Inferior `border-zinc-800`
- **Fondo**: Semi-transparente `bg-zinc-900/50`
- **Espaciado**: `px-6 gap-2`

### Botón de Categoría "Todos"
Estado activo/inactivo controlado por clases condicionales.

**Estilos Base**:
```tsx
className="flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-medium whitespace-nowrap transition-all"
```

**Variantes**:
- **Activo**: `bg-white text-black border-white shadow-sm`
- **Inactivo**: `bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-600`

### Botón de Categoría Específica (Dinámico)
Usa estilos inline para aplicar el color de la categoría (`rgb`).

**Clases Base**:
```tsx
className="px-4 py-1.5 rounded-full font-medium text-sm border transition-all whitespace-nowrap flex items-center gap-2 shrink-0"
```

**Estilos Dinámicos (Inline)**:
| Propiedad | Inactivo (Hover/Default) | Activo (Selected) |
|-----------|--------------------------|-------------------|
| Background | `rgba(rgb, 0.1)` | `rgba(rgb, 0.2)` |
| Color | `rgb(rgb)` | `rgb(rgb)` |
| Border | `rgba(rgb, 0.3)` | `rgba(rgb, 0.6)` |
| Shadow | `none` | `0 0 0 2px rgba(rgb, 0.25)` |

### Botón "Nueva Categoría"
Estilo distintivo con borde punteado para diferenciar de los filtros.

```tsx
<button className="px-4 py-1.5 rounded-full border border-dashed border-zinc-700 text-zinc-500 text-sm font-medium hover:border-emerald-500 hover:text-emerald-400 hover:bg-emerald-500/5 active:scale-95 flex items-center gap-2 shrink-0 transition-all duration-200">
    <IconPlus size={14} />
    Nueva
</button>
```

---

## 2. Área de Contenido (Grid Area)

El contenedor principal donde se muestran las tarjetas.

### Contenedor con Fondo Cuadriculado
```tsx
<div
    className="flex-1 overflow-y-auto p-6"
    style={{
        backgroundColor: '#09090b', // Zinc-950
        backgroundImage: `
            linear-gradient(to right, #27272a 1px, transparent 1px),
            linear-gradient(to bottom, #27272a 1px, transparent 1px)
        `,
        backgroundSize: '24px 24px'
    }}
>
```

### Grid Layout
Responsive grid que escala desde 2 columnas hasta 5 en pantallas ultra-anchas.
```tsx
<div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 content-start">
```

---

## 3. Tarjetas de Elementos (InventoryCard / MenuItem)

Estilo de las tarjetas individuales dentro del grid.

### Contenedor de Tarjeta
```tsx
<div className={clsx(
    "relative bg-zinc-900/80 backdrop-blur-sm border rounded-xl p-4 group hover:border-zinc-600 transition-all cursor-pointer shadow-sm hover:shadow-md",
    !isSelected && "border-zinc-800",
    /* Si es crítico/alerta se añade borde rojo sutil condicionamente */
)}>
```

### Icono de Categoría en Tarjeta
Cuadrado con esquinas redondeadas y fondo del color de la categoría (baja opacidad).
```tsx
<div className={clsx(
    "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
    colorClasses.bg + "/20" // Ejemplo: bg-red-500/20
)}>
    <IconComponent size={20} className={colorClasses.text} />
</div>
```

---

## checklist de Verificación para Nuevas Secciones

Al implementar `MenuEditorPage` o `RecipeConfigurationView`, verificar:

- [ ] ¿La barra de categorías tiene `h-14` y fondo `bg-zinc-900/50`?
- [ ] ¿El botón "Nueva" usa `border-dashed`?
- [ ] ¿El fondo del grid usa el patrón `linear-gradient` de 24px?
- [ ] ¿El grid, gap y padding coinciden (`p-6`, `gap-4`)?
- [ ] ¿Las tarjetas tienen `bg-zinc-900/80` y `backdrop-blur`?
