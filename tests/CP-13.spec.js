import { test, expect } from './qa-fixtures.js';

test('CP-13 - Asignar un plan semanal a un paciente', async ({ page, qa }) => {
  const patient = await qa.createPatient({ nombre: 'Carlos Méndez' });
  const previous = await qa.db.from('planes').insert({ pacienteId: patient.id, nombre: 'Plan anterior', estado: 'Activo', semana: {} }).select().single();
  if (previous.error) throw previous.error;
  await qa.loginAdmin(page);
  await page.goto('/admin/asignar');
  await page.locator('.form-group').filter({ hasText: 'Paciente Destino' }).locator('select').selectOption(patient.id);
  await page.locator('.form-group').filter({ hasText: 'Nombre del Plan' }).locator('input').fill('Plan Semanal Carlos');
  const meals = page.locator('textarea');
  await meals.nth(0).fill('Avena con frutas');
  await meals.nth(2).fill('Pollo con arroz');
  await meals.nth(4).fill('Sopa de verduras');
  await page.getByRole('button', { name: 'Guardar y Asignar Plan' }).click();
  await expect(page.getByText('Plan asignado exitosamente. El paciente ha sido notificado.')).toBeVisible();
  await expect(page).toHaveURL(/\/admin\/pacientes$/);
  const plans = await qa.db.from('planes').select('*').eq('pacienteId', patient.id);
  if (plans.error) throw plans.error;
  expect(plans.data).toHaveLength(2);
  expect(plans.data.find(plan => plan.id === previous.data.id).estado).toBe('Completado');
  const current = plans.data.find(plan => plan.nombre === 'Plan Semanal Carlos');
  expect(current.estado).toBe('Activo');
  expect(current.plantillaId).toBeNull();
  expect(current.semana.Lunes).toMatchObject({ desayuno: 'Avena con frutas', almuerzo: 'Pollo con arroz', cena: 'Sopa de verduras' });
  const notifications = await qa.db.from('notificaciones').select('tipo').eq('pacienteId', patient.id).eq('tipo', 'plan_asignado');
  if (notifications.error) throw notifications.error;
  expect(notifications.data).toHaveLength(1);
});
