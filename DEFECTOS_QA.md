# Registro de defectos de GreenBite

La revisión corresponde a la rama `pruebas` y a la copia de trabajo basada en `d21f7709420245c45a4728e5e56d9d35252705d6`. La evidencia inicial está en [el informe original](playwright-report/20261207-suite-997f0de5/index.html). Se revisaron los errores y las trazas de CP-04 a CP-21, las capturas finales y un fotograma final de cada video. Los 15 escenarios de Catálogo, Plantillas, Pacientes, Asignación y Pagos terminaron con la vista vacía. Mis Dietas mostró el plan sin información válida.

| Casos | Causa observada | Corrección |
|---|---|---|
| CP-04 a CP-06 | Catálogo aplicaba `filter` a una promesa y navegaba antes de que terminara la inserción. CP-06 no podía alcanzar el rechazo. | Esperar la carga y la creación. Cotización y notificación se guardan en una transacción. El rechazo controlado intercepta ahora la operación transaccional y mantiene las mismas aserciones. |
| CP-07 a CP-09 | Plantillas almacenaba una promesa como lista y llamaba `map` sobre ella. Las escrituras mostraban éxito anticipado. | Esperar la lectura y las escrituras, y tratar los errores antes de confirmar la operación. |
| CP-10 a CP-12 | Pacientes llamaba `map` sobre una promesa. El alta intentaba leer la contraseña temporal antes de recibirla. | Esperar pacientes y planes, después esperar el resultado del alta o edición. |
| CP-13 a CP-15 | Asignación llamaba `filter` sobre una promesa y navegaba antes de confirmar el plan. Desactivar el plan anterior y crear el nuevo eran operaciones separadas. | Esperar las lecturas. Una transacción serializa por paciente la desactivación, la creación y la notificación. |
| CP-16 a CP-18 | Mis Dietas usaba promesas como plan y avance. Mostraba fecha inválida, avances vacíos y ausencia de comidas. | Esperar el plan, la plantilla y el cumplimiento. El marcado espera la escritura y vuelve a leer los datos, con manejo del error. |
| CP-19 a CP-21 | Pagos trataba promesas como listas y actualizaba el pago y la cotización por separado. La revisión de vencimientos no terminaba antes de cargar las listas. | Esperar la revisión y las lecturas. Una transacción bloquea la cotización, comprueba su vigencia y registra el pago junto con el cambio de estado. |

CP-19 se amplió para leer el contenido real del PDF y verificar referencia, plan, importe y últimos cuatro dígitos. También vuelve a abrir el recibo desde el historial y comprueba que la cotización ya no está pendiente. En su primer reintento, el lector del test llamó `destroy` sobre el objeto equivocado. Se corrigió para cerrar la tarea de carga y el caso aprobó posteriormente.

Los cambios de la aplicación requieren las tres migraciones transaccionales nuevas de `supabase/migrations/`. Se aplicaron únicamente a la instancia local de QA.

Los 18 casos afectados aprobaron individualmente después de las correcciones. La regresión final registró 21 PASS de 21, incluyendo las verificaciones ampliadas de CP-19, CP-20 y CP-21. El [informe final](playwright-report/20261208-qa-definitivo-7a910b1c/index.html) contiene los resultados y las evidencias. Los reintentos y las ejecuciones individuales figuran en [PROGRESO_QA.md](PROGRESO_QA.md).

La auditoría de npm del 7 de diciembre de 2026 informó nueve dependencias con avisos, dos de gravedad crítica, cinco alta y dos moderada. Entre las dependencias directas figuran `jspdf`, `vite` y `react-router-dom`. La actualización de esas dependencias requiere una revisión y pruebas propias.
