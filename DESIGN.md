# Diseño

**Objeto:** la hoja es una estampa grabada en madera, como las láminas de clase del manual.

- **Una sola tinta por personaje.** Guerrero `#7a2718`, mercader `#2f4d2c`, erudito `#26364f`, clérigo `#4b4235` y campesino `#5d3a1c`, los colores de su lámina. Se elige con `data-pinta`. Las criaturas usan `#3d2a3d`.
- **Papel** `#e6dedb`, el gris malva del libro. **Negro** `#2b2826`. **Bermellón** `#b3261e` solo para daño, Pesar, desventaja y pifia. **Verde** `#2f4d2c` solo para ventaja y éxito.
- **Perfil:** cantos de taco mal cortado (`--canto`). Sin esquinas redondas, sin sombras interiores, sin texturas repetidas.
- **Tipografía:** Grenze Gotisch para títulos y cifras; Charis SIL, pariente de la Charter del manual, para leer.
- **Pieza protagonista:** la danza de la muerte de la *Crónica de Núremberg* (1493) entra por la derecha con cada Herida (`--avance`): sin Heridas asoman el flautista y el primer bailarín; sin ninguna restante, la procesión entera. Es lo único que se mueve. Detrás, la ciudad del mismo libro al 36 %, siempre por debajo del texto.
- **Arte:** xilografías auténticas del siglo XV en dominio público, en hueso sobre transparente para que la tinta de clase la ponga el CSS. No mezclar con siluetas dibujadas por código. Nombre a la izquierda, procesión a la derecha: no se pisan.
- **Velas:** de Durero (1498). Encendida, Herida sin recibir; consumida y humeando, recibida. El ocre de la llama es el único color añadido, como el iluminado a mano de la época.
- **Franja vital** fija al desplazar: Salud, velas de Heridas, Protección, muescas de Pesar (las negras son el mínimo) y fatiga.
- **Scroll vertical** único en toda la ventana. Por debajo de 600 px, una columna.
- **Chat:** el dado manda. Crítico y pifia llenan la franja; el dado descartado queda tachado.
- Letra mínima de 12 px. Los estados llevan letra (V, D) además del color.
