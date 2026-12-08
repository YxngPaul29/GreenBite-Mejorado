import { test, expect } from './qa-fixtures.js';

test('CP-20 - Rechazar un pago y conservar la cotización', async ({ page, qa }) => {
  const patient = await qa.createPatient();
  const template = await qa.createTemplate();
  const result = await qa.db.from('cotizaciones').insert({
    pacienteId: patient.id, plantillaId: template.id, planNombre: template.nombre,
    precio: 49.99, estado: 'Pendiente', fechaExpiracion: new Date(Date.now() + 86400000).toISOString(),
  }).select().single();
  if (result.error) throw result.error;
  let downloads = 0;
  page.on('download', () => { downloads += 1; });
  await qa.login(page, patient);
  await page.goto('/paciente/pagos');
  await page.getByRole('button', { name: 'Pagar Ahora' }).click();
  await page.getByRole('button', { name: 'Mostrar Tarjetas de Prueba (Simulador)' }).click();
  await page.getByText('Visa — Siempre rechazada').click();
  await expect(page.locator('[name="numero"]')).toHaveValue('4000 0000 0000 0002');
  await expect(page.locator('[name="expiracion"]')).toHaveValue('03/29');
  await expect(page.locator('[name="cvv"]')).toHaveValue('789');
  await page.getByRole('button', { name: 'Pagar $49.99' }).click();
  await expect(page.getByText('Tarjeta rechazada por el banco emisor.')).toBeVisible();
  await expect(page.getByText('Completar Pago Seguro')).toBeVisible();
  await qa.demoPause();
  await expect(page.getByText('Comprobante de Transacción')).toHaveCount(0);
  expect(downloads).toBe(0);
  const quote = await qa.db.from('cotizaciones').select('estado').eq('id', result.data.id).single();
  if (quote.error) throw quote.error;
  expect(quote.data.estado).toBe('Pendiente');
  const payments = await qa.db.from('pagos').select('id').eq('cotizacionId', result.data.id);
  if (payments.error) throw payments.error;
  expect(payments.data).toHaveLength(0);
  const modal = page.locator('.card').filter({ has: page.getByRole('heading', { name: 'Completar Pago Seguro' }) });
  await modal.getByRole('button', { name: '×' }).click();
  await expect(page.getByRole('button', { name: 'Pagar Ahora' })).toBeVisible();
  await page.getByRole('button', { name: 'Historial de Pagos' }).click();
  await expect(page.getByText('Sin historial de pagos')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ver Recibo' })).toHaveCount(0);
});
