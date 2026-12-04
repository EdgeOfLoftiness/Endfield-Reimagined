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
| Endfield skin | `src/endfield/` (styles and screens) and `public/endfield/` (fonts, banners, rank emblems, logo, match found music) |
| Home | COMMAND DECK by default: name and level, rank with LP gained today, today's session, last game, recent form and daily/weekly missions |
| Home | DECK / BULLETIN switch; Bulletin is Riot's featured page, whose buttons open the app's own screens: Sanctum, Crafting, Store and the mode picker |
| Lobby | Endfield player cards, a small button on your card to choose your banner, + INVITE / WALLPAPER / MUSIC and a season plate on hover |
| Lobby | MUSIC mutes the background music in one click; its panel has the music and client volumes and what is actually heard |
| Lobby | 41 card images cropped from Arknights: Endfield illustrations (39 Operator Snapshots, 2 from the Over the Frontier gallery); the picker scrolls and opens at yours |
| Modes | Classic Rift, Other modes and Co-op vs. AI hidden (Settings › General › All game modes shows them); creating a lobby opens it |
| Champ select | Champion / Map button, search and Mastery / Name sort in the champion drawer, a pulse from the screen edges, behind the UI, every second of your pick turn |
| Champ select | No ban: first tile of the ban grid, as in the official client; the Ban button then locks the ban with no champion |
| Champ select | Rune editor below the timer and above the bar, with both teams visible at the sides; it closes when the game starts |
| Champ select | Two buttons in the bar, as in the client: Recommender and Editor |
| Champ select | Runes Quick view: every rune as an icon in a fixed grid, description in a floating card on hover |
| Champ select | Runes Detail view: your page with descriptions; clicking a rune shows its options in that same row |
| Champ select | Recommender: the pages the game itself recommends for your champion and assigned lane, plus OP.GG on the same cards with an Against filter; one click uses a page; shortcuts below the editor |
| Champ select | 3D map scenes capped at 30 fps |
| Champ select | Team cards, rune grid and rune descriptions grow with the room a bigger window gives |
| Champ select | Rune editor backdrop: a random Endfield wallpaper, blurred and dimmed by its brightness, with its artist credited |
| Profile | Endfield dossier, CUSTOMIZE drawer and a SoloQ tab with client and op.gg stats |
| Profile | Ranked tab: Solo/Duo and Flex plates, server ladder position and every past season |
| Profile | Decay bank per queue on your plates and a warning on your profile when decay is near |
| Post-game | FIELD REPORT |
| Post-game | FIELD REPORT for supports: vision and utility, a support lane duel and support-first lobby spread instead of damage and gold |
| Post-game | FIELD REPORT macro: objective control (on the kill, through the fight that won it, or around it), teamfights converted within 1:30, map control with minute-by-minute positions and enemy jungle time before 15 |
| Profile | Match history: each game opens with a Field report tab |
| Profile | SoloQ reads your own replays (.rofl): wins vs losses, lane pressure against your lane opponent, ability casts, pings, objectives, healing and time dead |
| Profile | SoloQ replay archive: which games have a replay, and a download for the missing ones of the current patch |
| Profile | Replays are read through a `plugins\Endfield Replays` link to the client's Replays folder (`mklink /J`) |
| Profile | RUNES in SoloQ and in the FIELD REPORT: what each rune added and its share of your damage, healing, shielding or gold |
| Post-game | LOBBY SPREAD ranks TAKEN / MIN from least to most for bot and mid |
| Post-game | Self healing and healing on allies shown apart |
| Post-game | A match history FIELD REPORT adds the replay's stats when the replay is on disk |
| Profile | SoloQ replays also show CC dealt, champion damage taken and XP against your lane opponent, secured epic monsters, useful wards and item damage |
| Post-game | TAKEN / MIN counts only damage from champions when every player has it |
| Collection | Champion tiles without blur or hover lift, so fullscreen no longer flickers when the mouse moves |
| Loot | Sanctum banners with an animated splash (.webm) play it as a video instead of showing black |
| Ranks | 2019 rank emblems |
| Ready check | plays an excerpt of "Defying Stillness" from the Endfield soundtrack instead of Riot's ready check sounds |
| Ready check | stops the "accepted" sound that Riot's client can leave looping |
| Music | "The Planter's Trace" from the Endfield soundtrack loops seamlessly on every screen; it stops for ready check, champ select and games, and drops to 20% while the client is in the background |
| Music | Riot's client music (home, events, login, champ select) is silenced while the interface is on |
| Sound | Riot's enter-lobby and banner sounds are silenced while the interface is on; every other client sound stays original |
| Music | Radio: 9 Endfield soundtrack tracks with repeat one, playlist and shuffle; MUSIC in the lobby shows the track with previous/next |
| Field ops | New rail entry with four tabs: SESSION, SQUAD, REPLAYS and RADIO |
| Field ops | SESSION: today's games with LP per game, today's totals and the last 7 days |
| Field ops | SQUAD: record, win rate, your KDA and usual queue with each friend and frequent allies, from op.gg (up to 200 games, any queue) plus the newest client games |
| Field ops | SQUAD shows each source while it loads (client games read, op.gg page by page) and how it ended: all games, page limit, a failed page, no data or off; it says when numbers will still change |
| Field ops | REPLAYS: your last 20 games with download and watch |
| Friends | Spectate: an eye on friends in a game you can watch and in their menu; it checks the game, enters, retries alone while it is not ready yet and says what is happening |
| Friends | Spectator delay: a waiting room with the Endfield mark, countdown and progress, both teams lane by lane (champion, spells, your friend marked) and Leave, instead of someone else's champ select with no way out |
| Friends | The spectator delay opens straight into the waiting room, never the 3D champ select: it is recognised by entering champ select from home, by a spectate of ours in progress, or by the session itself |
| Friends | Spectate never hangs: requests time out, a second click or a second launch is ignored, a failed launch is acknowledged, and the game screen has Quit spectating like the client |
| Game | A game that fails to launch says so with Back, instead of an unknown screen with no way out |
| Friends | Spectate from a lobby says the client does not allow it and offers Leave lobby & watch; refusals that retrying will not fix stop at once |
| Lobby | Leave works around Riot's CONTENT_RESPONSE_MISMATCH: the party is already gone, so one party call makes the client drop the ghost lobby |
| Chat | Room chat grows with the screen: in the lobby it fills the space above the cards, in post-game it is a full-height side panel and the report moves over |
| Chat | Room chat shows one compact line per message; message times appear on hover in every chat |
| Chat | New messages only scroll the chat down if you are already at the bottom or wrote them; otherwise a "new messages" button appears |
| Chat | Room chat hides while the modes screen or the custom game list is open |
| Lobby | Right-click a player card for Riot's menu: View profile, Send friend request, Block; the party owner also gets Promote, Kick and invites |
| Lobby | Invite works like Riot's dialog: Game Name + Tagline filter, Enter invites by Riot ID, Recent and friend groups, check several and Send invites |
| Credits | Every illustration lists its artist and its official source (Over the Frontier number or Operator Snapshot); Radio shows every artist of each track |
| Loot | Purchase champion on a skin shard opens the store on that champion |
| Loot | Unlock and other essence costs are off when you can't afford them, with how much is missing |
| Settings | one page with a side index (Client / In game), a search box (Ctrl+F), ON/OFF switches and a one-click mute on every volume |
| Settings | Sound shows the client's own audio: master, music and effects |
| Settings | Riot's client settings that were missing: window size, close client during game, ability previews, crash reports, client and game version, repair |
| Settings | Interface size: a window bigger than 1280 × 720 gives the layer real room instead of only zooming it (More room, Balanced, Like the client) |
| Settings | New sections: Voice (auto-join, mute on join, input mode, push-to-talk keys, microphone), Privacy (anonymous mode, private profile), Blocked players, Replays folders |
| Settings | Notifications for invites from non-friends, collection and esports; more unread messages; pick quote, ban quote and ambient sound |
| Stability | A screen that fails retries by itself three times before showing an error; champ select only hands over to Riot's if it keeps failing |
| Stability | A failing panel (chat, friends, queue, music, Endfield panels) hides alone and comes back without taking the interface down |
| Stability | A short drop in the client's answers keeps the current screen instead of showing Riot's for a moment |
| Stability | Home links that open a Riot-only screen no longer switch the interface off; a notice explains Ctrl+Shift+L |
| Stability | When Riot's client starts without logging in (no name, icon, friends or lobby), a notice says it is connecting and shows login, config, account, friends and play |
| Stability | If that start stays stuck for a minute it says so and offers Show Riot's screen and Close client; once it connects, the interface reloads by itself |
| Performance | The app re-renders only when what it shows changes, not on every champ select, chat or lobby event |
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
