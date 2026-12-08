import { randomBytes, randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { test as base, expect } from '@playwright/test';
import { loadEnv } from 'vite';
import { qaConfig } from './qa-setup.js';

export const test = base.extend({
  qa: async ({ context, page }, use, testInfo) => {
    const { url, key } = qaConfig();
    const db = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => fetch(input, { ...init, redirect: 'error' }) },
    });
    const patients = [];
    const templates = [];
    const createdResponses = [];
    const pageErrors = new Set();
    const password = randomBytes(18).toString('base64url');
    const demoPause = async () => {
      if (testInfo.project.metadata.demonstration) {
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
    };

    if (testInfo.project.metadata.demonstration) {
      const session = await context.newCDPSession(page);
      const { windowId } = await session.send('Browser.getWindowForTarget');
      await session.send('Browser.setWindowBounds', {
        windowId,
        bounds: { left: 0, top: 0, width: 1920, height: 1080, windowState: 'normal' },
      });
      const { bounds } = await session.send('Browser.getWindowBounds', { windowId });
      const viewport = page.viewportSize();
      if (bounds.width !== 1920 || bounds.height !== 1080 ||
          viewport?.width !== 1920 || viewport?.height !== 1080) {
        throw new Error('No se pudo configurar la ventana y el área de video a 1920 × 1080.');
      }
      await session.detach();
    }

    context.on('weberror', event => {
      const error = event.error();
      pageErrors.add(error.stack || error.message);
    });
    await context.route('**/*', async route => {
      const destination = new URL(route.request().url());
      if (destination.origin === 'http://localhost:5173' || destination.origin === url) {
        await route.continue();
      } else {
        await route.abort();
      }
    });

    context.on('response', response => {
      const destination = new URL(response.url());
      const table = destination.pathname.split('/').pop();
      if (destination.origin !== url || response.request().method() !== 'POST' ||
          !response.ok() || !['pacientes', 'plantillas'].includes(table)) return;
      createdResponses.push(response.json().then(rows => {
        for (const row of Array.isArray(rows) ? rows : [rows]) {
          if (row?.id) (table === 'pacientes' ? patients : templates).push(row.id);
        }
      }));
    });

    async function createPatient(overrides = {}) {
      const patient = {
        nombre: 'Paciente QA',
        email: `qa-${randomUUID()}@example.test`,
        password,
        edad: 30,
        sexo: 'M',
        peso: 80,
        altura: 180,
        objetivo: 'sana',
        nivelActividad: 'moderado',
        estado: 'Activo',
        mustChangePassword: false,
        rol: 'paciente',
        ...overrides,
      };
      const { data, error } = await db.from('pacientes').insert(patient).select().single();
      if (error) throw error;
      patients.push(data.id);
      return data;
    }

    async function login(page, patient) {
      await page.goto('/login');
      await page.locator('input[name="email"]').fill(patient.email);
      await page.locator('input[name="password"]').fill(password);
      await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
      await expect(page).toHaveURL(/\/paciente$/);
    }

    async function loginAdmin(page) {
      const env = loadEnv('development', process.cwd(), '');
      if (!env.QA_ADMIN_EMAIL || !env.QA_ADMIN_PASSWORD) {
        throw new Error('Configura QA_ADMIN_EMAIL y QA_ADMIN_PASSWORD para los casos de administrador.');
      }
      await page.goto('/login');
      await page.locator('input[name="email"]').fill(env.QA_ADMIN_EMAIL);
      await page.locator('input[name="password"]').fill(env.QA_ADMIN_PASSWORD);
      await page.locator('select[name="tipo"]').selectOption('nutricionista');
      await page.getByRole('button', { name: 'Ingresar', exact: true }).click();
      await expect(page).toHaveURL(/\/admin$/);
      const session = await page.evaluate(() => JSON.parse(localStorage.getItem('gb_current_user')));
      expect(session).toMatchObject({ email: env.QA_ADMIN_EMAIL, rol: 'admin' });
    }

    async function createTemplate(overrides = {}) {
      const template = {
        nombre: 'Plan Balance 2000',
        objetivo: 'sana',
        desc: 'Plan de prueba',
        prot: 30,
        carb: 40,
        gras: 30,
        calorias: 2000,
        duracion: 30,
        precio: 49.99,
        estado: 'activo',
        ...overrides,
      };
      const { data, error } = await db.from('plantillas').insert(template).select().single();
      if (error) throw error;
      templates.push(data.id);
      return data;
    }

    async function reserve(table, field, value) {
      const { data, error } = await db.from(table).select('id').eq(field, value);
      if (error) throw error;
      if (data.length) throw new Error(`El dato QA ${value} ya existe. Usa una base aislada para la ejecución.`);
    }

    try {
      await use({
        db, createPatient, createTemplate, login, loginAdmin, password, demoPause,
        reserveEmail: value => reserve('pacientes', 'email', value),
        reserveTemplate: value => reserve('plantillas', 'nombre', value),
      });
    } finally {
      await demoPause();
      if (pageErrors.size) {
        await testInfo.attach('Errores de la aplicación', {
          body: [...pageErrors].join('\n\n'), contentType: 'text/plain',
        });
      }
      const responses = await Promise.allSettled(createdResponses);
      const cleanupErrors = responses.filter(result => result.status === 'rejected').map(result => result.reason);
      for (const id of new Set(patients)) {
        for (const table of ['pagos', 'cotizaciones', 'notificaciones', 'cumplimiento', 'planes', 'peso_historial']) {
          const { error } = await db.from(table).delete().eq('pacienteId', id);
          if (error) cleanupErrors.push(error);
        }
        const { error } = await db.from('pacientes').delete().eq('id', id);
        if (error) cleanupErrors.push(error);
      }
      for (const id of new Set(templates)) {
        const { error } = await db.from('plantillas').delete().eq('id', id);
        if (error) cleanupErrors.push(error);
      }
      if (cleanupErrors.length) throw new AggregateError(cleanupErrors, 'Falló la limpieza de datos QA.');
    }
  },
});

export { expect };
