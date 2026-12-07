# Revisión de sincronización de waves

Fecha: 7 de diciembre de 2026.

La cuenta sincroniza exclusivamente nombres y ajustes de waves guardadas. Colecciones, favoritos, historial y puntos de escucha siguen siendo locales. Esta entrega mejora la revisión y los errores de ese flujo; no amplía la información sincronizada ni configura un remitente SMTP.

## Recorrido

Iniciar sesión o abrir Biblioteca no lee ni sube automáticamente la biblioteca remota. Revisar sincronización consulta las waves de la cuenta y muestra las subidas, descargas y marcas de eliminación previstas, con nombre, wave original, voces y punto de partida. Es una lectura: se puede cerrar sin enviar cambios.

Confirmar vuelve a leer la cuenta y compara tanto esa respuesta como los datos locales con la revisión. Si hubo cambios, actualiza la vista previa y exige otra confirmación. El RPC existente combina atómicamente por versión. Si su respuesta difiere del resultado previsto por una edición concurrente, se presenta otra revisión antes de importar esa respuesta al navegador. No se promete una transacción de comparación y escritura entre el navegador y todas las pestañas: el servidor conserva su regla de versiones.

Una versión nueva prevalece sobre una vieja y una eliminación gana en un empate. Dos documentos activos con la misma fecha conservan el existente en la cuenta, igual que PostgreSQL. El guardado local aplica esa respuesta sin perder ediciones más recientes hechas durante la petición. Si quedaron cambios locales posteriores, se indica que necesitan otra revisión.

## Identidad y errores

Cada petición comprueba la cuenta elegida y fija su token de sesión en esa petición, sin guardarlo en el estado de interfaz ni escribirlo en archivos o registros. La lectura además filtra por user_id; RLS sigue aplicándose. Si se cambia de cuenta o cierra la sesión durante una petición, se cancela la espera y se descarta la respuesta anterior. Un cambio de cuenta no borra la biblioteca local y no inicia una subida a la nueva cuenta.

El contrato saliente se reconstruye únicamente con id, waveId, name, options, updatedAt y deleted. Datos adicionales del almacenamiento nunca se incluyen en el cuerpo de sincronización. Se rechazan respuestas incompletas, IDs repetidos y bibliotecas de más de 200 documentos.

Las operaciones tienen una espera máxima de 15 segundos en la interfaz. Cancelar una espera no garantiza que el servidor no haya recibido una petición ya enviada: el mensaje de sincronización invita a revisar de nuevo. Si el navegador no consigue guardar la respuesta de forma persistente, la interfaz explica que solo se conserva en esta pestaña. Ya no anuncia éxito persistente en ese caso. La inicialización de cuenta fallida tiene un botón de reintento.

Cerrar sesión actúa sobre este navegador y conserva sus datos locales. El botón queda deshabilitado durante una operación de interfaz; los cambios externos de sesión siguen cubiertos por el listener de Auth.

## Diseño y pruebas

El panel utiliza la paleta existente, controles de al menos 44 px, encabezado enfocable, recuentos en dos columnas y una lista desplazable. La revisión recibe foco al estar lista y devuelve el foco al botón de inicio al cerrarse o completarse.

La batería de lógica suma 162 pruebas en 25 archivos. Cubre comparación, datos enviados, cuenta esperada, respuestas tardías, cambios durante el RPC, guardado temporal, tiempo de espera, reintento y la regla de empate ejecutada en PostgreSQL local. Los nuevos recorridos de navegador se ejecutan en Chromium, WebKit y 320/390 px, con axe, tamaños y desbordamiento.

La compilación de navegador usa `npm run build:qa`, con un host .invalid y una cuenta ficticia. Playwright intercepta esas peticiones: no se envían correos ni se consulta una cuenta real. Vercel conserva `npm run build` con las variables de producción. La compilación de QA no se debe publicar.

Fuentes de la integración: [select](https://supabase.com/docs/reference/javascript/select), [cambios de sesión](https://supabase.com/docs/reference/javascript/auth-onauthstatechange) y el SDK instalado. No se cambian políticas, migraciones, permisos ni proveedores.

## Pendientes que esta entrega no cierra

Sigue pendiente comprobar un acceso y una sincronización con una cuenta real y configurar SMTP propio antes de admitir correos externos al equipo. Las pruebas con fixtures no certifican entrega de correo, cuotas reales, audio ni móviles físicos. Esta pantalla todavía no cuenta con una réplica editable en Figma.
