import { test, expect } from './qa-fixtures.js';

test('CP-03 - Rechazar una contraseña actual incorrecta', async ({ page, qa }) => {
  const patient = await qa.createPatient();
  await qa.login(page, patient);
  await page.goto('/paciente/perfil');
  await page.getByRole('button', { name: 'Cambiar Contraseña' }).click();
  const modal = page.locator('.card').filter({ has: page.getByRole('heading', { name: 'Cambiar Contraseña' }) });
  const form = modal.locator('form');
  const fields = form.locator('input[type="password"]');
  await fields.nth(0).fill(`${qa.password}-incorrecta`);
  await fields.nth(1).fill(`${qa.password}-nueva`);
  await fields.nth(2).fill(`${qa.password}-nueva`);
  await form.getByRole('button', { name: 'Guardar Contraseña' }).click();
  await expect(form).toBeVisible();
  await expect(modal.getByText('La contraseña actual es incorrecta.')).toBeVisible();
  await qa.demoPause();

  const { data, error } = await qa.db.from('pacientes').select('password,mustChangePassword').eq('id', patient.id).single();
  if (error) throw error;
  expect(data.password).toBe(qa.password);
  expect(data.mustChangePassword).toBe(false);
  await form.getByRole('button', { name: 'Cancelar' }).click();
  await page.getByRole('link', { name: 'Cerrar Sesión' }).click();
  await expect(page).toHaveURL(/\/login$/);
  await qa.login(page, patient);
});
