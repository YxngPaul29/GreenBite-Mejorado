# Casos de prueba de GreenBite

Resumen operativo del documento `GreenBite - Casos de uso y pruebas revisados 2.0.docx`. El documento contiene los pasos completos. Los siguientes criterios sirven para escribir los tests y revisar sus aserciones. Los resultados reales se registran en `PROGRESO_QA.md`.

## CU-01 · Gestión del perfil de salud

- **CP-01 · Actualizar peso y altura.** Preparar un paciente con peso distinto de 70 kg y al menos una medición anterior. En `/paciente/perfil`, introducir 70 kg y 175 cm. Comprobar IMC 22.9 y categoría «Normal» antes de guardar. Verificar el aviso «Perfil actualizado correctamente», ambos valores al volver al perfil, una nueva medición de 70 kg en `peso_historial` y un nuevo punto en «Evolución de Peso».
- **CP-02 · Rechazar correo duplicado.** Preparar dos pacientes QA con correos distintos y anotar el correo del primero. Intentar asignarle el del segundo. Comprobar «Este correo electrónico ya está registrado por otro paciente.». El formulario conserva el valor introducido hasta recargar. Al volver, el primero conserva su correo original.
- **CP-03 · Rechazar contraseña actual incorrecta.** Usar un paciente con clave conocida y sin cambio obligatorio pendiente. Introducir una clave actual incorrecta y dos copias coincidentes de una clave nueva válida. El modal permanece abierto y muestra «La contraseña actual es incorrecta.». La clave anterior sigue funcionando y `mustChangePassword` conserva su valor.

## CU-02 · Consultar catálogo de planes

- **CP-04 · Solicitar cotización.** Preparar `Plan Balance 2000`, activo, a $49.99, sin cotización pendiente previa para ese paciente y plan. Solicitarlo. Verificar el aviso con el nombre del plan, una nueva cotización `Pendiente` por $49.99, vencimiento a 168 horas y la notificación `cotizacion_creada`.
- **CP-05 · Excluir plantilla inactiva.** Preparar `Plan Oculto` inactivo de objetivo `bajar` y `Plan Balance 2000` activo de objetivo `sana`. Dejar el objetivo `bajar` sin planes activos. En «Todos» debe aparecer el activo y quedar excluido el oculto. En «Pérdida de Peso» debe aparecer el mensaje de categoría vacía. El plan oculto carece de acceso a detalle y cotización.
- **CP-06 · Gestionar rechazo de una cotización.** Mantener el catálogo legible y preparar en QA un rechazo controlado de la inserción. Solicitar el plan y comprobar el mensaje real devuelto por el servicio, sin aviso de éxito. Los conteos de cotizaciones y notificaciones deben conservar sus valores iniciales.

## CU-03 · Gestionar plantillas

- **CP-07 · Crear plantilla válida.** Crear `Plantilla QA 100`, objetivo Saludable, descripción «Menú equilibrado de prueba», macros 30/40/30, 2000 kcal, 30 días y $49.99. Verificar «Plantilla creada exitosamente.», cierre del modal y tarjeta activa con los valores guardados.
- **CP-08 · Rechazar macros que suman 110 %.** Usar `Plantilla QA 110` con proteínas 40 %, carbohidratos 50 % y grasas 20 %. Comprobar «Error: Los macronutrientes suman 110%. Deben sumar exactamente 100%.». El modal conserva los datos y no se crea la plantilla.
- **CP-09 · Rechazar calorías vacías o menores al mínimo.** Mantener macros 30/40/30 y los demás campos válidos. Probar dos variantes en el formulario: calorías vacías y −500. Comprobar la validación nativa de campo obligatorio y de mínimo 500 respectivamente. El modal permanece abierto y ninguna variante inserta la plantilla.

## CU-04 · Gestionar pacientes

- **CP-10 · Crear paciente con contraseña temporal.** Usar Carlos Méndez, correo QA disponible, 35 años, masculino, 80 kg y 180 cm. Verificar el aviso de alta, una clave temporal de 10 caracteres, estado `Activo` y `mustChangePassword = true`. En el primer acceso debe exigirse el cambio de contraseña.
- **CP-11 · Rechazar alta con correo duplicado.** Preparar un paciente con `carlos.mendez@test.com` e intentar crear `Carlos Duplicado` con el mismo correo. Verificar «Este correo electrónico ya está registrado.», formulario abierto, ausencia de clave temporal y el mismo número de filas con ese correo.
- **CP-12 · Rechazar correo inválido.** Completar los demás campos e introducir `carlos@`. El campo de correo debe quedar inválido y el formulario abierto. No se genera clave temporal ni se crea paciente. La aserción debe admitir el idioma del navegador.

## CU-05 · Asignar dietas a pacientes

- **CP-13 · Asignar plan semanal.** Preparar a Carlos Méndez con un plan activo anterior. Asignar `Plan Semanal Carlos`, sin plantilla base. El lunes contiene desayuno «Avena con frutas», almuerzo «Pollo con arroz» y cena «Sopa de verduras». Dejar el resto vacío. Verificar aviso, navegación a `/admin/pacientes`, plan nuevo `Activo` con las tres comidas, plan anterior `Completado` y notificación `plan_asignado` del mismo paciente.
- **CP-14 · Rechazar semana vacía.** Seleccionar un paciente activo y usar el nombre `Plan Vacío`, con las 35 comidas vacías. Verificar «El plan está completamente vacío. Agrega al menos una comida.». La vista permanece en `/admin/asignar`. El plan anterior y las notificaciones se conservan.
- **CP-15 · Rechazar asignación sin paciente.** Dejar el paciente sin seleccionar. Usar el nombre `Plan de prueba` y «Avena con frutas» como desayuno del lunes. Verificar «Debes seleccionar un paciente.», permanencia en la vista y ausencia de plan y notificación nuevos.

## CU-06 · Consultar Mis Dietas

- **CP-16 · Marcar comidas y comprobar el avance.** Preparar un paciente con plan activo, desayuno y almuerzo del lunes, sin marcas previas, incluidas las de planes anteriores. Marcar ambas comidas sucesivamente. Verificar 0/5 → 1/5 → 2/5, equivalentes a 0 %, 20 % y 40 %. Ambas marcas y el texto tachado deben persistir. El panel semanal debe mostrar 6 % por 2 de 35.
- **CP-17 · Consultar sin plan activo.** Usar un paciente sin plan `Activo`. Después de terminar la carga debe permanecer «Sin plan nutricional activo», con la explicación correspondiente. Comprobar ausencia de botones de comidas y barra diaria. «Explorar Catálogo» debe llevar a `/paciente/catalogo`.
- **CP-18 · Consultar una comida sin contenido.** Preparar el lunes con desayuno «Avena con frutas» y cena vacía. El desayuno queda visible y sin marcar como control. La cena carece de tarjeta y botón. Con el paciente sin marcas, el avance queda en 0/5 y no se registra cumplimiento para la cena.

## CU-07 · Consultar y gestionar pagos

- **CP-19 · Pagar y descargar recibo.** Preparar una cotización pendiente de `Plan Balance 2000` por $49.99, creada hace dos días y vigente. Usar «Visa — Siempre aprobada» del simulador. Verificar «¡Pago procesado exitosamente!», el comprobante, exactamente un pago `Pagado` y la cotización `Pagada`. Descargar `Recibo_GreenBite_<referencia>.pdf` y contrastar la referencia con la del pago guardado.
- **CP-20 · Rechazar pago.** Preparar una cotización pendiente y vigente de $49.99 sin pago previo. Usar «Visa — Siempre rechazada» del simulador. El modal permanece abierto y muestra «Tarjeta rechazada por el banco emisor.». La cotización sigue `Pendiente`. El intento no crea pago, comprobante ni descarga.
- **CP-21 · Consultar cotización vencida.** Preparar una única cotización pendiente sin pagos, con el checkout cerrado. Usar un mismo huso horario para creación (1 de diciembre, 09:00), vencimiento (8 de diciembre, 09:00) y consulta (8 de diciembre, 09:01). Al abrir Pagos debe pasar a `Expirada`, desaparecer de pendientes y dejar el contador en cero. Verificar la ausencia de «Pagar Ahora», checkout, pago y PDF.