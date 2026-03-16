import { test, expect } from '@playwright/test';

test('Configure Hamburger Recipe', async ({ page }) => {
    // 1. Navigate to the app
    await page.goto('http://localhost:3000');

    await page.setViewportSize({ width: 1280, height: 720 });

    // 2. Go to Inventory
    await page.hover('aside');
    await page.waitForTimeout(500);

    await page.getByRole('button', { name: 'Inventario' }).click();

    // 3. Go to "Recetas del Menú"
    await page.getByRole('button', { name: 'Recetas del Menú' }).click();

    // 4. Select "Hamburguesa Clásica"
    await page.getByText('Hamburguesa Clásica').click();

    // --- HELPER FUNCTIONS ---

    const addIngredient = async (name: string, qty: string, unit: string, categoryForCreation: string = 'Otros') => {
        console.log(`Adding ingredient: ${name}`);

        // Search input (Base or Variant)
        const searchInput = page.getByPlaceholder('Buscar ingrediente...').locator('visible=true').first();

        if (await searchInput.count() === 0) {
            const baseHeader = page.getByText('Ingredientes Base');
            if (await baseHeader.isVisible()) {
                await baseHeader.click();
                await page.waitForTimeout(300);
            }
        }

        await searchInput.fill(name);
        await page.waitForTimeout(500);

        // Result selection
        const resultItem = page.getByRole('button', { name: name, exact: true }).locator('visible=true');

        if (await resultItem.count() > 0) {
            await resultItem.first().click();
        } else {
            console.log(`Creating new ingredient: ${name}`);
            const createButton = page.getByTitle('Nuevo ingrediente').locator('visible=true').last();
            await createButton.click();

            await page.getByPlaceholder('Nombre del ingrediente').fill(name);
            await page.getByRole('button', { name: categoryForCreation }).click();
            await page.getByRole('button', { name: 'Crear Ingrediente' }).click();

            await searchInput.fill(name);
            await page.waitForTimeout(500);
            await page.getByRole('button', { name: name }).locator('visible=true').first().click();
        }

        // Set Quantity
        // Find the LAST visible input with placeholder '0'
        const qtyInputs = page.getByPlaceholder('0').locator('visible=true');
        const targetQty = qtyInputs.last();
        await targetQty.fill(qty);

        // Confirm - Use Structural Selector relative to the '+' button
        // The '+' button is inside the same row. It has text '+'.
        // We find the '+' button that is visually closest or in the same container.
        // The '+' button is inside the Qty Group div.
        // The Confirm button is the sibling of that div.

        // Find the '+' button associated with this input
        // The input and '+' are siblings in the Qty Group. (Actually input is in a wrapper).
        // Structure: QtyGroup > Button(-) | Wrapper(Input) | Button(+)
        // So '+' is a following-sibling of the Input Wrapper.

        // Let's go from Input -> Wrapper -> QtyGroup -> Sibling(Confirm)
        // Input -> parent (Wrapper) -> parent (QtyGroup) -> nextSibling (Confirm)

        // Input locator: targetQty
        const confirmBtn = targetQty.locator('xpath=./../..').locator('xpath=following-sibling::button');
        // Explanation: 
        // ./.. = Wrapper
        // ./../.. = QtyGroup (parent of wrapper)
        // following-sibling::button = The confirm button

        await confirmBtn.click();
        await page.waitForTimeout(300);
    };

    const addVariantInside = async (option: string, name: string, qty: string, cat: string) => {
        console.log(`Adding variant: ${option} -> ${name}`);

        const optionCard = page.getByRole('button').filter({ hasText: option }).first();
        await optionCard.click();
        await page.waitForTimeout(300);

        const searchInputs = page.getByPlaceholder('Buscar ingrediente...').locator('visible=true');
        const targetInput = searchInputs.last();

        await targetInput.fill(name);
        await page.waitForTimeout(500);

        const resultItem = page.getByRole('button', { name: name, exact: true }).locator('visible=true');
        if (await resultItem.count() > 0) {
            await resultItem.first().click();
        } else {
            const createButton = page.getByTitle('Nuevo ingrediente').locator('visible=true').last();
            await createButton.click();
            await page.getByPlaceholder('Nombre del ingrediente').fill(name);
            await page.getByRole('button', { name: cat }).click();
            await page.getByRole('button', { name: 'Crear Ingrediente' }).click();

            await targetInput.fill(name);
            await page.waitForTimeout(500);
            await page.getByRole('button', { name: name }).locator('visible=true').first().click();
        }

        const qtyInputs = page.getByPlaceholder('0').locator('visible=true');
        const targetQty = qtyInputs.last();
        await targetQty.fill(qty);

        // Structural selector for confirm
        const confirmBtn = targetQty.locator('xpath=./../..').locator('xpath=following-sibling::button');
        await confirmBtn.click();
        await page.waitForTimeout(300);
    };

    // EXECUTION
    await addIngredient('Carne de Res Molida', '150', 'gr', 'Proteínas');
    await addIngredient('Bollo Artesanal', '1', 'pz', 'Panes');

    // Vegetables
    await page.getByText('Vegetales', { exact: true }).click();
    await page.waitForTimeout(300);

    await addVariantInside('Lechuga', 'Lechuga', '1', 'Vegetales');
    await addVariantInside('Tomate', 'Jitomate', '1', 'Vegetales');
    await addVariantInside('Cebolla', 'Cebolla', '10', 'Vegetales');

    // Extras
    const extrasHeader = page.getByText('Extras', { exact: true });
    await extrasHeader.click();
    await page.waitForTimeout(300);

    await addVariantInside('Queso', 'Queso Americano', '1', 'Lácteos');
    await addVariantInside('Tocino', 'Tocino', '2', 'Proteínas');

    // Save
    await page.getByRole('button', { name: 'Guardar' }).click();
    await page.waitForTimeout(1000);
});
