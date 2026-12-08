import { test, expect } from './qa-fixtures.js';

test('CP-12 - Rechazar un correo inválido al registrar un paciente', async ({ page, qa }) => {
  const email = 'carlos@';
  await qa.reserveEmail(email);
  await qa.loginAdmin(page);
  await page.goto('/admin/pacientes');
  await page.getByRole('button', { name: '+ Nuevo Paciente' }).click();
  const form = page.locator('form');
  for (const [field, value] of Object.entries({ nombre: 'Carlos Méndez', email, edad: '35', peso: '80', altura: '180' })) {
    await form.locator(`[name="${field}"]`).fill(value);
  }
  await form.getByRole('button', { name: 'Registrar Paciente' }).click();
  expect(await form.locator('[name="email"]').evaluate(input => input.validity.typeMismatch)).toBe(true);
  await expect(form).toBeVisible();
  await expect(page.getByText('Paciente Registrado')).toHaveCount(0);
  const { data, error } = await qa.db.from('pacientes').select('id').eq('email', email);
  if (error) throw error;
  expect(data).toHaveLength(0);
});
