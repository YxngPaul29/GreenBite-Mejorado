import { test, expect } from './qa-fixtures.js';

test('CP-09 - Rechazar calorías vacías o menores al mínimo', async ({ page, qa }) => {
  const name = 'Plantilla QA calorías';
  await qa.reserveTemplate(name);
  await qa.loginAdmin(page);
  await page.goto('/admin/plantillas');
  await page.getByRole('button', { name: '+ Nueva Plantilla' }).click();
  const form = page.locator('form');
  await form.locator('[name="nombre"]').fill(name);
  await form.locator('[name="desc"]').fill('Menú equilibrado de prueba');
  await form.locator('[name="prot"]').fill('30');
  await form.locator('[name="carb"]').fill('40');
  await form.locator('[name="gras"]').fill('30');
  const calories = form.locator('[name="calorias"]');
  await calories.fill('');
  await form.getByRole('button', { name: 'Crear Plantilla' }).click();
  expect(await calories.evaluate(input => input.validity.valueMissing)).toBe(true);
  await expect(form).toBeVisible();
  await qa.demoPause();
  await calories.fill('-500');
  await form.getByRole('button', { name: 'Crear Plantilla' }).click();
  expect(await calories.evaluate(input => input.validity.rangeUnderflow)).toBe(true);
  await expect(form).toBeVisible();
  await qa.demoPause();
  const { data, error } = await qa.db.from('plantillas').select('id').eq('nombre', name);
  if (error) throw error;
  expect(data).toHaveLength(0);
});
