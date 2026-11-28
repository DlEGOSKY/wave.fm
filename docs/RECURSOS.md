# Recursos visuales

- `components/waves/WaveArtwork.tsx`: ilustraciones SVG procedurales originales para identificar waves. Usan la paleta y la energía de cada wave. Un solo componente genera las variantes, sin imágenes descargadas, fuentes externas ni solicitudes adicionales.
- `app/globals.css`: órbitas CSS de la vista de reproducción, superficies, tipografía del sistema y navegación adaptable. Las órbitas son estáticas.
- `WaveAnimation` y transiciones de Framer Motion: responden al estado de reproducción; `MotionConfig reducedMotion="user"` y la regla global de movimiento reducido limitan el movimiento.
- Miniaturas y video: se mantienen los recursos identificados por YouTube. Los gráficos de waves nunca se presentan como portadas oficiales de canciones.
- No se han usado Higgsfield ni generación de imágenes. No había necesidad de añadir recursos rasterizados para resolver estos elementos.
- Los gráficos originales son parte del código del proyecto y no incorporan material visual de terceros. Las miniaturas, videos e iconos previos conservan la procedencia y condiciones de sus proveedores; esta entrega no concede derechos sobre ellos.
