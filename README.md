# Wild Ice

A 3D figure skating game for the browser. Pick a frozen lake or an Olympic rink, choose an outfit, and skate for sixty seconds.

## Play

Open `index.html` in Chrome, Edge, Firefox or Safari. You need an internet connection, because the page loads the three.js graphics library and its fonts from the web. There is nothing to install or build.

To play from a web link, turn on GitHub Pages: **Settings > Pages > Deploy from a branch > main > Save**. The game is then at <https://sarahs-experiments.github.io/wild-ice/>.

Play with a keyboard, an Xbox controller or touch. **How to skate** in the menu lists every move.

## Highlight reel

After each skate the game cuts a 15 second reel from the best moments, in clips of 2 to 6 seconds. Choose vertical or horizontal, then save it. Recording happens in the browser and nothing is uploaded. You can also film the whole skate, or save a picture of the lines from above.

## Physics

The top right corner shows speed, acceleration and G-force, plus height, air time, spin rate and take-off and landing force for each jump. They are worked out from the skater's own motion under 9.8 m/s² of gravity. Take-off assumes a 0.30 second push. Landing is the peak of a half-sine impact lasting 0.125 seconds. Her biggest jumps are higher and longer than real ones.

## Files

| File | What it does |
|---|---|
| `index.html` | Page, menus and on-screen display |
| `main.js` | Game loop, cameras, scoring display, filming and saving |
| `play.js` | Skating physics, moves and scoring |
| `skater.js` | The skater, her poses, outfits, skirts and hair |
| `replay.js` | Remembers each skate and picks the highlights |
| `lake.js`, `arena.js`, `forest.js` | The places |
| `ice.js`, `sky.js`, `post.js`, `fx.js` | Ice, light and effects |
| `audio.js`, `pad.js`, `util.js` | Sound, controller support and shared helpers |

## Visitor count

The page uses [GoatCounter](https://www.goatcounter.com) to count visits. It sets no cookies. Counting starts once a GoatCounter site with the code `sarahs-wild-ice` exists.

## Credits

Graphics use [three.js](https://threejs.org).
