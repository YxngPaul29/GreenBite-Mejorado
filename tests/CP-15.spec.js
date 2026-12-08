import { test, expect } from './qa-fixtures.js';

test('CP-15 - Rechazar la asignación sin paciente seleccionado', async ({ page, qa }) => {
  await qa.createPatient();
  const initialPlans = await qa.db.from('planes').select('id');
  const initialNotifications = await qa.db.from('notificaciones').select('id');
  if (initialPlans.error) throw initialPlans.error;
  if (initialNotifications.error) throw initialNotifications.error;
  await qa.loginAdmin(page);
  await page.goto('/admin/asignar');
  await page.locator('.form-group').filter({ hasText: 'Nombre del Plan' }).locator('input').fill('Plan de prueba');
  await page.locator('textarea').nth(0).fill('Avena con frutas');
  await page.getByRole('button', { name: 'Guardar y Asignar Plan' }).click();
  await expect(page.getByText('Debes seleccionar un paciente.')).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/asignar$/);
  const plans = await qa.db.from('planes').select('id');
  if (plans.error) throw plans.error;
  expect(plans.data).toHaveLength(initialPlans.data.length);
  const notifications = await qa.db.from('notificaciones').select('id');
  if (notifications.error) throw notifications.error;
  expect(notifications.data).toHaveLength(initialNotifications.data.length);
});
