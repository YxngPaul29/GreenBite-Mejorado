import { test, expect } from './qa-fixtures.js';

test('CP-01 - Actualizar peso y altura y comprobar el IMC', async ({ page, qa }) => {
  const patient = await qa.createPatient();
  const initial = await qa.db.from('peso_historial').insert({
    pacienteId: patient.id,
    peso: 80,
  }).select().single();
  if (initial.error) throw initial.error;

  await qa.login(page, patient);
  await page.goto('/paciente/perfil');
  await page.locator('input[name="peso"]').fill('70');
  await page.locator('input[name="altura"]').fill('175');
  await expect(page.getByText('22.9', { exact: true })).toBeVisible();
  await expect(page.getByText('Normal', { exact: true })).toBeVisible();
  await qa.demoPause();
  await page.getByRole('button', { name: 'Guardar Cambios' }).click();
  await expect(page.getByText('Perfil actualizado correctamente')).toBeVisible();

  await expect.poll(async () => {
    const { data, error } = await qa.db.from('peso_historial').select('id,peso').eq('pacienteId', patient.id);
    if (error) throw error;
    return data.filter(row => row.id !== initial.data.id && Number(row.peso) === 70).length;
  }).toBe(1);
  const { data, error } = await qa.db.from('pacientes').select('peso,altura').eq('id', patient.id).single();
  if (error) throw error;
  expect(Number(data.peso)).toBe(70);
  expect(Number(data.altura)).toBe(175);

  await page.reload();
  await expect(page.locator('input[name="peso"]')).toHaveValue('70');
  await expect(page.locator('input[name="altura"]')).toHaveValue('175');
  await page.goto('/paciente');
  await expect(page.getByText('Evolución de Peso', { exact: true })).toBeVisible();
  await expect(page.locator('.recharts-line .recharts-dot')).toHaveCount(2);
});
