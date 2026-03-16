# Header Styles Reference

Este archivo documenta los estilos de headers usados en la aplicación para mantener consistencia.

## Estilo Principal de Página

Usado en: `RecipeConfigurationView`, `InventoryPage`, `MenuModal` (Crear Orden)

```tsx
<header className="h-16 border-b border-zinc-800 flex items-center justify-between px-6 bg-zinc-950 backdrop-blur-md shrink-0">
    <div className="flex items-center gap-4">
        {/* Botón de retroceso (opcional) */}
        <button
            onClick={onBack}
            className="p-2 -ml-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full transition-colors"
        >
            <IconChevronLeft size={24} />
        </button>
        
        {/* Título y subtítulo */}
        <div>
            <h1 className="text-lg font-bold text-white leading-none">
                Título de la Página
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">Subtítulo descriptivo</p>
        </div>
    </div>
    
    {/* Acciones adicionales (opcional) */}
    <div className="flex items-center gap-3">
        {/* Botones de acción */}
    </div>
</header>
```

## Headers Actuales

| Página | Título | Subtítulo | Flecha |
|--------|--------|-----------|--------|
| Editor de Menú | Editor de Menú | - | No |
| Configurar Recetas | Configurar Recetas del Menú | Selecciona un platillo para definir sus ingredientes | Sí (←) |
| Crear Orden | Crear Orden | Selecciona productos para agregar al pedido | Sí (↓) |
| Control de Inventario | Control de Inventario | - | Contextual |

## Clases CSS Clave

- Header container: `h-16 border-b border-zinc-800 bg-zinc-950 backdrop-blur-md`
- Botón de retroceso: `p-2 -ml-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full`
- Título: `text-lg font-bold text-white leading-none`
- Subtítulo: `text-xs text-zinc-500 mt-0.5`
