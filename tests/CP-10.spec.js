import { randomUUID } from 'node:crypto';
import { test, expect } from './qa-fixtures.js';

test('CP-10 - Crear un paciente con contraseña temporal', async ({ page, qa }) => {
  const email = `qa-${randomUUID()}@example.test`;
  await qa.reserveEmail(email);
  await qa.loginAdmin(page);
  await page.goto('/admin/pacientes');
  await page.getByRole('button', { name: '+ Nuevo Paciente' }).click();
  const form = page.locator('form');
  for (const [field, value] of Object.entries({ nombre: 'Carlos Méndez', email, edad: '35', peso: '80', altura: '180' })) {
    await form.locator(`[name="${field}"]`).fill(value);
  }
  await form.locator('[name="sexo"]').selectOption('M');
  await form.getByRole('button', { name: 'Registrar Paciente' }).click();
  await expect(page.getByText('Paciente creado exitosamente.')).toBeVisible();
  await expect(page.getByText('Paciente Registrado')).toBeVisible();
  await qa.demoPause();
  const temporary = await page.locator('h3:has-text("Paciente Registrado") + p + div').textContent();
  expect(temporary.trim()).toHaveLength(10);
  const { data, error } = await qa.db.from('pacientes').select('estado,mustChangePassword,password').eq('email', email).single();
  if (error) throw error;
  expect(data.estado).toBe('Activo');
  expect(data.mustChangePassword).toBe(true);
  expect(data.password).toBe(temporary.trim());
  await page.getByRole('button', { name: 'Cerrar', exact: true }).click();
  await page.getByRole('link', { name: 'Cerrar Sesión' }).click();
  await page.goto('/login');
  await page.locator('[name="email"]').fill(email);
  await page.locator('[name="password"]').fill(temporary.trim());
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Actualización Requerida' })).toBeVisible();
});
