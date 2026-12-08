import { test, expect } from './qa-fixtures.js';

test('CP-14 - Rechazar la asignación de una semana vacía', async ({ page, qa }) => {
  const patient = await qa.createPatient();
  const previous = await qa.db.from('planes').insert({ pacienteId: patient.id, nombre: 'Plan anterior', estado: 'Activo', semana: {} }).select().single();
  if (previous.error) throw previous.error;
  await qa.loginAdmin(page);
  await page.goto('/admin/asignar');
  await page.locator('.form-group').filter({ hasText: 'Paciente Destino' }).locator('select').selectOption(patient.id);
  await page.locator('.form-group').filter({ hasText: 'Nombre del Plan' }).locator('input').fill('Plan Vacío');
  await page.getByRole('button', { name: 'Guardar y Asignar Plan' }).click();
  await expect(page.getByText('El plan está completamente vacío. Agrega al menos una comida.')).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/asignar$/);
  const plans = await qa.db.from('planes').select('id,estado').eq('pacienteId', patient.id);
  if (plans.error) throw plans.error;
  expect(plans.data).toEqual([{ id: previous.data.id, estado: 'Activo' }]);
  const notifications = await qa.db.from('notificaciones').select('id').eq('pacienteId', patient.id);
  if (notifications.error) throw notifications.error;
  expect(notifications.data).toHaveLength(0);
});
