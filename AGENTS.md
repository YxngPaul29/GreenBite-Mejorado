# Instrucciones para trabajar en GreenBite

## Antes de empezar

- Trabaja en el repositorio `Replik505/GreenBite-Mejorado`, rama `pruebas`.
- Comprueba la rama con `git branch --show-current` y los cambios locales con `git status --short --branch`. Si el trabajo está abierto en otra rama, indícalo antes de editar. Conserva los cambios que ya tenga el usuario.
- Lee `CONTEXTO_PROYECTO.md` y `PROGRESO_QA.md`. Para trabajar en un CP, consulta también su ficha en `CASOS_DE_PRUEBA.md`.
- La referencia funcional es `GreenBite - Casos de uso y pruebas revisados 2.0.docx`. Conserva los identificadores CP-01 a CP-21. Si el código contradice un resultado esperado, registra la diferencia antes de cambiar el criterio.
- La aplicación activa está en `src/`. Excluye `legacy/` del trabajo de QA.

## Alcance de cada tarea

- Si la petición es de lectura, limita el trabajo al análisis. Si se pide implementar, modifica los archivos necesarios para esa tarea.
- Distingue los cambios en la aplicación de los cambios en las pruebas. Si un defecto de la aplicación bloquea un caso y la tarea solo cubre el test, identifica el defecto y el archivo afectado.
- Haz commits, push o despliegues únicamente cuando el usuario lo solicite.

## Entorno de pruebas

- Ejecuta Playwright contra React y Vite en `http://localhost:5173`, con una instancia de Supabase QA local y aislada. Comprueba el commit, la URL local de la aplicación y el destino efectivo de Supabase antes de preparar datos.
- Si el aislamiento o alguno de los destinos es desconocido, continúa con el análisis estático. La página de pagos puede actualizar cotizaciones vencidas al abrirse, incluso de otros pacientes.
- Usa cuentas y datos sintéticos. Prepara el estado inicial de cada caso y de cada reintento. Limita la limpieza a los registros de esa ejecución.
- Mantén las contraseñas fuera del repositorio. Usa en el navegador solo la clave pública de Supabase. Cualquier credencial privilegiada para preparar o verificar datos pertenece al proceso de QA.

## Playwright y evidencias

- Nombra los casos como `tests/CP-XX.spec.js` e incluye el identificador y el escenario en el título del test.
- Usa rutas relativas a `baseURL`, por ejemplo `page.goto('/login')`.
- Comprueba los resultados que pide el documento. Cuando el caso exige persistencia, verifica también el dato después de volver a abrir la vista o mediante una consulta de lectura en QA.
- Para un rechazo esperado, verifica el error y que no ocurrió la operación prohibida. Un caso de tipo «Fallido» puede obtener PASS si la aplicación rechaza la operación correctamente.
- Después de una ejecución, registra en `PROGRESO_QA.md` el CP, el commit, el entorno, el navegador, el resultado y la evidencia. Otorga PASS únicamente si se comprobaron todos los criterios del caso.
