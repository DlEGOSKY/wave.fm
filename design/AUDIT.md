# Revisión de la guía de producto

Fecha: 29 de noviembre de 2026. Referencia: [Wave.fm — Lenguaje visual](https://www.figma.com/design/7OvnDxPlPrDmQG79M5wmNc?node-id=2-83).

Se leyeron los 40 textos del frame de 1440 × 1724 y se revisó su captura completa. La guía define lenguaje visual y tres principios de experiencia; todavía no contiene especificaciones completas de todas las pantallas y estados. La verificación se hace contra esos criterios, sin afirmar equivalencia de píxeles de toda la app.

| Criterio de la guía | Hallazgo | Aplicación y evidencia |
|---|---|---|
| Fondo, superficie, salvia, crema, borde y texto secundario | Inicio ya los usaba; Tailwind y varios paneles conservaban la paleta anterior. | Los seis valores exactos están en [tokens.json](tokens.json). La hoja CSS se genera desde ese archivo; Tailwind, formularios, navegación y paneles utilizan las variables compartidas. CI comprueba que el CSS no se desincronice. |
| Seis identidades vectoriales | Las ilustraciones existentes corresponden a las seis variantes de Figma. | Se conserva WaveArtwork y su exportación reproducible. Las paletas particulares de las waves siguen formando parte de su identidad. |
| Tipografía | Figma usa Inter y declara que la web utiliza Segoe UI. | Se conserva la diferencia documentada; no se añade una descarga de fuentes. La prueba de navegador comprueba la familia de sistema. |
| Escuchar primero | Inicio permite comenzar o retomar un punto confirmado. | Los recorridos existentes de Inicio y checkpoint siguen en la batería de regresión. |
| Música a tu manera | Colecciones con nombre, portada, orden y archivo recuperable. | Se conservan sus recorridos de edición, archivo/restauración, cola y copias portátiles. |
| Cada control cuenta | Había iconos atenuados y controles principales con contraste dependiente del color de la wave. | Controles comunes salvia sobre fondo oscuro, iconos oscuros en el botón claro, foco visible y favoritos con aria-pressed. Las pruebas de contraste comprueban texto y superficies; axe y medición de botones completan la revisión. |
| Estados reales | Géneros todavía atribuía resultados a Night Drive u otra wave activa. | Géneros usa una cola personal, cancela consultas anteriores y muestra error recuperable, selección parcial y vacío explícito. |
| Datos comprensibles | Mi escucha mostraba una racha aunque las fechas fueran antiguas y llamaba “favorita” a la wave con más tiempo. | Se muestran días distintos registrados y “La wave con más tiempo”. Se explican el alcance local y la diferencia entre favoritos, historial y tiempo medido. El gráfico tiene tabla accesible. |

## Tokens y mantenimiento

Ejecuta `npm run check:design` para comprobar la hoja generada y `node scripts/design-tokens.mjs` después de modificar los tokens. Las extensiones de color están identificadas como decisiones de implementación; no se presentan como colores nuevos aprobados en Figma.

La guía conserva su archivo y sus permisos. No se crearon planes, cuentas ni bibliotecas externas para esta revisión.

## Pendientes de producto e infraestructura

- Definir en Figma pantallas completas y todos sus estados si se necesita una especificación de interfaz más exhaustiva.
- Verificar inicio de sesión y sincronización con una cuenta real. El correo público requiere un remitente SMTP propio; no está configurado.
- Las colecciones siguen siendo locales; el JSON permite traslado manual, sin sincronización de colecciones entre cuentas.
- Los límites compartidos, observabilidad externa y pruebas en móviles físicos siguen pendientes. Las pruebas con navegadores emulados no los sustituyen.


## Resultado de verificación

- 121 pruebas de lógica en 20 archivos aprobadas.
- 80 casos de navegador aprobados en Chromium, WebKit y móviles emulados de 320/390 px.
- Tipos, lint, compilación de producción y comprobación de tokens aprobados.
- Axe sin infracciones en los recorridos comprobados; no constituye certificación integral de accesibilidad.
- Revisión visual manual de Mi escucha con datos locales y de Géneros con recuperación por catálogo sin configurar.


La guía incluye [dos pantallas de continuidad y tres estados](CONTINUITY.md). El 7 de diciembre se corrigieron los tres ajustes de altura bloqueados por cuota: las seis acciones principales miden 44 px. Se verificaron 165 descendientes, 64 textos y 40 instancias, sin rellenos de imagen. La guía no se considera una especificación completa de toda la app.
