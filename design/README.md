# Diseño de Wave.fm

La [guía visual editable de Figma](https://www.figma.com/design/7OvnDxPlPrDmQG79M5wmNc?node-id=2-83) contiene la paleta, seis portadas vectoriales, principios de experiencia y notas de procedencia.

La composición tiene 133 capas descendientes: 40 textos, 15 instancias, 54 vectores, 18 frames y 6 rectángulos. Tiene 61 capas con variables vinculadas y ninguna imagen rasterizada de la interfaz. Las variantes de `WaveArtwork` y los componentes de la guía quedan fuera de la composición principal para reutilizarlos. Se revisó una captura completa de 1440 × 1724 px. Compartir el enlace no cambia los permisos de acceso del archivo.

La aplicación usa Segoe UI y fuentes del sistema. Segoe UI no estaba disponible mediante la conexión de Figma: la guía utiliza **Inter** y lo señala en el propio archivo. Es una referencia editorial editable, no una réplica tipográfica exacta de la web.

Los SVG de [wave-artwork](wave-artwork/) se exportan directamente de `components/waves/WaveArtwork.tsx`:

```sh
node scripts/export-wave-art.mjs
```

El script usa React, React DOM y TypeScript ya presentes en el proyecto. Los SVG exportados conservan el grano decorativo de la web; en Figma se omitió ese patrón para preservar formas vectoriales nativas. Las ilustraciones identifican las waves y no son portadas oficiales de los videos de YouTube.
