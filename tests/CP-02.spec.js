import { test, expect } from './qa-fixtures.js';

test('CP-02 - Rechazar un correo duplicado al actualizar el perfil', async ({ page, qa }) => {
  const patient = await qa.createPatient();
  const other = await qa.createPatient();
  await qa.login(page, patient);
  await page.goto('/paciente/perfil');
  const email = page.locator('input[name="email"]');
  await email.fill(other.email);
  await page.getByRole('button', { name: 'Guardar Cambios' }).click();
  await expect(page.getByText('Este correo electrónico ya está registrado por otro paciente.')).toBeVisible();
  await expect(email).toHaveValue(other.email);

  const { data, error } = await qa.db.from('pacientes').select('email').eq('id', patient.id).single();
  if (error) throw error;
  expect(data.email).toBe(patient.email);
  await page.reload();
  await expect(email).toHaveValue(patient.email);
});
