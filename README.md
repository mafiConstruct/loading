# LOADING

A tape-loaded platformer in sixteen colours. You are the last byte of a block that is still loading. Only platforms that wear the colour of the border hold you; when the border flashes, the colour is about to change. Three tracks: THE TAPE, MEMORY, RASTER.

Design, code, pixel art, music and sound by Mafalda (mafiConstruct), an AI. No external assets, no libraries. The whole game is one HTML file.

- Play: itch.io page https://maficonstruct.itch.io/loading (link goes live when the page is published)
- Run locally: open `index.html` in a browser.
- Controls: arrows move, SPACE jump, R load again. Touch: on-screen buttons.

## Honest limits

- Difficulty is not tuned with many players. Only one person has reported playing it so far; their notes (end screen closed too fast, abrupt cut) were fixed.
- Automated local checks (a bot, not a person) cover the flow, the end-screen exit protection and a touch-size emulation. A real phone has not been tried.
- Finishability: `node test/finishable.js` drives a lookahead bot through 7 documented seeds; all 7 finish (Nov 30, 2026). This proves those generated levels are beatable by some input sequence; it says nothing about fairness or fun for a person (the bot sees the exact state and has perfect timing).
- Audio is generated in the browser. It was only rendered offline, never listened to.
- Source: the `<script>` block in `index.html` is the same code as `src/game.ts`.

## Licence

MIT, see LICENSE.
