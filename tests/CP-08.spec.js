import { test, expect } from './qa-fixtures.js';

test('CP-08 - Rechazar macronutrientes que suman 110 %', async ({ page, qa }) => {
  await qa.reserveTemplate('Plantilla QA 110');
  await qa.loginAdmin(page);
  await page.goto('/admin/plantillas');
  await page.getByRole('button', { name: '+ Nueva Plantilla' }).click();
  const form = page.locator('form');
  await form.locator('[name="nombre"]').fill('Plantilla QA 110');
  await form.locator('[name="desc"]').fill('Menú equilibrado de prueba');
  await form.locator('[name="prot"]').fill('40');
  await form.locator('[name="carb"]').fill('50');
  await form.locator('[name="gras"]').fill('20');
  await form.getByRole('button', { name: 'Crear Plantilla' }).click();
  await expect(page.getByText('Error: Los macronutrientes suman 110%. Deben sumar exactamente 100%.')).toBeVisible();
  await expect(form.locator('[name="nombre"]')).toHaveValue('Plantilla QA 110');
  await expect(form.locator('[name="prot"]')).toHaveValue('40');
  await expect(form.locator('[name="carb"]')).toHaveValue('50');
  await expect(form.locator('[name="gras"]')).toHaveValue('20');
  const { data, error } = await qa.db.from('plantillas').select('id').eq('nombre', 'Plantilla QA 110');
  if (error) throw error;
  expect(data).toHaveLength(0);
});
