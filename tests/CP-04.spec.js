import { test, expect } from './qa-fixtures.js';

test('CP-04 - Solicitar una cotización desde el catálogo', async ({ page, qa }) => {
  const patient = await qa.createPatient();
  const template = await qa.createTemplate();
  await qa.login(page, patient);
  await page.goto('/paciente/catalogo');
  const card = page.locator('.card').filter({ hasText: template.nombre });
  await card.getByRole('button', { name: 'Ver Detalles' }).click();
  await page.getByRole('button', { name: 'Generar Cotización' }).click();
  await expect(page.getByText(`Cotización solicitada para ${template.nombre}.`, { exact: false })).toBeVisible();
  await expect.poll(async () => {
    const { data, error } = await qa.db.from('cotizaciones').select('*').eq('pacienteId', patient.id);
    if (error) throw error;
    return data.length;
  }).toBe(1);
  const { data: quotes, error } = await qa.db.from('cotizaciones').select('*').eq('pacienteId', patient.id);
  if (error) throw error;
  expect(quotes[0]).toMatchObject({ plantillaId: template.id, planNombre: template.nombre, estado: 'Pendiente' });
  expect(Number(quotes[0].precio)).toBe(49.99);
  expect(Math.abs(new Date(quotes[0].fechaExpiracion) - new Date(quotes[0].fecha) - 168 * 3600000)).toBeLessThan(10000);
  const notifications = await qa.db.from('notificaciones').select('tipo,pacienteId').eq('pacienteId', patient.id).eq('tipo', 'cotizacion_creada');
  if (notifications.error) throw notifications.error;
  expect(notifications.data).toHaveLength(1);
});
