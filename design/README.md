# Diseño de Wave.fm

La [guía visual editable de Figma](https://www.figma.com/design/7OvnDxPlPrDmQG79M5wmNc?node-id=2-83) contiene la paleta, seis portadas vectoriales, principios de experiencia y notas de procedencia.

La composición tiene 133 capas descendientes: 40 textos, 15 instancias, 54 vectores, 18 frames y 6 rectángulos. Tiene 61 capas con variables vinculadas y ninguna imagen rasterizada de la interfaz. Las variantes de `WaveArtwork` y los componentes de la guía quedan fuera de la composición principal para reutilizarlos. Se revisó una captura completa de 1440 × 1724 px. Compartir el enlace no cambia los permisos de acceso del archivo.

La aplicación usa Segoe UI y fuentes del sistema. Segoe UI no estaba disponible mediante la conexión de Figma: la guía utiliza **Inter** y lo señala en el propio archivo. Es una referencia editorial editable, no una réplica tipográfica exacta de la web.

Los SVG de [wave-artwork](wave-artwork/) se exportan directamente de `components/waves/WaveArtwork.tsx`:

```sh
node scripts/export-wave-art.mjs
```

El script usa React, React DOM y TypeScript ya presentes en el proyecto. Los SVG exportados conservan el grano decorativo de la web; en Figma se omitió ese patrón para preservar formas vectoriales nativas. Las ilustraciones identifican las waves y no son portadas oficiales de los videos de YouTube.


La revisión del 29 de noviembre se registra en [AUDIT.md](AUDIT.md), con hallazgos, correcciones, alcance y pendientes. Los seis colores base de Figma se conservan en [tokens.json](tokens.json); las extensiones están separadas. Ejecuta `npm run check:design` para verificar la hoja generada, o `node scripts/design-tokens.mjs` para regenerarla después de un cambio. CI incluye la comprobación junto con las pruebas de contraste y los recorridos de interfaz.

La comprobación automática compara CSS y tokens versionados. Los cambios futuros en el archivo de Figma requieren una nueva revisión explícita de sus valores y principios.


Las [pantallas de continuidad](CONTINUITY.md) añaden recuperación de selección en escritorio y móvil y tres estados de reproducción, con contenido ficticio. Los tres ajustes de botones bloqueados por la cuota se resolvieron el 7 de diciembre: las seis acciones principales miden 44 px y se revisó la composición completa.

El [selector directo de colecciones](COLLECTION-PICKER.md) documenta el nuevo recorrido, sus límites locales y su verificación. Conserva la paleta y las seis portadas; su pantalla equivalente todavía no se ha creado en Figma.

La [búsqueda y organización de Biblioteca](LIBRARY.md) documenta favoritos, historial, colas filtradas, teclado y verificación.

La [recuperación y el foco de colecciones](COLLECTION-RECOVERY.md) documentan Deshacer retirada y los recorridos de teclado del editor.

La [revisión de sincronización de cuenta](ACCOUNT-SYNC.md) documenta la vista previa, las reglas de combinación, los errores y la configuración aislada de pruebas.
