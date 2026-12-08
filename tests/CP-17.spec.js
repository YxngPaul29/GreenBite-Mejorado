import { test, expect } from './qa-fixtures.js';

test('CP-17 - Consultar Mis Dietas sin plan activo', async ({ page, qa }) => {
  const patient = await qa.createPatient();
  await qa.login(page, patient);
  const response = page.waitForResponse(response =>
    response.url().includes('/rest/v1/planes') && response.request().method() === 'GET'
  );
  await page.goto('/paciente/dietas');
  expect([200, 406]).toContain((await response).status());
  await expect(page.getByText('Sin plan nutricional activo')).toBeVisible();
  await expect(page.getByText('Actualmente no tienes ningún plan asignado o activo.', { exact: false })).toBeVisible();
  await qa.demoPause();
  await expect(page.getByText('Cumplimiento del', { exact: false })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Lunes' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Explorar Catálogo' }).click();
  await expect(page).toHaveURL(/\/paciente\/catalogo$/);
});
