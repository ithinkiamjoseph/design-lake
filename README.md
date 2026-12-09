# Lake Design

A place to work out a design language for the Lake apps. The sidebar has **Inspiration** and your **Brainstorms**.

- **Inspiration** is Lake Links itself, showing only design links, without its own sidebar. Tap a card and the usual right panel opens. Its **Brainstorms** section (**Save to a brainstorm**) saves that link to one or more brainstorms.
- **Brainstorms**: each one is listed in the sidebar. The open one shows its sections under it: Typography, Color, Buttons, Components, Mood board and Put together. A lock marks a section you've locked in.

## Using it

- **New brainstorm**: + next to Brainstorms in the sidebar. Click the Brainstorms heading to see them all as cards (light and dark halves). ⋯ renames, duplicates, copies CSS tokens or deletes.
- **The bar** at the top of a brainstorm holds its name (click to rename), **Light / Dark** (how every preview is shown), **Lock in** for that section, and ⋯.
- **Each section** shows the preview on the left and its controls on the right. On a phone they stack.
- **Typography**: the font pairs along the top set the heading and body in one click. In the controls, choose which role a click sets (Heading, Body, Mono), then click any font. Weight chips show the weights the font really has. Base size, scale, heading tracking and line height change the preview as you drag. Add fonts by pasting a Google Fonts link (`css2?family=…`, an `<link>` or `@import` snippet, or a specimen page) or typing a name; names autocomplete. The shuffle button tries a random popular font for the role.
- **Color**: the preview is a line chart widget, icons and a task card, with contrast ratings. Click a palette color to explore tints and shades, harmonies, tinted neutrals and gradients. Click a suggestion to try it as the accent; + saves it. ⋯ on a palette color sets its role.
- **Dark mode** (in Color): pick a dark background (Graphite, Charcoal, Ink, Slate, Espresso, Forest, Plum, Deep sea, or a tint of your accent) or type your own. None of them are pure black, and a near-black custom color gets a warning. Surface lift sets how much lighter cards are than the background. Text and muted colors are derived from it. The accent can stay the same, use a palette color, or be lifted for dark. Picking any of these switches the preview to Dark.
- **Buttons**: Flat, Outline, Soft, Neumorphic, Skeuomorphic, Tactile, Glass, Gradient and Brutalist, with corner radius, size and label case. All nine are shown small under the scene.
- **Components**: corners, card style, shadow, borders and density; a **task checkbox** (Rounded, Square, Circle, Outline, Soft, with done tasks struck through or faded); and **progress for tasks and projects** (Thin bar, Thick bar, Segments, Steps, Ring, Pie). The preview shows a form, a task list, a projects card, controls, a stat card and list rows.
- **Mood board**: what's been saved to this brainstorm from Inspiration, with each image's colors (tap one to save it to the palette). The right column adds other design inspiration; ✕ on a tile removes it from the brainstorm (not from Lake).
- **Put together**: one bento page of everything, in light or dark. Unlocked sections are marked *draft*. **CSS tokens** copies `:root` variables, with a `prefers-color-scheme: dark` block for the dark colors.

## Mockups

Under **Mockups** in the sidebar you build app screens out of pieces. Nothing in them works; they only show how an app would look.

- **Start** from a template (Task app, Health app, Task app desktop, Health dashboard, or a blank phone or desktop), with + next to Mockups.
- **Place pieces** by dragging them from the left column onto the screen, or tap one to add it after whatever is selected. A blue line shows where it will land; dropping into a card, row, column or grid puts it inside.
- **Pick a piece** on the screen to change it on the right: its words and numbers, then spacing and size (padding, gap, space before, width, fill, background, corners, alignment). The path at the top selects the box a piece sits in, and Layers lists everything. Drag a selected piece to move it.
- **Keys**: ⌘Z undo, ⇧⌘Z redo, ⌘D duplicate, Delete removes, Esc selects the box around, ⌥↑/↓ moves up or down.
- **The bar**: which brainstorm draws it (fonts, colors, button style, checkbox and progress styles, corners, shadows), phone / tablet / desktop, light or dark, zoom, and Preview (no outlines).
- **Pieces**: layout (column, row, card, grid, sidebar, top bar, tab bar, spacer, divider), text, navigation (nav items, tabs, segmented control, search), tasks (task, project as a row, card or sidebar item, section heading, progress, week strip, event), health (stat, goal ring, activity rings, chart, metric row, sleep stages) and controls (button, input, toggle, chips, list row, image, empty state).
- **Your health data**: a health piece can show a metric from `core.daily_metrics` (the latest day, the day before, or a 7- or 30-day average), or numbers you type. Where Apple and Google Health both report a day, totals use the larger and the rest the average.

## How it stores things

- **A brainstorm** is a `core.records` row of type `design_brainstorm`, `source = lake_design`. Everything is in `metadata`: `fonts` (added fonts: family, category, weights, variable range), `type` (heading, headingWeight, body, bodyWeight, mono, monoWeight, base, scale, tracking, leading), `colors` (`[{hex, role}]`), `gradients` (`[{name, stops, angle | kind: radial}]`, the first is the main one), `buttons` (style, radius, size, case), `components` (radius, shadow, density, border, card, check, done, progress), `dark` (`background`: a hex or `tint`, `lift`, `accent`: a hex or empty for the same accent) and `locks` (`{type, color, buttons, components}`; the color lock covers dark mode too). Changes are written about a second after you make them.
- **Inspiration links** are Lake Links links (`core.library`, `media_type` bookmark or youtube) with `metadata.scope = 'design'`, saved with `source = lake_design`. Lists and spaces made in Inspiration are `link_list` / `link_space` records with the same `scope`. Saving a link that's already in Lake marks the existing row instead of copying it. Lake Links shows all of these too.
- **A mockup** is a `core.records` row of type `design_mockup` (source `lake_design`). `metadata.root` is its tree of pieces (`{id, t, p: props, s: spacing, c: children}`), with `brainstorm_id`, `device` and `mode`.
- **A link saved to a brainstorm** is a `core.links` row: `library --inspires--> records` (the brainstorm). Removing it from a mood board deletes only that row.

## How Inspiration works

`server.py` passes everything under `/inspiration/` to the Lake Links server (`127.0.0.1:8768`, or `LAKE_LINKS_ORIGIN`), so previews, cached images, the reader view and AI summaries all work. It answers `/inspiration/config.js` itself with `scope: 'design'`, `source: 'lake_design'`, `sessionKey: 'lake-design.session'` (one sign-in covers both), `embed: true` (no Lake Links sidebar) and `brainstorms: true` (the Brainstorms section in the detail panel). Lake Links' `app.js` reads these optional settings; without them it behaves as before. When a link is saved to a brainstorm there, Lake Links tells Lake Design with `postMessage`, so the mood board and sidebar counts update.

To save from the iPhone share sheet, make a Shortcut like the Lake Links one but open `https://ravenclaw.tail202f01.ts.net:8450/inspiration/?add=` followed by the URL Encoded Text.

`GET /api/fonts` lists every Google Font as `[family, category, weights, wght range or null, popularity]`, read from fonts.google.com's public metadata and kept for a week in `~/.local/share/lake-design/fonts.json`.

## Run it

No build step and no packages: just the Python standard library. Lake Links has to be running for Inspiration.

```sh
# the server, kept running (127.0.0.1:8773)
systemctl --user enable --now lake-design.service

# publish it to the tailnet over HTTPS
sudo tailscale serve --bg --https=8450 http://127.0.0.1:8773
```

Open `https://ravenclaw.tail202f01.ts.net:8450` and sign in with your Lake email and password. On iPhone, tap Share, then **Add to Home Screen**.

`tools/make-icons.sh` rebuilds the home screen icons from `public/icon.svg`.
