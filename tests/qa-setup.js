import { loadEnv } from 'vite';

export function qaConfig() {
  const env = loadEnv('development', process.cwd(), '');
  const appUrl = env.VITE_SUPABASE_URL;
  const expectedUrl = env.QA_SUPABASE_URL;

  if (!appUrl || !env.VITE_SUPABASE_PUBLISHABLE_KEY || !expectedUrl || !env.QA_SERVICE_ROLE_KEY) {
    throw new Error('Falta la configuración de Supabase QA. Consulta CONTEXTO_PROYECTO.md.');
  }
  let app;
  let expected;
  try {
    app = new URL(appUrl);
    expected = new URL(expectedUrl);
  } catch {
    throw new Error('Las URL de Supabase QA deben ser válidas.');
  }
  if (app.href !== expected.href || app.protocol !== 'http:' ||
      !['localhost', '127.0.0.1', '[::1]'].includes(app.hostname) || !app.port || app.port === '5173') {
    throw new Error('La aplicación no apunta al proyecto Supabase QA indicado.');
  }
  if (env.QA_ISOLATION_CONFIRMED !== 'true') {
    throw new Error('Confirma el aislamiento de Supabase QA antes de ejecutar las pruebas.');
  }
  if (app.username || app.password || app.search || app.hash || app.pathname !== '/') {
    throw new Error('La URL de Supabase QA debe ser la raíz del proyecto.');
  }
  const publicKey = env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const key = env.QA_SERVICE_ROLE_KEY;
  if (publicKey === key || !isKeyForRole(publicKey, 'anon') || !isKeyForRole(key, 'service_role')) {
    throw new Error('Comprueba que las claves pública y privilegiada sean distintas y del tipo correcto.');
  }
  if (Object.entries(env).some(([name, value]) => name.startsWith('VITE_') && isKeyForRole(value, 'service_role'))) {
    throw new Error('Hay una clave privilegiada en las variables públicas de Vite.');
  }
  return { url: app.origin, key, publicKey };
}

function isKeyForRole(value, role) {
  if (value.startsWith(role === 'anon' ? 'sb_publishable_' : 'sb_secret_')) return true;
  try {
    return JSON.parse(Buffer.from(value.split('.')[1], 'base64url')).role === role;
  } catch {
    return false;
  }
}

export default async function setup() {
  const { url, key, publicKey } = qaConfig();
  for (const [credential, privileged] of [[publicKey, false], [key, true]]) {
    const headers = { apikey: credential, Authorization: `Bearer ${credential}` };
    const options = { headers, redirect: 'error', signal: AbortSignal.timeout(10000) };
    const access = await fetch(`${url}/auth/v1/admin/users?page=1&per_page=1`, options);
    await access.body?.cancel();
    if (privileged ? access.status !== 200 : ![401, 403].includes(access.status)) {
      throw new Error('Supabase local no confirmó los permisos esperados de las claves.');
    }
    const data = await fetch(`${url}/rest/v1/pacientes?select=id&limit=0`, options);
    await data.body?.cancel();
    if (!data.ok) throw new Error(`La API de datos local devolvió HTTP ${data.status}.`);
  }
}
