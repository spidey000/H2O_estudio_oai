# Dirección artística

La referencia recibida en el chat muestra «Batalla de armaduras», 865 puntos y suelo reflectante. Se usa solo para orientar composición, luz y contraste.

- Los escaparates y los centros de las farolas se leen en ámbar sobre el vidrio azul. Dos focos siguen el tramo más cercano. Luz lunar #91C8FF a 1,14, ambiente 0,36 a 0,31 y niebla a 26–94. ACES a 1,08 de exposición y contraste, LUT tridimensional de 16 muestras por eje.
- El asfalto usa mapas de 1K, variación de humedad, IOR 1,33 y rugosidad de 0,075 en agua a 0,65–0,90 en seco. Se suaviza la normal local y se limita el brillo con Fresnel. El atlas de ventanas se compone al construir la calle. ULTRA refleja geometría de fachadas y lámparas mediante MirrorTexture de 512 px. Los charcos se desplazan con la coordenada del mundo. La energía de portales y pods usa marcas locales independientes.
- Rojo #A30D18, metalicidad 0,75 y rugosidad 0,22. Barniz de intensidad 1 a 0,12. Oro #D9A441 a 1 y 0,25. Drones a 0,90 y 0,30. Las unidades comparten animaciones con fases desplazadas, sombras de contacto y LOD. El mapa de sombras direccionales se activa en ULTRA. El combate ensancha las filas por número de unidades, sin mover el área de colisión.
- El perfil de referencia aplica escala 1,28, inclinación visual de 24° a partir del ajuste de 27° y zoom del usuario. La corrección se desvanece a 12° de distancia del valor predeterminado. El indicador enemigo se proyecta desde la fila posterior. La patrulla se representa con un aviso hasta el combate.
- Indicadores y controles HTML permanecen independientes del posprocesado, con dial de puntuación, barra por cruces, panel de batalla y reactor. Se respeta el movimiento reducido en cámara, partículas ambientales y animación de ondas.

## Controles de revisión

Abrir /?quality=ultra&graphicsDebug=1#/matematicas/escudron?tabla=6. Desplegar GPU y cambiar un control cada vez. El tamaño del mapa usa potencias de dos de 10 a 12. Plano activa el espejo. El intervalo se expresa en fotogramas. Los extremos de DPR se ajustan al perfil y al máximo de textura. Se limita la superficie a cuatro millones de píxeles. La cifra de memoria corresponde solo al mínimo de color y profundidad. Exportar JSON guarda el ajuste local. Importar limita cada número a su rango. El panel desaparece al abandonar la escena.
