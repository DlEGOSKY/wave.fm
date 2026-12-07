# Continuidad de selecciones personales

Fecha: 29 de noviembre de 2026.

## Comportamiento implementado

La última selección personal confirmada se conserva en el navegador: cola en su orden actual, video y posición. Se admite una selección de hasta 500 videos válidos. La lectura de ese registro no crea un reproductor ni solicita autoplay. El usuario puede retomarla desde Inicio o desde el reproductor vacío mediante una acción explícita.

Se guardan únicamente posiciones observadas después de que YouTube confirme reproducción. Una selección nueva que todavía no empezó o falló no reemplaza el último punto confirmado. Pausar, ocultar la pestaña o salir conserva la posición disponible; el intervalo periódico es de cinco segundos. Si el proceso termina abruptamente puede faltar el último intervalo.

Inicio elige entre la selección personal y la wave con actividad confirmada más reciente. Los temporizadores de una sesión en pausa ya no alteran su antigüedad. Los enlaces de YouTube ahora crean una selección personal independiente, incluso si antes había una wave activa.

El registro es local y no contiene audio. La disponibilidad de cada video sigue dependiendo de YouTube. Como sucede con los demás datos locales, borrar el almacenamiento del navegador elimina la posibilidad de recuperar la sesión; si el almacenamiento está bloqueado, la conservación puede quedar limitada a la pestaña.

## Pantallas editables en Figma

[Recuperación de escucha](https://www.figma.com/design/7OvnDxPlPrDmQG79M5wmNc?node-id=10-521) amplía la guía sin modificar la composición original.

- Escritorio: frame 10:529, 1440 × 1000.
- Móvil: frame 10:633, 390 × 844, con contenido desplazable y navegación inferior.
- Estados: conectando, permiso de reproducción y video no disponible, con acciones de recuperación.
- 64 textos editables, 40 instancias y ninguna imagen rasterizada de la interfaz.
- Paleta vinculada a las variables existentes; Inter como referencia declarada frente a Segoe UI de la web.
- Todo el contenido de selección es ficticio: “Video de ejemplo”, “Canal de ejemplo” y 0:42.

La revisión automática rechazó importar una captura que incluía selección y posición de escucha locales. Esa captura no se incorporó al archivo: se verificó que solo existía la guía original antes de crear las nuevas capas. Se retiró el código temporal de captura y se cerró su servidor.

## Botones corregidos — 7 de diciembre de 2026

El límite de llamadas de Starter dejó tres alturas pendientes el 29 de noviembre. Tras recuperar el acceso a Figma, se corrigieron los nodos fuente 10:496, 10:511 y 10:738 a `height: 44` con `layoutSizingVertical: 'FIXED'`. Los tres devolvieron 44 px después de aplicar el cambio.

Se verificaron las seis instancias `UI / listening-play` del frame 10:521: todas miden 44 px. Se revisó la composición completa tras el ajuste. El conjunto conserva 165 descendientes: 64 textos, 35 frames, 40 instancias y 26 vectores; no hay nodos con relleno de imagen. Los textos usan Inter en sus estilos declarados; la web conserva Segoe UI. No se contrató un plan ni se cambió la cuenta. La guía sigue sin describir todos los flujos de la app ni prometer equivalencia tipográfica exacta.

## Verificación

129 pruebas de lógica en 21 archivos; tipos, lint y compilación aprobados. Los 96 casos de navegador pasan en Chromium, WebKit y móviles 320/390 px. Incluyen recuperación tras recarga, ausencia de iframe antes de una acción, conservación de orden, prioridad de Inicio, datos corruptos y enlaces después de una wave activa. La prueba del SDK comprueba startSeconds. Se revisó además la recuperación local con reproducción de YouTube confirmada y pausa antes de recargar. Las pruebas automáticas con fixtures no certifican altavoces ni móviles físicos.
