# Endfield Reimagined

By **Hins**. An Endfield · Nocturno interface for the League of Legends client, made as a
[Pengu Loader](https://github.com/PenguLoader/PenguLoader) plugin. It is built on
[ReimaginedLC](https://github.com/kyso1/ReimaginedLC) 0.2.37 by **Gian (kyso1)**, under the MIT license.

![Post-game screen](screenshots/postgame-victory.webp)

## What's in this folder

```
plugin/Endfield Reimagined/   the ready-to-use plugin (index.js + app/)
source/                       the source code to rebuild app/ (no node_modules, no build output)
screenshots/                  how it looks
LICENSE                       MIT, with the original ReimaginedLC copyright notice
CREDITS.md                    ReimaginedLC, artists, fonts, trademarks
```

## Install

1. Install Pengu Loader and activate it for League of Legends.
2. Copy `plugin/Endfield Reimagined` into Pengu Loader's `plugins` folder.
3. Turn off any other plugin that replaces the client interface, such as the original ReimaginedLC.
4. Reload the client with Ctrl+Shift+R, or restart it.

Ctrl+Shift+L turns the interface on and off at any time; Pengu's command bar does it too (Ctrl+K, then
"Endfield Reimagined: toggle"). Settings live in the client's own
Settings screen, under General, Appearance, Plugins and the other sections.

This is a frozen build: it never downloads updates.

## Build from source

You need Node.js 24.2 or newer.

```
cd source
npm ci
npm test
npm run build
```

`npm run build` type-checks the code and writes the app to `dist/ReimaginedLC`. Copy that folder's contents into
`plugin/Endfield Reimagined/app`.

`npm run build:endfield` does the same and then installs it straight into
`C:\Program Files\Pengu Loader\plugins\Endfield Reimagined\app`. If Pengu Loader is somewhere else, set the
`PENGU_DIR` environment variable to its folder first. The plugin folder (with its `index.js`) must already be there.

`source/ENDFIELD.md` lists every change made to ReimaginedLC, file by file.

## License and credits

The code is MIT licensed: see `LICENSE`. The artwork is fan art that belongs to its artists and is not covered by the
MIT license. The fonts are under the SIL Open Font License. Full list in `CREDITS.md`.

Endfield Reimagined is a fan project. It is not endorsed by or affiliated with Riot Games, Hypergryph or Gryphline.
