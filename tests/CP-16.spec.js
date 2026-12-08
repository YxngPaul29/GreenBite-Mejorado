import { test, expect } from './qa-fixtures.js';

test('CP-16 - Marcar dos comidas y comprobar el avance', async ({ page, qa }) => {
  const patient = await qa.createPatient();
  const plan = await qa.db.from('planes').insert({
    pacienteId: patient.id, nombre: 'Plan semanal QA', estado: 'Activo',
    semana: { Lunes: { desayuno: 'Avena con frutas', almuerzo: 'Pollo con arroz', cena: '' } },
  });
  if (plan.error) throw plan.error;
  await qa.login(page, patient);
  await page.goto('/paciente/dietas');
  await page.getByRole('button', { name: 'Lunes' }).click();
  await expect(page.getByText('0 de 5 comidas (0%)')).toBeVisible();
  const breakfast = page.locator('.card').filter({ hasText: 'Avena con frutas' });
  const lunch = page.locator('.card').filter({ hasText: 'Pollo con arroz' });
  await breakfast.locator('button').click();
  await expect(page.getByText('1 de 5 comidas (20%)')).toBeVisible();
  await qa.demoPause();
  await lunch.locator('button').click();
  await expect(page.getByText('2 de 5 comidas (40%)')).toBeVisible();
  await qa.demoPause();
  await expect(breakfast.getByText('Avena con frutas')).toHaveCSS('text-decoration-line', 'line-through');
  await expect(lunch.getByText('Pollo con arroz')).toHaveCSS('text-decoration-line', 'line-through');
  await page.reload();
  await page.getByRole('button', { name: 'Lunes' }).click();
  await expect(page.getByText('2 de 5 comidas (40%)')).toBeVisible();
  await expect(breakfast.getByText('Avena con frutas')).toHaveCSS('text-decoration-line', 'line-through');
  await expect(lunch.getByText('Pollo con arroz')).toHaveCSS('text-decoration-line', 'line-through');
  const marks = await qa.db.from('cumplimiento').select('comidaId,completado').eq('pacienteId', patient.id).eq('dia', 'Lunes');
  if (marks.error) throw marks.error;
  expect(marks.data).toEqual(expect.arrayContaining([
    { comidaId: 'desayuno', completado: true },
    { comidaId: 'almuerzo', completado: true },
  ]));
  expect(marks.data).toHaveLength(2);
  await page.goto('/paciente');
  await expect(page.locator('.card').filter({ hasText: 'Cumplimiento Semanal' })).toContainText('6%');
});
