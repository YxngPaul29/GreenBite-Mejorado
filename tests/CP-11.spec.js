import { test, expect } from './qa-fixtures.js';

test('CP-11 - Rechazar el alta de un paciente con correo duplicado', async ({ page, qa }) => {
  const email = 'carlos.mendez@test.com';
  await qa.reserveEmail(email);
  await qa.createPatient({ email });
  await qa.loginAdmin(page);
  await page.goto('/admin/pacientes');
  await page.getByRole('button', { name: '+ Nuevo Paciente' }).click();
  const form = page.locator('form');
  for (const [field, value] of Object.entries({ nombre: 'Carlos Duplicado', email, edad: '35', peso: '80', altura: '180' })) {
    await form.locator(`[name="${field}"]`).fill(value);
  }
  await form.getByRole('button', { name: 'Registrar Paciente' }).click();
  await expect(page.getByText('Este correo electrónico ya está registrado.')).toBeVisible();
  await expect(form).toBeVisible();
  await expect(page.getByText('Paciente Registrado')).toHaveCount(0);
  const { data, error } = await qa.db.from('pacientes').select('id').eq('email', email);
  if (error) throw error;
  expect(data).toHaveLength(1);
});
