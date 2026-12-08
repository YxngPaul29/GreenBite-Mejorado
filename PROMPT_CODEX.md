# Primer encargo de trabajo en GreenBite

Lee `AGENTS.md`, `CONTEXTO_PROYECTO.md`, `PROGRESO_QA.md` y las fichas CP-01 a CP-03 de `CASOS_DE_PRUEBA.md`.

Quiero preparar la primera ejecución de Playwright contra un Vercel Preview de GreenBite con Supabase QA aislado. Empieza con una revisión en modo lectura de mi copia actual.

1. Comprueba repositorio, rama, commit y cambios locales. La rama de trabajo es `pruebas`. Conserva mis cambios.
2. Contrasta `src/lib/supabase.js`, `vercel.json`, `package.json`, `playwright.config.js` y los scripts CP existentes con el contexto documentado. Si mi copia ya contiene una mejora, indícala para evitar repetir trabajo.
3. Identifica qué configuración puede comprobarse en el código y qué valores faltan para verificar el Preview y su conexión efectiva a Supabase QA. Pide únicamente referencias o nombres de variables que necesites. No solicites contraseñas ni claves privadas en el chat.
4. Revisa CP-01, CP-02 y CP-03. Para cada uno, enumera la precondición de datos, la acción y las aserciones que faltan según el documento 2.0.
5. Devuélveme la rama y el SHA revisados, los bloqueos concretos y una primera tarea de implementación con los archivos que habría que cambiar.

Para este primer encargo, no edites archivos, no ejecutes pruebas, no abras Pagos y no hagas commits, push ni despliegues.