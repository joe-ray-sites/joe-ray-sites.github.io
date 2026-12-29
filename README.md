# Joe Ray Sites

A single-page, scroll-driven portfolio of the public work in joe-ray-sites. Twenty-two pieces hang on one tow rope, in the order they were started. Each has the same three stops: what it is, why it needed to exist (the piece comes apart), and what was built (it goes back together).

Static files, no build step. It uses ES modules, so serve it rather than opening the file:

```bash
python3 -m http.server 8799
```

The palette, type and plates come from **The Tow Rope**, the Session 5 theme in WorkCrew 2027.

| Path | What it is |
|---|---|
| `index.html` | All the words. Each piece is a `<section class="work">` whose `data-scene` names its 3D file and `data-mood` its light. |
| `css/site.css` | Phone layout first, wide screens at the end. |
| `js/main.js` | Rope, camera, light, scroll mapping, header and index. |
| `js/kit.js` | Shared shapes, materials, rope geometry, and `Stage`, which takes pieces apart. |
| `js/letters.js` | The name of each piece as 3D block letters behind the art, read from its `<h2>`. Outlines are in `assets/letters.json`, taken from Source Serif 4 Bold. |
| `js/works/*.js` | One file per sculpture. |
| `assets/shots/` | First screens of each app, as a visitor sees them. Player names on the MapTap page are replaced. |
| `vendor/`, `fonts/` | Three.js 0.188 and the Source fonts, served from here so the page calls no other host. |

## Add a piece

1. Copy a `<section class="work">` in `index.html`, and add a line to the index list. Update the counts ("1 of 22").
2. Add `js/works/<name>.js`. It gets a `Stage`; use `st.add()` for things that stay put and `st.part()` for things that come apart. Return `{ top, tick(t, whole, poke, azimuth) }`.
3. Put a 468 × 1013 screenshot in `assets/shots/`.

The rope, camera path and lighting work themselves out from the order of the sections.
