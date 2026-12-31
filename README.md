# UNNAMED · The Ashen Accord

**[Play in your browser](https://unnamed-ashen-accord.reflectiveblackbird512.chatgpt.site)** · [Controls](#controls) · [Run locally](#run-locally) · [Credits](CREDITS.txt)

*“What do you do when nobody is commanding you?”*

Seraveth once guarded the bridge between Heaven and Hell. Then he met Nyra, the keeper of Hell’s ember gardens. For loving her, he lost his wings, his name and the woman who asked him that question.

You wake in the Pit of Arrival with a broken chain around your wrist. A spark of Nyra still speaks when you rest. How much of her voice will you hear by the time you reach Heaven?

A first-person dark fantasy game created and written by **Sarthak Sharma**.

## First steps

Use a WebGL 2 browser with hardware acceleration enabled. A keyboard, mouse and headphones are recommended. Touch controls appear on supported devices.

1. Wait for the loading bar to fill, then press **Enter** or tap the prompt.
2. Read **Before the Fall** and continue once more to reach the menu.
3. Choose **Begin descent** for the seven-chapter campaign. **Continue** resumes a saved run.

For a shorter session, choose **Arena duels** for a boss fight or **Chapters** to select a chapter. **Wander the Vale** lets you explore at your own pace. Press **L** there to open Nyra’s story.

Progress lives in your browser’s local storage. Players using different profiles or devices keep separate saves. Returning to the same site in the same browser profile loads that profile’s progress. The hosted game, GitHub Pages and a local copy have separate saves. Clearing site data erases the save for that site.

## Controls

| Action | Keyboard and mouse |
| --- | --- |
| Move / sprint | W A S D / hold Shift |
| Look | Mouse or arrow keys |
| Strike or fire / zoom | Left click / hold right click, or Z / B |
| Heavy attack / reload | X / R |
| Select / previous weapon | 1–5 or scroll / V |
| Weapon wheel | Hold Tab, move the mouse, release Tab |
| Jump / spread wings | Space / hold Space |
| Dodge or ember dash | C |
| Finish, remember or use a gate | E |
| Chain pull / fire shot / restore light | Q / F / G |
| Read the lore / turn pages in the Vale | L / [ and ] |
| Skip a cinematic | Space |
| Toggle HUD / pause | H / Esc or P |

Weapons and powers become available as the story progresses.

## Run locally

The checked-in game is ready to serve. From the repository root, start an HTTP server with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

On Windows, run `py -m http.server 8000 --bind 127.0.0.1`. Open [the local game](http://127.0.0.1:8000/) and keep the terminal open while playing. Press Ctrl+C to stop the server.

## Files and hosting

For static hosting, keep [index.html](index.html), [audio/](audio/) and [CREDITS.txt](CREDITS.txt) together. The game uses relative paths, so it can run under a repository subdirectory. Keep `.nojekyll` in the root when serving from a GitHub Pages branch. The server should support byte-range requests for streaming MP3s.

| File | Contents |
| --- | --- |
| [src/index.html.in](src/index.html.in) and [src/style.css](src/style.css) | Screen structure, script order, controls and interface styling |
| [assets/logo_white.webp](assets/logo_white.webp) | Original white logo, embedded when building the page |
| [arrival.js](src/arrival.js) and [wild.js](src/wild.js) | Procedural opening sky, embers, terrain and vegetation |
| [render.js](src/render.js), [weather.js](src/weather.js) and [places.js](src/places.js) | WebGL shaders, weather and environments |
| [game.js](src/game.js), [play.js](src/play.js) and [tactics.js](src/tactics.js) | Input, gameplay loop, campaign and enemy decisions |
| [story.js](src/story.js), [direction.js](src/direction.js) and [chronicle.js](src/chronicle.js) | Cinematics, camera direction and lore |
| [audio/](audio/) and [mixer.js](src/mixer.js) | 15 music cues, loop points, levels and transitions |
| [fieldrecordings.js](src/fieldrecordings.js) | Packed sound effects and environmental ambience |

The backgrounds are drawn by the game. The logo, shaders, scripts and effects bank are embedded in the release HTML. Only the music streams from separate files.

## Edit and verify

Edit the files under `src/` or replace the logo in `assets/`. Rebuild from the repository root with Python 3, then commit the regenerated `index.html` with the source changes.

```sh
python3 tools/build.py
python3 tools/build.py --check
node tests/startup.cjs
node tests/saves.cjs
```

The build uses the Python standard library. The check compares the generated page byte for byte and checks the music files and credits. The Node.js tests use stand-ins for browser APIs to exercise the intro, menu, save isolation and ambient sound rules. Use a real WebGL browser to check visuals and sound after changing those systems.

## Credits

**Created, developed and written by Sarthak Sharma**<br>
Code credited to GPT-6.3 Astra<br>
Music by [Scott Buckley](https://www.scottbuckley.com.au/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

See [CREDITS.txt](CREDITS.txt) for the recordings, edits, sound effect creators and source links. Keep those credits with the game. The music licence applies to the credited music.
