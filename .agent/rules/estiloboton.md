---
trigger: model_decision
description: when working on good restaurant
---

## Button Styling Rules for goodRestaurant
When creating buttons in this project, ALWAYS use the app's consistent styling:
### Primary Action Buttons (colored)
Use transparent background with color tint and border:
- **Success/Entry**: `bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 hover:border-emerald-500/50`
- **Danger/Exit**: `bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 hover:border-red-500/50`
- **Warning/Adjust**: `bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30 hover:border-amber-500/50`
### Secondary/Neutral Buttons
Use zinc tones with border:
`bg-zinc-800 text-zinc-400 border border-zinc-700 hover:bg-zinc-700 hover:text-zinc-300 hover:border-zinc-600`
### All Buttons MUST have:
- `transition-all` for smooth animations
- `active:scale-95` for click feedback
- `rounded-lg` for consistent border radius
- Use Tabler icons (`IconPlus`, `IconMinus`, etc.) instead of text characters
### Use the Button component when possible
Reference [src/components/ui/button.tsx](cci:7://file:///c:/Users/Paulc/OneDrive/Documentos/disenoWeb/goodRestaurant/apps/web/src/components/ui/button.tsx:0:0-0:0) variants:
- `app-success` for positive actions
- `app-danger` for destructive actions  
- `app-secondary` for neutral actions
NEVER use solid colored backgrounds like `bg-emerald-600` or `bg-red-600`. Always use the transparent tinted style.