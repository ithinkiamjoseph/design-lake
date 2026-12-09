# Lake Design

A place to work out a design language for the Lake apps. The sidebar has **Inspiration** and your **Brainstorms**.

- **Inspiration** is Lake Links itself, showing only design links, without its own sidebar. Tap a card and the usual right panel opens. The **+** on its **Brainstorms** section saves that link to one or more brainstorms.
- **Brainstorms**: each one is listed in the sidebar. The open one shows its sections under it: Identity, Typography, Color, Buttons, Components, Mood board and Put together. A lock marks a section you've locked in.

## Using it

- **New brainstorm**: + next to Brainstorms in the sidebar. Click the Brainstorms heading to see them all as cards (light and dark halves). ⋯ renames, duplicates, copies CSS tokens or deletes.
- **The bar** at the top of a brainstorm holds its name (click to rename), **Light / Dark** (how every preview is shown), **Lock in** for that section, and ⋯.
- **Each section** shows the preview on the left and its controls on the right. On a phone they stack.
- **Put together**: hover the big hero card for swatches that set its background: plain (the default), accent tint, accent, dark, the gradient, or a photo from the mood board. The gradient tile in the bento keeps the gradient.
- The button at the right of a section's top bar hides or shows its right-hand panel, for a wider preview. It stays as you left it.
- **Identity** (where a new brainstorm starts; once called Words): type what the app, service or brand is and how it should feel ("a calm journal for my garden, warm, a bit retro"). Each word is matched to moods (Calm, Warm, Playful, Minimal, Premium, Technical, Nature, Retro and about fifteen more); a color word (green, navy, coral…) sets the accent. The top two moods are blended into a suggested palette, type pair, button style and component feel, shown as a preview. Click another mood on a part to switch it, **Use** one part, or **Use all of these**. Locked sections are never changed. **Skip** goes on to Typography as before.
- **Typography**: pick a text style in the list (Display, Heading, Subheading, Body, Labels, Metadata, Overline, Numbers, Mono), then click any font to use it for that style. Display, Subheading, Labels, Metadata, Overline and Numbers start out using the heading, body or mono font and follow it until you give them their own. Each has letter spacing, case (as typed, UPPER, lower, small caps) and slant, and Display, Labels, Metadata and Overline also have a size. Numbers can use even-width figures. The preview scrolls to show everything. Weight chips show the weights the font really has. Base size, scale, heading tracking and line height change the preview as you drag. Add fonts by pasting a Google Fonts link (`css2?family=…`, an `<link>` or `@import` snippet, or a specimen page) or typing a name; names autocomplete. The shuffle button tries a random popular font for the role.
- **Color**: the preview is a line chart widget, icons and a task card, with contrast ratings. Click a palette color to explore tints and shades, harmonies, tinted neutrals and gradients. Click a suggestion to try it as the accent; + saves it. ⋯ on a palette color sets its role.
- **Dark mode** (in Color): pick a dark background (Graphite, Charcoal, Ink, Slate, Espresso, Forest, Plum, Deep sea, or a tint of your accent) or type your own. None of them are pure black, and a near-black custom color gets a warning. Surface lift sets how much lighter cards are than the background. Text and muted colors are derived from it. The accent can stay the same, use a palette color, or be lifted for dark. Picking any of these switches the preview to Dark.
- **Buttons**: Flat, Outline, Soft, Neumorphic, Skeuomorphic, Tactile, Glass, Gradient, Brutalist, and seven tactile styles: Matte keycap (a crisp plinth), Recessed (set in a channel), Warm ceramic (soft neumorphism), Lens (lit from inside), Chamfered (a tight rim and bevel), Console (a glowing light by the label) and Quiet press (a thin pressed lip). Each takes the brainstorm's accent and surface colors in light and dark. Corner radius, size and label case apply to all of them, and all sixteen are shown small under the scene.
- **Components**: corners, card style, shadow, borders and density; a **task checkbox** (Rounded, Square, Circle, Outline, Soft, Bold, Dot, Minimal, each a starting point for corners, border thickness, size, check-mark weight, border color, empty box, how it looks when done and the mark: check, dot, dash or none); **task rows** (done tasks struck, faded, both or neither; space or lines between tasks; spacing; tag style; due-time color); and **progress for tasks and projects** (Thin bar, Thick bar, Segments, Steps, Ring, Pie). The preview shows a form, a task list, a projects card, controls, a stat card and list rows.
- **Mood board**: what's been saved to this brainstorm from Inspiration, with each image's colors (tap one to save it to the palette). The right column adds other design inspiration; ✕ on a tile removes it from the brainstorm (not from Lake).
- **Put together**: one bento page of everything, in light or dark. Unlocked sections are marked *draft*. **CSS tokens** copies `:root` variables, with a `prefers-color-scheme: dark` block for the dark colors.

## Mockups

Under **Mockups** in the sidebar you build app screens out of pieces. Nothing in them works; they only show how an app would look.

- **Start** from a template (Task app, Health app, Task app desktop, Health dashboard, or a blank phone or desktop), with + next to Mockups.
- **Place pieces** by dragging them from the left column onto the screen, or tap one to add it after whatever is selected. A blue line shows where it will land; dropping into a card, row, column or grid puts it inside.
- **Pick a piece** on the screen to change it on the right: its words and numbers, then spacing and size (padding, gap, space before, width, fill, background, corners, alignment). The path at the top selects the box a piece sits in, and Layers lists everything. Drag a selected piece to move it.
- **Keys**: ⌘Z undo, ⇧⌘Z redo, ⌘D duplicate, Delete removes, Esc selects the box around, ⌥↑/↓ moves up or down.
- **The bar**: which brainstorm draws it (fonts, colors, button style, checkbox and progress styles, corners, shadows), phone / tablet / desktop, light or dark, zoom, and Preview (no outlines).
- **Designs**: a selected goal ring, activity rings, stat, chart, sleep stages, project, progress, metric row, list row or empty state has a switcher on its top edge: ‹ › (or `[` and `]`) steps through its designs. The inspector shows every design drawn small; click one. **Fine-tune** under them has the switches the designs are made of: for rings, a solid, dotted, segmented or ticked line, flat or gradient, thickness, ring/gauge/half shape, track, ends, what's in the middle, label and glow; for activity rings also colors and layout (beside, below, rings only, apart); for icons tile, circle, solid, no background or off; for charts bar shape, highlight, gradient, fill, curve, days and the big number; for progress any style, whatever the brainstorm uses.
- **Pieces**: layout (column, row, card, grid, sidebar, top bar, tab bar, spacer, divider), text, navigation (nav items, tabs, segmented control, search), tasks (task, project as a row, card or sidebar item, section heading, progress, week strip, event), health (stat, goal ring, activity rings, chart, metric row, sleep stages) and controls (button, input, toggle, chips, list row, image, empty state).
- **Your health data**: a health piece can show a metric from `core.daily_metrics` (the latest day, the day before, or a 7- or 30-day average), or numbers you type. Where Apple and Google Health both report a day, totals use the larger and the rest the average.

## How it stores things

- **A brainstorm** is a `core.records` row of type `design_brainstorm`, `source = lake_design`. Everything is in `metadata`: `fonts` (added fonts: family, category, weights, variable range), `type` (heading, headingWeight, body, bodyWeight, mono, monoWeight, base, scale, tracking, leading, and `roles`: display, sub, label, meta, overline, num, each `{font, weight, tracking, size, case, italic, tabular}` where blank means "as its base style"), `colors` (`[{hex, role}]`), `gradients` (`[{name, stops, angle | kind: radial}]`, the first is the main one), `buttons` (style, radius, size, case), `components` (radius, shadow, density, border, card, check, done, progress, the checkbox switches `cbRadius cbBorder cbSize cbColor cbEmpty cbFill cbMark cbMarkW`, and `taskLines taskSpace tagStyle dueStyle`), `dark` (`background`: a hex or `tint`, `lift`, `accent`: a hex or empty for the same accent), `board` (`hero`: the Put together hero's background, `card tint accent dark grad photo`), `words` (the Identity text), `word_picks` (`{color, type, buttons, components}` → a mood key, when one was switched) and `locks` (`{type, color, buttons, components}`; the color lock covers dark mode too). Changes are written about a second after you make them.
- **Inspiration links** are Lake Links links (`core.library`, `media_type` bookmark or youtube) with `metadata.scope = 'design'`, saved with `source = lake_design`. Lists and spaces made in Inspiration are `link_list` / `link_space` records with the same `scope`. Saving a link that's already in Lake marks the existing row instead of copying it. Lake Links shows all of these too.
- **A mockup** is a `core.records` row of type `design_mockup` (source `lake_design`). `metadata.root` is its tree of pieces (`{id, t, p: props, s: spacing, c: children}`); a piece's design switches are ordinary props (`stroke`, `thick`, `iconStyle`, `prog`…), and a missing one takes the piece's default, so older mockups look as they did. With `brainstorm_id`, `device` and `mode`.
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
