import { test, expect } from './qa-fixtures.js';

test('CP-05 - Excluir del catálogo una plantilla inactiva', async ({ page, qa }) => {
  const activeWeightLoss = await qa.db.from('plantillas').select('id').eq('objetivo', 'bajar').eq('estado', 'activo');
  if (activeWeightLoss.error) throw activeWeightLoss.error;
  expect(activeWeightLoss.data).toHaveLength(0);
  const patient = await qa.createPatient();
  await qa.createTemplate();
  await qa.createTemplate({ nombre: 'Plan Oculto', objetivo: 'bajar', estado: 'inactivo' });
  await qa.login(page, patient);
  await page.goto('/paciente/catalogo');
  await expect(page.getByText('Plan Balance 2000')).toBeVisible();
  await expect(page.getByText('Plan Oculto')).toHaveCount(0);
  await page.getByRole('button', { name: 'Pérdida de Peso' }).click();
  await expect(page.getByText('No hay planes disponibles para esta categoría actualmente.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ver Detalles' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Generar Cotización' })).toHaveCount(0);
});
