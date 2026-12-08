import { test, expect } from './qa-fixtures.js';

test('CP-18 - Consultar una comida sin contenido', async ({ page, qa }) => {
  const patient = await qa.createPatient();
  const plan = await qa.db.from('planes').insert({
    pacienteId: patient.id, nombre: 'Plan semanal QA', estado: 'Activo',
    semana: { Lunes: { desayuno: 'Avena con frutas', cena: '' } },
  });
  if (plan.error) throw plan.error;
  await qa.login(page, patient);
  await page.goto('/paciente/dietas');
  await page.getByRole('button', { name: 'Lunes' }).click();
  await expect(page.getByText('Avena con frutas')).toBeVisible();
  await expect(page.locator('.card').filter({ hasText: 'Avena con frutas' }).locator('button')).toHaveCount(1);
  await expect(page.getByText('Avena con frutas')).toHaveCSS('text-decoration-line', 'none');
  await expect(page.getByRole('heading', { name: 'Cena', exact: true })).toHaveCount(0);
  await expect(page.getByText('0 de 5 comidas (0%)')).toBeVisible();
  const marks = await qa.db.from('cumplimiento').select('id').eq('pacienteId', patient.id).eq('dia', 'Lunes').eq('comidaId', 'cena');
  if (marks.error) throw marks.error;
  expect(marks.data).toHaveLength(0);
});
