# Contexto del proyecto GreenBite

GreenBite es una aplicación de gestión nutricional. Los pacientes gestionan su perfil, consultan planes, marcan comidas y realizan pagos simulados. El administrador gestiona pacientes, plantillas y asignaciones.

## Referencias

- Repositorio: https://github.com/Replik505/GreenBite-Mejorado
- Rama de trabajo: `pruebas`
- Commit de la revisión inicial: `6817e8e85d4da88ef87d9945a2174faf5cd3da80`
- Documento funcional: `GreenBite - Casos de uso y pruebas revisados 2.0.docx`
- Alcance académico: 7 casos de uso y 21 casos de prueba
- Objetivo de QA: ejecutar Playwright contra Vite en `http://localhost:5173`, con Supabase local aislado y un reporte HTML conjunto con videos.

## Dónde está cada parte

| Ubicación | Función |
|---|---|
| `src/App.jsx` | Define las rutas públicas, de paciente y de administrador. |
| `src/pages/paciente/` | Perfil, catálogo, dietas, pagos y panel del paciente. |
| `src/pages/admin/` | Gestión de pacientes, plantillas, asignaciones y cotizaciones. |
| `src/lib/supabase.js` | Crea el cliente Supabase que usa el navegador. |
| `src/lib/storage.js` | Lee y escribe pacientes, historial de peso, planes, cumplimiento, cotizaciones, pagos y notificaciones. |
| `src/lib/AuthContext.jsx` | Gestiona el acceso y la sesión de la aplicación. |
| `src/lib/payments.js` | Simula aprobaciones y rechazos de tarjetas de prueba. |
| `package.json` | Define los comandos de Vite y las dependencias, incluido `@playwright/test`. |
| `playwright.config.js` y `tests/` | Configuración y casos Playwright. |
| `tests_automatizados/` | Pruebas históricas de Selenium/pytest y su reporte local. |

## Estado técnico

La aplicación usa React, Vite, React Router y Supabase. El cliente lee la URL y la clave pública desde variables de entorno. En el commit inicial estaban fijadas al proyecto compartido con producción.

Playwright inicia Vite en `localhost:5173` y usa Chromium. Genera un reporte HTML, videos, capturas y trazas en carpetas identificadas por ejecución. El comando es `npm run test:e2e`.

Hay lecturas asíncronas que algunas pantallas tratan como listas u objetos ya cargados. Esto afecta al catálogo, plantillas, pacientes, asignación, dietas y pagos. Algunas escrituras también muestran éxito antes de que Supabase confirme el resultado.

## Configuración local para QA

| Ajuste | Uso |
|---|---|
| `VITE_SUPABASE_URL` | URL de la instancia local aislada que usará la aplicación. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Clave pública de esa instancia. |
| `QA_SUPABASE_URL` | La misma URL local, comprobada por Playwright. |
| `QA_SERVICE_ROLE_KEY` | Credencial privilegiada de esa instancia, usada solo por el proceso de QA. |
| `QA_ISOLATION_CONFIRMED` | `true` únicamente cuando se haya comprobado que la instancia local está aislada. |
| `QA_ADMIN_EMAIL` y `QA_ADMIN_PASSWORD` | Credenciales del administrador para los casos que lo necesitan. |

Usa `.env.example` como plantilla para `.env.local`, que Git ignora. En la CLI 3.5, `PUBLISHABLE_KEY` corresponde a la variable pública y `SECRET_KEY` a `QA_SERVICE_ROLE_KEY`. Esta última también admite el JWT local de rol `service_role`. Playwright comprueba ambos permisos mediante lecturas de la API antes de preparar datos. El acceso de la aplicación usa `AuthContext.jsx` y la sesión `gb_current_user`. Los pacientes se autentican con la tabla `pacientes`. El administrador se valida con las constantes del cliente.

En el equipo Windows de QA, la API escucha en el puerto 54321, Studio en el 54323 y PostgreSQL en el 54322. La red Docker del proyecto se llama `greenbite-qa-loopback`. Docker Desktop publica también en interfaces externas. La regla activa de Windows `GreenBite-QA-LocalOnly` bloquea el tráfico TCP entrante de direcciones ajenas a loopback en los puertos 54321, 54322, 54323, 54324 y 54327. Comprueba la regla cuando cambie la red o el equipo antes de confirmar el aislamiento. La base es de uso exclusivo de QA, ya que la página de pagos revisa cotizaciones de todos los pacientes.

## Orden de trabajo

1. Para volver a iniciar esta instancia, usa `npx supabase start --network-id greenbite-qa-loopback`. Comprueba que sigue usando el volumen de GreenBite y que los puertos siguen restringidos.
2. En la CLI 3.5 del proyecto, `npx supabase migration up` aplica las migraciones al stack local por defecto. La migración `20261207000100_greenbite_qa.sql` conserva las ocho tablas ya existentes. El esquema sin RLS está destinado exclusivamente a este entorno.
3. Ejecuta el piloto con `npm run test:e2e -- tests/CP-01.spec.js --reporter=line`. Para la suite completa usa `npm run test:e2e`. Las pruebas preparan los datos por caso y la limpieza usa los identificadores de los registros creados.
4. El informe de cada suite está en `playwright-report/<ejecución>/index.html`. Abre los adjuntos con `npx playwright show-report playwright-report/<ejecución> --host localhost`. Consulta los resultados verificados en `PROGRESO_QA.md`.

Las migraciones `20261208000100_pago_atomico.sql`, `20261208000200_plan_atomico.sql` y `20261208000300_cotizacion_atomica.sql` definen funciones que usa la aplicación para confirmar las operaciones de pagos, asignaciones y cotizaciones. Se aplicaron a QA local y forman parte de la configuración necesaria de la aplicación en cualquier otro entorno. Antes de utilizarlas fuera de QA deben revisarse los permisos y las políticas de ese entorno.

Para grabar una presentación académica, `npm run test:demo` ejecuta los 21 casos secuencialmente en Chromium visible con `slowMo` de 2000 ms y video de 1920 × 1080. El comando conserva el mismo preflight y las mismas aserciones de QA. Cada ejecución escribe resultados y un reporte nuevos con el prefijo `DEMONSTRACION_QA-`, seguido por un identificador único. Para probar un caso específico, por ejemplo el piloto, usa `npm run test:demo -- tests/CP-01.spec.js`. Algunas pausas de tres segundos solo se aplican durante la demostración para permitir la lectura de resultados.
