import { test, expect } from './qa-fixtures.js';

test('CP-06 - Gestionar el rechazo de una cotización', async ({ page, qa }) => {
  const patient = await qa.createPatient();
  const template = await qa.createTemplate();
  await qa.login(page, patient);
  await page.route('**/rest/v1/rpc/solicitar_cotizacion*', async route => {
    if (route.request().method() === 'POST') {
      await route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ message: 'Inserción QA rechazada' }) });
    } else {
      await route.fallback();
    }
  });
  await page.goto('/paciente/catalogo');
  await page.locator('.card').filter({ hasText: template.nombre }).getByRole('button', { name: 'Ver Detalles' }).click();
  await page.getByRole('button', { name: 'Generar Cotización' }).click();
  await expect(page.getByText('Inserción QA rechazada')).toBeVisible();
  await expect(page.getByText('Cotización solicitada para', { exact: false })).toHaveCount(0);
  for (const table of ['cotizaciones', 'notificaciones']) {
    const { data, error } = await qa.db.from(table).select('id').eq('pacienteId', patient.id);
    if (error) throw error;
    expect(data).toHaveLength(0);
  }
});
