[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/B0B83H7BQ)

# Peregrinos de la Ruina · Foundry VTT

> **No oficial.** Sistema hecho por un aficionado, sin relación con la editorial. *Peregrinos de la Ruina* y sus textos pertenecen a sus autores y editoriales; para jugar necesitas los manuales originales. El sistema lo recuerda al iniciar un mundo.

[![Última versión](https://img.shields.io/github/v/release/elfonochasis/foundryvtt_peregrinosruina?label=versi%C3%B3n)](https://github.com/elfonochasis/foundryvtt_peregrinosruina/releases/latest)
![Foundry v13–v14](https://img.shields.io/badge/Foundry-v13%20%E2%80%93%20v14-orange)
[![Descargas](https://img.shields.io/github/downloads/elfonochasis/foundryvtt_peregrinosruina/total?label=descargas)](https://github.com/elfonochasis/foundryvtt_peregrinosruina/releases)

Sistema no oficial para jugar a *Peregrinos de la Ruina* (*Ruination Pilgrimage*, de Donn Stroud), el juego de rol de Condenación o Redención, en **Foundry VTT v14**, compatible con v13. Interfaz en español. Hace falta el manual.

![Hoja de peregrino](docs/capturas/hoja.jpg)

## Instalación

En Foundry VTT: **Configuración → Sistemas de juego → Instalar sistema** y pega la URL de manifiesto:

```
https://github.com/elfonochasis/foundryvtt_peregrinosruina/releases/latest/download/system.json
```

Cada commit en `main` publica una versión nueva y Foundry avisa de la actualización.

La [wiki](https://github.com/elfonochasis/foundryvtt_peregrinosruina/wiki) explica cómo se usa el sistema en Foundry: la hoja, las tiradas, las herramientas del director y los ajustes.

## La hoja

Una página con desplazamiento vertical. Salud, Heridas, Protección, Pesar y fatiga siguen a la vista al bajar. La danza de la muerte de la *Crónica de Núremberg* entra en la cabecera con cada Herida, y se apaga una vela. Las decisiones están en [`DESIGN.md`](DESIGN.md).

- **Clic en un atributo, salvación o habilidad** para tirar. **Mayús+clic** tira sin diálogo.
- **Salud y monedas:** escribe `-5` para restar, `+5` para sumar o un número para fijarlas.
- La **ventaja y la desventaja** por fatiga, estados, heridas, armas y plegarias se calculan solas y se explican en el diálogo.
- **Arrastra** armas, habilidades, plegarias y objetos a la barra de macros.

![Creación](docs/capturas/creacion.jpg)

El **asistente de creación** tira atributos, clase, vicio, oficio previo, trasfondo, monedas, kit y santo patrón, deja elegir lo que el manual deja elegir y monta la hoja.

## En la mesa

![Tarjetas de chat](docs/capturas/chat.jpg)

- **Tiradas:** d100 de 00 a 99, críticos y pifias con dobles, Pesar por cada fallo y tirada de desesperación con sus veinte efectos.
- **Ataques:** alcance medido en el mapa, reglas especiales de cada arma, PA que se desgasta, escudo que se puede astillar, golpes críticos, tabla de Heridas y tirada de muerte secreta. El daño a criaturas se aplica solo y se puede deshacer.
- **Combate:** iniciativa por Agilidad, sorpresa, aguantar ataque, apuntar, y sangrado y fuego en cada asalto.
- **Fe:** plegarias habladas que cada oyente recibe con un botón, plegarias escritas que pueden arder, reliquias, santuarios, tatuajes, ángeles y exorcismos con recuento de éxitos.
- **Descanso y progreso:** dormir, reducir Pesar entre todos, reparar, convalecer, hambre, PX, puntos de mejora y segmentos de habilidad.

![Diálogos](docs/capturas/dialogos.jpg)

## Mesa del Maestresala

En los controles de token, el director tiene un panel con el estado del grupo, peticiones de tirada, jornadas de viaje con complicaciones, encuentros, tablas y generadores de demonios por nivel y de empleados.

![Bestiario y objetos](docs/capturas/bestiario.jpg)

## Compendios

Clases, 48 habilidades y vicios; armas, armaduras, equipo y prótesis; plegarias, 20 reliquias con sus santuarios y 12 tatuajes; 17 poderes demoníacos; 95 criaturas (bestiario, ángeles y las de las aventuras); 20 empleados; 34 tablas; y una pantalla del Maestresala. Cada entrada indica su página.

## Láminas, mapa y aventuras de tu manual

El sistema no reparte ilustraciones ni las aventuras. Si tienes el PDF, en **Configurar ajustes → Peregrinos de la Ruina → Importar de tu manual** se sacan de él, en tu ordenador:

- las láminas de las cinco clases, que pasan a ser los retratos;
- el mapa, como escena;
- las nueve aventuras, y si quieres las reglas y el bestiario, como diarios.

## Cómo resuelve el sistema lo que el manual deja abierto

- **Salud tras una Herida:** el manual solo lo dice de los monstruos (pág. 61). Los peregrinos también empiezan la siguiente Herida con la Salud llena; el daño sobrante no se arrastra.
- **Tirada de muerte por falta de Heridas:** se pide al recibir la última.
- **«Resta 1 de las tiradas de desesperación»:** se resta del resultado de la tabla, no de la comparación con el Pesar.
- **Cinco puntos por nivel:** el tope se cuenta para cada atributo o salvación.
- **+2 a la Salud máxima por 5 PM:** se puede comprar más de una vez.
- **Gravedad de las Heridas:** los resultados 2 a 4 son menores y 5 a 7, mayores, según las celdas de la tabla.
- **Trasfondo 10:** el manual dice «Tus padres eran profesiones»; se lee «profesores».
- **Kit de bandido 3:** pone «Cota de malla (1d5)»; se usa PA 5.
- **Ángel de la Ira:** el manual no da su perfil, así que puede invocarse pero no está en el bestiario.
- **Salud sin indicar:** en gharra, vhuche, rata gigante, el Demonio y los hombres de la Orden figura 1, con una nota.

## Traducir

Todo el texto del sistema está en `lang/es.json`. Para traducirlo, copia ese archivo como `lang/xx.json` (con el código del idioma), traduce los textos sin tocar las claves ni lo que va entre llaves, como `{nombre}`, y añádelo a `languages` en `system.json`. Los pasos y detalles están en la [wiki](https://github.com/elfonochasis/foundryvtt_peregrinosruina/wiki/Traducir). Las traducciones son bienvenidas como *pull request*.

## Soporte y otros sistemas

En **Configurar ajustes → Peregrinos de la Ruina → Soporte y otros sistemas**, o en la sección **Soporte y comunidad** de la barra lateral:

- **Informar de un error:** abre una [incidencia en GitHub](https://github.com/elfonochasis/foundryvtt_peregrinosruina/issues) o un correo con el diagnóstico ya relleno.
- **Más sistemas y módulos:** el catálogo del [recopilatorio](https://github.com/elfonochasis/recopilatorio_foundryvtt).
- **Apoyar el proyecto** en [Ko-fi](https://ko-fi.com/elfonochasis).

## Desarrollo

- `npm install`, `npm run packs` y enlaza la carpeta como `Data/systems/peregrinosruina`.
- Los datos de reglas están en `module/config.mjs`; el bestiario y las tablas, en `tools/`. De ahí salen los compendios.
- `npm run check && npm test` comprueba los ficheros y juega una partida sobre un Foundry simulado. La acción de release no publica si algo falla.
- `npm run iconos` y `node tools/capturas.mjs` regeneran iconos, cabecera y capturas.

## Licencias

Código bajo MIT. *Peregrinos de la Ruina* © Donn Stroud y sus editores. No incluye ilustraciones ni aventuras del manual. Iconos de game-icons.net (CC BY 3.0) y tipografías libres: ver [`assets/CREDITOS.md`](assets/CREDITOS.md) y [`LICENSE.txt`](LICENSE.txt).
