import { test, expect } from './qa-fixtures.js';
import { readFile } from 'node:fs/promises';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

test('CP-19 - Pagar una cotización y descargar el recibo', async ({ page, qa }, testInfo) => {
  const patient = await qa.createPatient();
  const template = await qa.createTemplate();
  const now = Date.now();
  const result = await qa.db.from('cotizaciones').insert({
    pacienteId: patient.id, plantillaId: template.id, planNombre: template.nombre,
    precio: 49.99, estado: 'Pendiente',
    fecha: new Date(now - 2 * 86400000).toISOString(),
    fechaExpiracion: new Date(now + 5 * 86400000).toISOString(),
  }).select().single();
  if (result.error) throw result.error;
  await qa.login(page, patient);
  await page.goto('/paciente/pagos');
  await page.getByRole('button', { name: 'Pagar Ahora' }).click();
  await expect(page.getByText('Resumen de Compra')).toBeVisible();
  await expect(page.getByText('Plan Nutricional: Plan Balance 2000')).toBeVisible();
  await page.getByRole('button', { name: 'Mostrar Tarjetas de Prueba (Simulador)' }).click();
  await page.getByText('Visa — Siempre aprobada').click();
  await expect(page.locator('[name="numero"]')).toHaveValue('4242 4242 4242 4242');
  await expect(page.locator('[name="expiracion"]')).toHaveValue('12/28');
  await expect(page.locator('[name="cvv"]')).toHaveValue('123');
  const simulation = await page.evaluate(async () => {
    const { procesarPagoSimulado } = await import('/src/lib/payments.js');
    return procesarPagoSimulado({
      numero: '4242 4242 4242 4242', expiracion: '12/28', cvv: '123', monto: 49.99,
    });
  });
  expect(simulation).toMatchObject({ aprobado: true, mensaje: 'Pago aprobado exitosamente.' });
  await page.getByRole('button', { name: 'Pagar $49.99' }).click();
  await expect(page.getByText('¡Pago procesado exitosamente!')).toBeVisible();
  await expect(page.getByText('Comprobante de Transacción')).toBeVisible();
  await expect(page.getByText('¡Pago Exitoso!')).toBeVisible();
  await expect(page.getByText('La transacción ha sido aprobada.')).toBeVisible();
  await qa.demoPause();
  const payments = await qa.db.from('pagos').select('*').eq('cotizacionId', result.data.id);
  if (payments.error) throw payments.error;
  expect(payments.data).toHaveLength(1);
  expect(payments.data[0].estado).toBe('Pagado');
  const quote = await qa.db.from('cotizaciones').select('estado').eq('id', result.data.id).single();
  if (quote.error) throw quote.error;
  expect(quote.data.estado).toBe('Pagada');
  await expect(page.locator('#receipt-content')).toContainText(payments.data[0].referencia);
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar PDF' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe(`Recibo_GreenBite_${payments.data[0].referencia}.pdf`);
  await download.saveAs(testInfo.outputPath(download.suggestedFilename()));
  await testInfo.attach('Recibo de pago', { path: testInfo.outputPath(download.suggestedFilename()), contentType: 'application/pdf' });
  const pdfBytes = new Uint8Array(await readFile(testInfo.outputPath(download.suggestedFilename())));
  const pdfTask = getDocument({ data: pdfBytes, useSystemFonts: true });
  const pdf = await pdfTask.promise;
  const pageText = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const pdfPage = await pdf.getPage(pageNumber);
    const content = await pdfPage.getTextContent();
    pageText.push(content.items.map(item => item.str).join(' '));
  }
  const text = pageText.join(' ');
  expect(text).toContain(payments.data[0].referencia);
  expect(text).toContain(template.nombre);
  expect(text).toContain('49.99');
  expect(text).toContain('4242');
  await pdfTask.destroy();

  await page.getByRole('button', { name: 'Cerrar', exact: true }).click();
  const paymentRow = page.locator('tr').filter({ hasText: payments.data[0].referencia });
  await expect(paymentRow).toBeVisible();
  await paymentRow.getByRole('button', { name: 'Ver Recibo' }).click();
  await expect(page.locator('#receipt-content')).toContainText(payments.data[0].referencia);
  await expect(page.locator('#receipt-content')).toContainText(template.nombre);
  await expect(page.locator('#receipt-content')).toContainText('49.99');
  await expect(page.locator('#receipt-content')).toContainText('4242');
  await qa.demoPause();
  await page.getByRole('button', { name: 'Cerrar', exact: true }).click();
  await page.getByRole('button', { name: /Cotizaciones Pendientes/ }).click();
  await expect(page.getByRole('button', { name: 'Pagar Ahora' })).toHaveCount(0);
});
