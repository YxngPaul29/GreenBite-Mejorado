import { test, expect } from './qa-fixtures.js';

test('CP-07 - Crear una plantilla válida', async ({ page, qa }) => {
  await qa.reserveTemplate('Plantilla QA 100');
  await qa.loginAdmin(page);
  await page.goto('/admin/plantillas');
  await page.getByRole('button', { name: '+ Nueva Plantilla' }).click();
  const form = page.locator('form');
  for (const [name, value] of Object.entries({
    nombre: 'Plantilla QA 100', desc: 'Menú equilibrado de prueba',
    prot: '30', carb: '40', gras: '30', calorias: '2000', duracion: '30', precio: '49.99',
  })) {
    await form.locator(`[name="${name}"]`).fill(value);
  }
  await form.locator('[name="objetivo"]').selectOption('sana');
  await form.getByRole('button', { name: 'Crear Plantilla' }).click();
  await expect(page.getByText('Plantilla creada exitosamente.')).toBeVisible();
  await expect(form).toHaveCount(0);
  const card = page.locator('.card').filter({ hasText: 'Plantilla QA 100' });
  await expect(card).toContainText('activo');
  await expect(card).toContainText('2000 kcal');
  await expect(card).toContainText('30 días');
  await expect(card).toContainText('$49.99');
  await expect(card).toContainText('P: 30%');
  await expect(card).toContainText('C: 40%');
  await expect(card).toContainText('G: 30%');
  const { data, error } = await qa.db.from('plantillas').select('*').eq('nombre', 'Plantilla QA 100').single();
  if (error) throw error;
  expect(data).toMatchObject({ objetivo: 'sana', desc: 'Menú equilibrado de prueba', estado: 'activo' });
  for (const [key, value] of Object.entries({ prot: 30, carb: 40, gras: 30, calorias: 2000, duracion: 30, precio: 49.99 })) {
    expect(Number(data[key])).toBe(value);
  }
});
