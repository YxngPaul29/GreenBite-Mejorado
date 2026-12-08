import { test, expect } from './qa-fixtures.js';

test('CP-21 - Consultar una cotización vencida', async ({ page, qa }) => {
  const patient = await qa.createPatient();
  const template = await qa.createTemplate();
  const result = await qa.db.from('cotizaciones').insert({
    pacienteId: patient.id, plantillaId: template.id, planNombre: template.nombre,
    precio: 49.99, estado: 'Pendiente',
    fecha: '2026-12-01T09:00:00-05:00',
    fechaExpiracion: '2026-12-08T09:00:00-05:00',
  }).select().single();
  if (result.error) throw result.error;
  await page.clock.setFixedTime(new Date('2026-12-08T09:01:00-05:00'));
  let downloads = 0;
  page.on('download', () => { downloads += 1; });
  await qa.login(page, patient);
  await page.goto('/paciente/pagos');
  await expect(page.getByRole('button', { name: 'Cotizaciones Pendientes (0)' })).toBeVisible();
  await expect(page.getByText('No hay cotizaciones pendientes')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pagar Ahora' })).toHaveCount(0);
  await expect(page.getByText('Completar Pago Seguro')).toHaveCount(0);
  await expect(page.getByText('Comprobante de Transacción')).toHaveCount(0);
  expect(downloads).toBe(0);
  await expect.poll(async () => {
    const { data, error } = await qa.db.from('cotizaciones').select('estado').eq('id', result.data.id).single();
    if (error) throw error;
    return data.estado;
  }).toBe('Expirada');
  const payments = await qa.db.from('pagos').select('id').eq('cotizacionId', result.data.id);
  if (payments.error) throw payments.error;
  expect(payments.data).toHaveLength(0);
  await page.getByRole('button', { name: 'Historial de Pagos' }).click();
  await expect(page.getByRole('button', { name: 'Ver Recibo' })).toHaveCount(0);
  await expect(page.getByText('Sin historial de pagos')).toBeVisible();
});
