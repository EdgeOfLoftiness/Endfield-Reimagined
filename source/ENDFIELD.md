# ReimaginedLC 0.2.37 — fuente para «Endfield Reimagined»

Código fuente de [kyso1/ReimaginedLC](https://github.com/kyso1/ReimaginedLC), etiqueta `v0.2.37` (licencia MIT, ver `LICENSE`),
descargado el 2026-11-29. De aquí sale la carpeta `app/` del plugin de Pengu `Endfield Reimagined`.
La piel y las pantallas Endfield (CSS, lobby, perfil, post-partida, ajustes) también están aquí, en `src/endfield/`, con
sus recursos en `public/endfield/`; el plugin ya no tiene una capa aparte (mapa de archivos en su `LEEME.md`).

## Compilar e instalar

```
npm ci --ignore-scripts      (solo la primera vez: herramientas de compilación en node_modules, ~120 MB)
npm run build:endfield       comprueba tipos, compila en dist/ReimaginedLC y actualiza <Pengu>\plugins\Endfield Reimagined\app
npx vitest run               los tests del proyecto (986, en 105 archivos), adaptados a nuestros cambios
```

`app/` del plugin es generado: no se edita a mano. Después de instalar, recargar el cliente.

## Qué cambiamos respecto a v0.2.37

Criterio del usuario: solo el aspecto Endfield, y nada que deje editar la interfaz a mano («es muy fácil que rompan cosas»).
El código no lleva comentarios y está todo en inglés, así que esta tabla es la lista de cambios.
El fuente original, con sus comentarios: `Documents\Pengu-respaldos\ReimaginedLC 0.2.37 fuente (2026-11-29, antes de quitar comentarios y portugués)`.

| Archivo | Cambio |
|---|---|
| `src/theme/engine.ts` | `endfield-nocturno` es el único tema y el de fábrica. Sin temas propios: fuera `saveUser`, `deleteUser`, `exportTheme`, `manifest`, `resolveDraft`; un tema propio guardado por una versión anterior (`rlc.userThemes`) se ignora |
| `public/themes/` | solo `endfield-nocturno/`: el tema (`theme.json`) y sus 26 fondos firmados en `walls/` (los escribe `Documents\Endfield HUD (fuente)\firmar_reimagined.py`). Fuera Vidro, Vidro lúdico y Editorial |
| `src/screens/settings/Settings.tsx` | Apariencia sin sección de temas (elegir, «New theme», «Import JSON», editar/duplicar/exportar/borrar), sin el editor de temas, sin «Custom CSS», sin «Transparent side bars» ni «Horizontal / Vertical framing». General sin la fila «Language». Quedan «Background-only Home», «Animated map in champ select» y el fondo personalizado |
| `src/shell/start.ts` | ya no aplica CSS propio guardado |
| `src/shell/commands.ts` | la paleta de comandos de Pengu solo tiene encender/apagar (fuera las acciones «tema X») |
| `src/shell/App.tsx` | barras transparentes y encuadre ya no se aplican aunque estén guardados (sin `data-glass`; encuadre de fábrica 50 % 30 %) |
| `src/theme/ai.ts`, `contrast.ts`, `customCss.ts` (y sus tests) | borrados: ayudantes de IA para temas y CSS, contraste del editor y CSS propio |
| `src/ui/styles.css`, `src/ui/css/settings.css` | fuera los estilos del editor de temas, las fichas de temas y el CSS propio |
| `src/screens/champselect/ChampSelect.tsx`, `src/ui/css/champselect.css`, `src/i18n/en-US.json` | botón Champion / Map en la selección: muestra el mapa 3D en lugar de la splash del campeón (antes el mapa solo aparecía con el palco vacío y su animación se perdía) |
| `src/shell/App.tsx`, `src/screens/modes/Modes.tsx`, `src/screens/modes/CustomBrowser.tsx` (+ tests) | crear o unirse a una sala desde Play lleva directo a la pestaña Lobby. Antes el selector solo se cerraba y la vista abierta (Profile, Collection…) seguía puesta, así que se volvía a Profile con la sala ya creada. Ahora el selector avisa con `onDone`, se queda abierto (inerte) hasta que la ruta pasa a `lobby` y entonces se limpia la vista y `atHome`; si la ruta no llega en 2,5 s, solo se cierra el selector |
| `src/endfield/` (+ tests) | la piel y las pantallas Endfield como parte de la app: `css/*.css` + `skin.ts` (une las partes, expande `$R` y resuelve `fonts/` e `img/`), `lobby/` (estandartes, + INVITE / WALLPAPER, placa de temporada, reacomodo de fichas), `profile/` (expediente, cajón CUSTOMIZE, preferencias en DataStore `endfield-reimagined.profile`), `postgame/` (FIELD REPORT), `gameSettings.ts`, `opgg.ts`, `walls.ts`. Sustituye la capa `endfield/` que el plugin enganchaba desde fuera (vigilando clases del DOM y leyendo datos internos de Preact) |
| `public/endfield/` | recursos de la piel: fuentes, estandartes del lobby (+ `lista.json`), emblemas de rango 2019 y logo |
| `src/shell/start.ts` | monta la piel (`#ef-skin`) justo después de los estilos de la app y fija la ruta de los recursos |
| `src/screens/lobby/Lobby.tsx`, `Stage.tsx` (+ tests) | las fichas llevan `data-ef-banner` y `data-ef-peek`; el lobby monta la barra + INVITE / WALLPAPER, la placa de temporada y el reacomodo (FLIP) |
| `src/screens/profile/Profile.tsx`, `Identity.tsx`, `look.ts` (+ tests) | el perfil monta el expediente, el cajón CUSTOMIZE y los atributos `data-ef-*`; fuera la ventana de personalización original (`IdentityModal`), su botón y sus estilos (`rlc-idm-*`, `rlc-pf-customize`), que la piel ya ocultaba |
| `src/screens/profile/Profile.tsx`, `src/endfield/profile/SoloQ.tsx`, `soloqData.ts`, `css/68-profile-soloq.css`, `i18n/en-US.json` (+ tests) | quinta pestaña del perfil, **SoloQ**: rango y temporada (pico, temporada anterior), forma reciente y racha, combate por partida, daño (hecho ÷ recibido, reparto físico/mágico/verdadero, mitigado, curación, daño por vida), mapa y utilidad (CC, daño a objetivos y torres, guardianes, control wards, torres), ganar vs perder (también hecho ÷ recibido), campeones, roles y condiciones (lado, duración, primera sangre, primera torre). Historial del cliente por páginas de 20 (`begIndex`/`endIndex`) hasta juntar 100 partidas de Solo/Duo (cola 420, sin rehechas) o revisar 300. Con OP.GG DATA activado (`src/endfield/opgg.ts` › `opggSolo`) suma: LP neto, ganancia y pérdida media por partida (`tier_diff.lp_change`), rendimiento (OP score, puesto medio en la partida, MVP/ACE, participación en asesinatos y cuota de daño, oro, visión, daño recibido y muertes del equipo, hecho ÷ recibido medio de la partida y tu puesto en él, puntuación de línea, fuerte temprano/tarde, etiquetas de op.gg, elo medio de las partidas) de 40 partidas recientes (`/summoners/{id}/games?game_type=soloranked`, 2 páginas con `ended_at`), campeones de toda la temporada (`most-champions/rank?game_type=SOLORANKED&season_id=`) y temporadas anteriores. Gráficos de LP sobre una sola escala (Iron IV = 0, 100 por división, Master = 2800 + LP): el de la temporada actual une el rango tras cada una de esas 40 partidas (`tier_diff.after`), el de temporadas une el rango y LP final de cada una (`previous_seasons[].tier_info`). `lp-histories` de op.gg no sirve: solo da 4 puntos recientes. Cada panel tiene alto fijo y desplaza su propio contenido |
| `src/screens/postgame/PostGame.tsx` | el FIELD REPORT va al final de la zona desplazable |
| `src/screens/modes/Modes.tsx`, `src/shell/prefs.ts`, `src/screens/settings/Settings.tsx` (+ tests) | sin Classic Rift, Other modes ni Co-op vs. AI (si la cola actual era de uno de ellos, abre en Summoner's Rift); marca `#rlc-root[data-ef-modes]` mientras está abierta. Ajustes › General › **All game modes** (`allModes`, apagado por defecto) los vuelve a mostrar |
| `src/ui/Rank.tsx`, `src/screens/profile/Profile.tsx` | emblemas de rango 2019 («cascos») siempre, desde `app/endfield/img/oldranks` (antes por `window.__leagueOldRanks`) |
| `src/screens/settings/game.tsx` | nombre, descripción, opciones y escala de cada ajuste del juego desde `src/endfield/gameSettings.ts` |
| `src/index.ts` | pide a Pengu el módulo de audio de Riot (`rcp-fe-audio`) |
| `src/shell/readyCheckSound.ts` (+ test) | arreglo del sonido de «aceptado» que se quedaba sonando para siempre. Es un fallo de Riot (`ready-check-root` de `rcp-fe-lol-navigation`): el bucle `sfx-readycheck-ringmagic-accepted-loop` no se precarga, y si la ventana se cierra antes de que cargue, su «¿está sonando?» da falso, no lo para y luego suena sin fin. Aceptando por la API (botón de la app o aceptar automático) y siendo el último, el margen baja a ~50 ms y pasa casi siempre. Al acabar la partida encontrada se vigila 10 s el canal `sfx-ui` y se para ese bucle si arranca tarde |
| `src/i18n/` | solo inglés: borrado `pt-BR.json`; `index.ts` devuelve siempre los textos de `en-US.json` (el idioma del cliente ya no cambia nada) |
| `src/shell/prefs.ts` | la preferencia `locale` solo admite `auto` o `en` |
| errores y avisos | en inglés: `theme/validate.ts`, `theme/resolve.ts`, `theme/engine.ts`, `lcu/index.ts`, `lcu/socket.ts`, `extensions.ts`, `screens/store/purchase.ts`, `shell/fullscreen.ts` |
| `src/screens/champselect/scene/rift.ts` | sin la entrada portuguesa de la tabla de nombres de lado (quedan las de otros idiomas del cliente) |
| `src/screens/profile/data.ts`, `src/screens/collection/Collection.tsx` | ordinal siempre `#n` (fuera «1º»); «prestige» reconocido solo en inglés |
| todo `src/`, `vite.config.ts`, `scripts/` | sin comentarios: 2 463 quitados con el analizador de TypeScript, comprobando que el código no cambia. Solo quedan dos `/* @vite-ignore */` (`src/plugins/market.ts`, `src/shell/base.ts`), que no son notas: le dicen a Vite que no toque esas rutas |
| `src/shell/boot.ts` (+ test), `src/shell/base.ts` | pantalla de arranque Endfield (2026-11-30): logo, «ENDFIELD REIMAGINED», franjas «ENDFIELD INDUSTRIES // FIELD TERMINAL» y barra de tres colores, con Urbanist/Archivo desde `app/endfield/fonts`. Antes era la de ReimaginedLC (anillos azules, «ReimaginedLC», Quicksand). `base.ts` calcula la carpeta de `app/` para la pantalla de arranque y `start.ts` |
| marca visible (2026-11-30) | avisos «Endfield Reimagined on/off/failed to start/screen error» (antes «ReimaginedLC …»), grupo de la paleta de comandos de Pengu «Endfield Reimagined», informe de errores «### Endfield Reimagined report», fila Version «Endfield Reimagined · ReimaginedLC 0.2.37» con el crédito a kyso1 (MIT) en la descripción. Fuera el botón «Open a GitHub issue» (abría el repositorio de kyso1) |
| actualizador de ReimaginedLC (2026-11-30) | borrados `src/shell/update.ts`, `UpdateNotice.tsx` (aviso «New ReimaginedLC version»), la fila de actualización de Ajustes › General, el punto del icono de Ajustes y `loader/shared.ts`; nada los activaba ya. Queda `src/shell/reload.ts`: «Reload» solo fuera de cola, selección y partida (pantallas que no cargan) |
| Quicksand y restos muertos (2026-11-30) | fuera la fuente Quicksand de ReimaginedLC (`public/fonts`, `@font-face` de `start.ts`), los estilos `data-glass` y del aviso de actualización, y 142 textos de `en-US.json` que nada usaba (editor de temas, IA, CSS propio, personalización original del perfil, idioma, encuadre, barras transparentes…) |
| `src/screens/champselect/Drawer.tsx`, `ChampSelect.tsx`, `ui/css/champselect.css`, `endfield/css/70-champselect.css`, `i18n/en-US.json` (+ tests) | cajón CHAMPIONS (2026-11-30): el buscador va en la cabecera, junto al título; a la derecha, orden **Mastery ↓/↑** (más/menos maestría primero, `/lol-champion-mastery/v1/{puuid}/champion-mastery`) y **Name ↓/↑** (A→Z / Z→A); un clic en el activo invierte el sentido. El orden se guarda en DataStore `rlc.cs.gridOrder`; los favoritos de la línea (★) y los del público de Arena siguen primero. Los filtros de línea quedan debajo, en una fila |
| `src/screens/champselect/ChampSelect.tsx`, `endfield/css/70-champselect.css` (+ test) | en tu turno de elegir (no al banear), una onda entra desde los bordes hacia el centro con cada segundo del reloj (`.rlc-cs-wave`, se reinicia con el segundo). Con Animaciones reducidas solo late el borde; apagadas, borde fijo |
| `src/theme/wallpapers.ts`, `src/ui/Wallpapers.tsx`, `src/shell/window.ts` (+ tests) | ayudante de ReimaginedLC quitado (2026-11-30, pedido del usuario): borrados. Fuera Ajustes › Plugins › «Wallpapers (Wallpaper Engine and your folder)», el botón Wallpapers del fondo personalizado y de Home, Ajustes › General › «Maximized window» y el botón maximizar de la barra de ventana, con sus 21 textos y estilos (`rlc-wp-*`, `rlc-home-wallpanel`). Las preferencias `wallpapers` y `maximized` y los fondos `kind: 'local'` guardados se ignoran (se ve el fondo del tema). `MediaBackground` ya no tiene `poster` ni `onFail`, que solo usaban esos fondos. El ayudante (`install-helper.cmd`, `rlc-helper.ps1`) sigue solo en `plugins\ReimaginedLC`, apagado y sin instalar |
| tests (`src/**/*.test.*`, `src/test/fixtures.ts`) | al día con todo lo anterior y en inglés: títulos, datos de prueba y textos esperados; nombres de ejemplo Fulano, Beltrano, Zeca, Sicrano y Ciclano → Fred, Bob, Zack, Sam y Cody |
| `vite.config.ts` | sin minificar y repartido por áreas en vez de un `core` único de 630 KB (ver abajo); sin el plugin `copyToPengu` ni el proxy de desarrollo. `app/` sale también sin comentarios: `experimental.attachDebugInfo: 'none'` quita las marcas `//#region`, `output.comments: false` y el paso `no-annotations` quitan las anotaciones `/* @__PURE__ */` y `/* @vite-ignore */` (solo son pistas para minificadores; no cambian lo que se ejecuta) |
| autoría y créditos (2026-11-30) | autor **Hins**: `package.json` (`endfield-reimagined`, `author`, `contributors` con Gian (kyso1)), `LICENSE` (se mantiene «Copyright (c) 2026 Gian» y se añade «Copyright (c) 2026 Hins»), descripción de la fila Version («Endfield · Nocturno interface by Hins, built on ReimaginedLC by Gian (kyso1) under the MIT license.») y cabecera `@author Hins` del `index.js` del plugin. Nuevos `CREDITS.md` (ReimaginedLC, artistas de los 26 fondos y 9 estandartes, fuentes, marcas de Riot y Hypergryph/Gryphline) y `public/endfield/fonts/OFL.txt` (licencia de Urbanist y Archivo; copyright leído de los propios woff2). Carpeta para compartir: `DocumentsEndfield Reimagined (Hins)` (plugin + fuente + README) |
| `package.json`, `scripts/endfield-deploy.mjs` | `npm run build:endfield` (actualiza app/ en su sitio: con el cliente abierto Windows no deja renombrar la carpeta). Fuera los scripts que no se usan (`test:loader`, `build:loader`, `build:cdn`, `manifest`, `test:tools`, `test:src`, `dev:client`, `mock`, `dev:mock`, `lcu:types`, `dump:*`) y la dependencia `ws` |

Borrado del repositorio original porque no hace falta para compilar ni probar: `tools/`, `docs/`, `.github/`, `helper/`,
`index.html`, el cargador con actualización desde GitHub (`loader/index.ts`, `loader/index.test.ts`, `vite.cdn.config.ts`,
`vite.loader.config.ts` y, desde el 2026-11-30, también `loader/shared.ts`), `scripts/manifest.ts`, `README.md`, `README.pt-BR.md`,
`README.zh-CN.md`, `AGENTS.md`, `CLAUDE.md` y `CONTRIBUTING.md`. Tampoco se guarda ya `endfield.patch`: para llevar estos
cambios a otra versión, comparar con el respaldo del fuente original.

## Cómo queda `app/`

El original juntaba todo lo que se carga al abrir en `core-<hash>.js` (630 KB minificado). Ahora cada módulo va al archivo de
su carpeta de `src/` (`vite.config.ts` › `areaOf`):

| Archivo | Contenido (carpeta del fuente) |
|---|---|
| `index.js` | entrada: `init` / `load` (`src/index.ts`) |
| `shell.js` | armazón: arranque, rutas, ventana, capa sobre la interfaz de Riot (`src/shell`) |
| `theme.js` | motor de temas y fondos (`src/theme`) |
| `ui.js` | piezas comunes de interfaz (`src/ui`) |
| `styles.js` | todo el CSS como texto (`src/ui/styles.css` + `src/ui/css/*.css`, separados por pantalla en el fuente) |
| `lcu.js`, `plugins.js`, `data.js` | acceso a la LCU, plugins de la tienda, datos estáticos |
| `i18n.js`, `i18n-en-US.js` | textos de la interfaz |
| `endfield.js`, `endfield/` | la piel y las pantallas Endfield (`src/endfield`) y sus recursos (`public/endfield`) |
| `vendor.js` | Preact y señales (`node_modules`) |
| `screens-*.js` | las partes de cada pantalla que se cargan al abrir |
| `Settings.js`, `Profile.js`, `PostGame.js`, `ChampSelect.js`… | pantallas que se cargan al entrar en ellas |

Rolldown separa cada área sin arrastrar dependencias (`includeDependenciesRecursively: false`) y con orden de ejecución estricto
entre archivos (`strictExecutionOrder`), como recomienda para este caso. En los tests, `test.css.include` deja a vitest leer
los CSS de `src/endfield/css` (por defecto los cambia por texto vacío).
