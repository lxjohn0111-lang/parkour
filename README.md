# NEZUMI — Rooftop Escape

A first-person rooftop parkour stealth game for the web, built for CrazyGames.

You are the Rat, a phantom thief in old Edo. Every night ends the same way: with the
magistrate's strongbox under your arm and the whole night watch between you and the kite
that carries you out of the city. Run the tiled roofs, stay out of the lantern light,
and do not get caught.

## Play

* **Every night is a job, then a chase.** Steal a treasure from a guarded roof, assassinate a
  marked official, pickpocket a courier, or light three rebel beacons. The moment the job is
  done the bells ring, the sky burns red and **the Hound** (追手), the shogun's own shinobi, runs
  your exact route after you. Keep moving or he catches you.
* **Tricks and combos.** Mid-air flips (front, back, sideways, doubles), takedowns from behind,
  Death From Above, Leap of Faith into straw carts, slide-unders, wall runs, huge gaps, close
  calls. Every trick feeds a combo with rank stamps (良 NICE → 伝説 LEGENDARY); bank it for score
  and koban, or lose it all to a hit or a botched flip. Big moments drop into slow motion.
* **Never the same night.** 12 campaign nights with different jobs, skyline profiles (ascent,
  descent, valley, peaks) and weather (rain with lightning, snow, blossom storm, mist), plus
  Endless and a Daily Night that roll their own. Two bonus contracts per night.
* **Stealth**: sentries, street patrols and fire-tower lookouts with visible lantern light.
  Stay in a roof's shadow, sneak, snuff lanterns with shuriken, vanish in smoke or straw.
* Three seals per night (Escaped, Ghost, Contracts), a rank, eight upgrade lines in the
  Hideout, and one hidden lucky cat per night.

| Action | Keyboard / mouse | Touch |
| --- | --- | --- |
| Run / look | `W A S D` / mouse | left stick / drag right side |
| Leap, climb, wall kick · flip (again in mid-air) | `Space` | LEAP |
| Sneak, slide, roll | `Shift` (or `C` to toggle) | SNEAK |
| Takedown (close behind a guard) · shuriken | left click or `F` | STRIKE / STAR |
| Smoke bomb | `Q` | SMOKE |
| Grappling hook | `E` or right click | HOOK |
| Back to checkpoint | `R` | pause menu |
| Pause | `Esc` or `P` | II |

## Run it locally

No build step. Serve the folder with any static server and open it:

```bash
npx serve .
```

(ES modules need `http://`, so opening `index.html` straight from disk will not work.)

## Publish on CrazyGames

The ready-to-upload build is in **`crazygames/`** (and the same files zipped as
**`crazygames.zip`**, with `index.html` at the root of the zip). Upload that zip, or the
contents of the folder, as the game build. It is 9 files and about 0.9 MB (320 KB zipped):

| File | |
| --- | --- |
| `index.html` | the page, with the CrazyGames SDK v3 script tag |
| `game.js` | all game code and three.js in one minified script |
| `style.css`, `fonts/` | styles and the two web fonts |
| `LICENSES.txt`, `fonts/OFL-*.txt` | third-party notices |

Rebuild it after changing the game:

```bash
python3 tools/build-crazygames.py
```

(needs Node for `npx esbuild`; pass an esbuild path and a `three/build/three.module.js`
from the `three` npm package as arguments for a smaller build.)

SDK v3 integration lives in `js/sdk.js` and `js/save.js`:

* **Progress is saved with the CrazyGames data module** (`SDK.data.getItem/setItem`), so it
  follows the player's CrazyGames account. Saved: koban, unlocked nights, ranks, seals, lucky
  cats, upgrades, wrist wrap, Endless and Daily bests, settings. Writes are debounced, skipped
  when nothing changed, and flushed when the tab is hidden or closed. Progress a player already
  had in this browser's localStorage is moved into the data module on first launch.
  Without the SDK (ad blocker, other hosts) the game falls back to localStorage.
* `SDK.init()` on boot, `loadingStart` / `loadingStop` around world generation.
* `gameplayStart` when the player first moves in a night (not when the level appears), and again
  on resume / revive; `gameplayStop` when play stops (pause, tab hidden, captured, escape, menu).
* `happytime()` on an S rank or a newly earned seal.
* Audio is muted while an ad plays and follows the platform's mute setting.

### Ads

Placed for CrazyGames' ad guidelines: nothing interrupts live play, rewarded ads are always the
player's choice and only pay out when the ad finishes, and banners sit on menus and end screens
only, in the game's own ink-and-gold frame with an "Advertisement" label.

| Kind | Where |
| --- | --- |
| Midgame | Before a night starts: RUN, DAILY NIGHT and ENDLESS on the main menu, every night in the Nights list, next night, retry, restart. Never on the way back to the menu (that is navigation) and never during play; the SDK's own frequency cap decides whether one plays. |
| Rewarded | Revive in place (once per run) · double koban on the results screen · "gear up" (+3 shuriken, +1 smoke next night) · restock in the pause menu (once per run) · +60 koban in the hideout (every 3 minutes) |
| Banner | Results · captured screen · hideout. Not on the main menu (players leave it too quickly for a banner to render). |

Banners use `requestResponsiveBanner` on a container sized to a standard ad size. A size is only
used when the whole container is on screen without scrolling, otherwise no banner is requested.
A container is refreshed at most once a minute and cleared when its screen closes.
If a rewarded ad does not play (too soon, already playing, none available) the player gets a
short message and keeps the button.

### First-time players

A fresh player skips the menu and lands straight in a short training night (`TUTORIAL` in
`js/config.js`, prompts in `js/tutorial.js`). One prompt at a time, a key and a word: run, jump the
gap, flip, take down a practice guard, grab the loot, run to the kite. Each prompt clears the
moment the move is done (+5 koban and a chime). It can be skipped, and it can be replayed from
Settings. When it is finished or skipped the save remembers it, and the player goes on to night 1.

Every SDK call is guarded, so the game also runs where the SDK is missing or disabled.

## Project layout

| File | What it does |
| --- | --- |
| `js/main.js` | Boot, game state, frame loop, scoring |
| `js/gfx.js` | Renderer: 3-band toon lighting, depth-based ink outline, bloom, sky |
| `js/world.js` | Procedural district generator and the collision world |
| `js/props.js` | Building parts: roofs, facades, trees, stalls, landmarks |
| `js/geo.js` | Flat-shaded vertex-colour geometry builder |
| `js/player.js` | First-person parkour controller and view-model arms |
| `js/actors.js` | Night watch AI, detection, projectiles, pickups, particles |
| `js/audio.js` | Synthesised sound effects and adaptive music (no audio files) |
| `js/ui.js`, `css/style.css` | HUD, menus, hideout, results |
| `js/config.js` | Palettes, nights, upgrades, guard barks |
| `js/sdk.js`, `js/save.js`, `js/input.js` | CrazyGames SDK wrapper, saves, input |
| `js/touch.js` | Touch joystick (left half) and drag-to-look (right half) |
| `js/mission.js` | Nightly jobs (steal, assassinate, pickpocket, signal) and bonus contracts |
| `js/hunter.js` | The Hound: the pursuer that runs the player's own route |
| `js/combo.js` | Trick combos, rank tiers, banking |
| `js/tutorial.js` | First-time training night prompts |
| `js/weather.js` | Rain with lightning, snow, blossom storm, mist |
| `js/diag.js` | Touch diagnostics saved to the artifact's database; inactive outside claude.ai |

## Credits

* [three.js](https://threejs.org) (MIT), bundled in `vendor/three.min.js`.
* Fonts: Oswald and Yuji Syuku, both under the SIL Open Font License 1.1.
  `fonts/brush-subset.woff2` holds only the glyphs the game uses; regenerate it with
  `tools/subset-fonts.py` after changing any Japanese text.
