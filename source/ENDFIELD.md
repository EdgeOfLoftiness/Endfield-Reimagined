# Endfield Reimagined — source

Source of [kyso1/ReimaginedLC](https://github.com/kyso1/ReimaginedLC) `v0.2.37` (MIT, see `LICENSE`) with the
Endfield · Nocturno changes. It builds the plugin's `app/` folder.

## Build

```
npm ci --ignore-scripts      first time only
npm run build:endfield       type-check, build and install into <Pengu>\plugins\Endfield Reimagined\app
npx vitest run               run the tests
```

`app/` is generated: do not edit it by hand. Reload the client after installing.

## Changes from v0.2.37

| Area | Change |
|---|---|
| Theme | only `endfield-nocturno`, with 26 signed wallpapers; no custom themes, theme editor, JSON import or custom CSS |
| Endfield skin | `src/endfield/` (styles and screens) and `public/endfield/` (fonts, banners, rank emblems, logo) |
| Home | Riot's buttons open the app's own screens: Sanctum, Crafting, Store and the mode picker |
| Lobby | Endfield player cards, a small button on your card to choose your banner, + INVITE / WALLPAPER and a season plate on hover |
| Modes | Classic Rift, Other modes and Co-op vs. AI hidden (Settings › General › All game modes shows them); creating a lobby opens it |
| Champ select | Champion / Map button, search and Mastery / Name sort in the champion drawer, a timer wave on your pick turn |
| Profile | Endfield dossier, CUSTOMIZE drawer and a SoloQ tab with client and op.gg stats |
| Post-game | FIELD REPORT |
| Ranks | 2019 rank emblems |
| Ready check | stops the "accepted" sound that Riot's client can leave looping |
| Shortcut | Ctrl+Shift+L turns the interface on and off (Pengu uses F12 for DevTools) |
| Branding | Endfield boot screen; notices and the command bar say "Endfield Reimagined" |
| Removed | updater, Wallpaper Engine helper, Maximized window, original profile customization, Portuguese, Quicksand font, unused texts |
| Code | English only, no comments; `app/` is not minified and is split by area |
| Tests | cover every change above |
| Credits | by Hins, built on ReimaginedLC by Gian (kyso1); `CREDITS.md` lists artists, fonts and trademarks |

Also removed from the original repository: `tools/`, `docs/`, `.github/`, `helper/`, the GitHub update loader and the
original READMEs.

## `app/` layout

| File | Contents |
|---|---|
| `index.js` | entry point |
| `shell.js`, `theme.js`, `ui.js`, `lcu.js`, `i18n*.js` | one file per `src/` folder |
| `styles.js` | all the CSS |
| `endfield.js`, `endfield/` | the Endfield skin and its assets |
| `vendor.js` | Preact |
| `screens-*.js`, `Settings.js`, `Profile.js`… | screens |
