# Provincetown Design System

A public workshop for the Town of Provincetown’s civic apps. Compare visual directions, try a task, and take a mix of colors, type, and controls into a design review.

**[Open the design explorer](https://town-of-provincetown.github.io/design-system/explorer/)** to compare current patterns with the proposed system. Use the town color picker, grayscale switch and contrast inspector. Export the proposed CSS to reuse the selected palette.

![Water, Land, and Services above their example interactions](preview.png)

[Watch the 8-second motion study](preview.mp4) to compare the three icon treatments and interactions.

These are exploratory designs. All readings, map stops, permit requirements, and chart contours are examples. The workshop makes no service calls and collects no resident information.

## Review application screens

[Review app screens](https://town-of-provincetown.github.io/design-system/review/) to compare desktop and phone captures, group suspected inconsistencies and turn pinned notes into a shared design decision. Choose Screen-review.html from the scan artifact. Check the capture date and coverage warnings. The [review guide](review/README.md) explains how to run a fresh scan and enforce an agreed rule. This is part of the Alpha workshop. The gallery uses isolated test states and is separate from the live applications.

## Try the workshop

[Open the public workshop](https://town-of-provincetown.github.io/design-system/) or serve this directory locally with `python3 -m http.server 4173 --bind 127.0.0.1` and visit [localhost](http://127.0.0.1:4173/). No build step is required.

| View | What to try |
| --- | --- |
| Color & motion | Replay the icon sequence, scrub the timeline, and compare Luminous, Flat, and One ink. Select an icon to inspect its palette or save an SVG. |
| Directions | Compare Town Press, Signal, Soundings, and Town Tools. Save a direction with the heart. |
| App studies | Try the same task in four designs side by side. Switch units, choose a pier stop, or inspect the example permit requirements. |
| Mix & match | Choose **Auto** to follow the app, or keep **Water**, **Land**, or **Services** selected across apps. Change the type or control shape independently. Export CSS for the selected combination. |

Use **Saved → Workshop notes** to export a record of the discussion. Notes, picks, and the mix stay in the current browser when local storage is available. Export before closing a private window.

## Tool Kit

[Tool Kit](https://town-of-provincetown.github.io/design-system/kit/) holds the shared layouts and controls for new Town tools, plus a [starter](kit/starter/) to copy. A tool loads three files:

```html
<link rel="stylesheet" href="/design-system/kit/v1/kit.css">
<script src="/design-system/system.js"></script>
<script src="/design-system/kit/v1/tool.js" data-tool="my-tool"></script>
```

tool.js connects any tool to WoodBlock and does nothing elsewhere. Its opening comment lists the options. Published tools depend on kit/v1, so keep its class names, attributes and messages compatible. Put a breaking change in a new folder. Primary actions use the shared blue accent.

The optional [public view state protocol](kit/state/README.md) adds share links and history for tools that opt in with WoodBlock.

## Town identity and actions

Keep the town color prominent in the identity banner. Use `--ppc-town` for the surface and `--ppc-on-town` for its text. Set both when the town changes. The explorer picks black when it meets 4.5:1 and white otherwise. Keep the background behind the text solid.

Chart magenta (`--ppc-action`) identifies a primary action or an overdue decision. Pair it with white. Use the hover and pressed roles, a visible focus outline and neutral disabled controls. Keep ordinary navigation, priority labels and secondary choices quiet. Pair statuses with words and shapes. In grayscale, an inactive mooring has a dashed ring and an expired one has a slash.

Use `--ppc-text-primary` and `--ppc-text-secondary` for required text on Paper or Fog. Check text on the actual surface. A foreground that passes on Paper can fail on Shoal. Use 4.5:1 for normal text and 3:1 for large text and essential graphical details.

### Explorer coverage

The explorer uses local, synthetic interactions. **Current** illustrates patterns observed in the source. **Proposed** applies the shared roles above. The examples do not measure live deployments or change another application's theme. A source link above each study opens its production path. The sample coverage reflects the public organization inventory on December 16, 2026.

| Repository | Tasks and reference revision |
| --- | --- |
| PierKeeper · 17bb8031 | [Harbor chart](explorer/#chart), permit renewal and work tracker |
| Design System · 1badce7e | [Color tokens](explorer/#tokens), family marks and parking checklist |
| MacMillan · 06fc8133 | [Pier inspection and simulated tide](explorer/#pier) in a simplified section view |
| Lex · b1293c08 | [Code reader](explorer/#reader), sample source and edition comparison |
| Data Catalog · cef87222 | [Dataset browser](explorer/#catalog) and regional forecast |
| Tools · b210362e | [Harbor Tools](explorer/#portal), Water Level, Harbormaster Forecast, model comparison, Wind and Tide redirect, Bid Manager, Lex Lean and Bigboard |
| .github · 254d9311 | [Release policy simulator](explorer/#policy), a concept for a repository without a public app |

Register new screens in [the explorer catalog](explorer/app.js) with a stable ID, source path, example action color and render function. Update the inventory test when coverage changes. Use sample records only. [Build the offline copies](bundle.py) with `python3 bundle.py`. Open `dist/Explorer.html` for the explorer and `dist/Provincetown.html` for the original workshop. Run `python3 tests/workshop.py` for both. Set `CAPTURE=1` to save the study screenshots under `dist/`.

## Color and motion

Choose a family for the task at hand. The same app can use Land on a map and Services when someone applies for a permit. Each example has a distinct silhouette. Use one dark action color on white. Keep the lighter colors in artwork. The marks should stay recognizable when printed in one ink.

| Family | Palette | Example interaction | Time |
| --- | --- | --- | --- |
| [Water](https://town-of-provincetown.github.io/design-system/#water) | Cobalt to cyan | Crossfade the changed digit in a water level reading. Keep the unit in place. | 180 ms |
| [Land](https://town-of-provincetown.github.io/design-system/#land) | Sea green to lime | Slide the selection between stops on a pier map. | 280 ms |
| [Services](https://town-of-provincetown.github.io/design-system/#services) | Rose to amber | Draw a check on a parking permit checklist. | 360 ms |

[Compare the water level icons](https://town-of-provincetown.github.io/design-system/#water) or [watch both at normal and half speed](water-level.mp4). In the workshop, select **Replay both** to see a swell travel across the water with and without a cloud. The cloud stays still. All three contours share the same crest position and the motion diminishes with depth. Choose a version to update the main preview and SVG download. The choice lasts until the page reloads.

The 1.2-second icon sequence plays on request. The workshop respects the system reduced-motion preference and offers a manual switch. The timeline still works for frame-by-frame inspection. Before deployment, check the designs in sunlight, at high zoom, and with people who use assistive technology. The two contrast ratios in the mixer cover only the displayed foreground and background pairs.

## Reuse and development

- [icons](icons/) contains the twelve SVGs, including the waves-only variant. [tokens.css](tokens.css) defines colors and interaction durations under `--ppc-water-*`, `--ppc-land-*`, and `--ppc-services-*`. It also provides easing and reduced-motion overrides. The original `--ppc-pier-*` and `--ppc-parking-*` colors remain available as aliases.
- Edit [identity.js](identity.js) to change the marks and their palettes. Run `node export.cjs` to regenerate the icons and CSS with Node.js. No npm packages are required.
- [motion.js](motion.js) drives playback and interaction studies. [workshop.js](workshop.js) contains the comparison views, mixer, notes, and exports. [styles.css](styles.css) defines the shared layout.
- Run `python3 bundle.py` for a single shareable HTML file in `dist/Provincetown.html`. The script embeds the local artwork, fonts, and font licenses. It uses the Python standard library.
- After bundling, run `python3 tests/workshop.py` with Python Playwright and Chromium installed. It checks downloads, interactions, storage, reduced motion, and layouts from 320 to 1920 pixels wide.
- Run `python3 preview.py` after bundling to regenerate the poster and video with Python Playwright, Chromium, and FFmpeg with libx264.
- The first charrette’s artwork is in [assets](assets/). To regenerate it, run `python3 artwork.py` from the project root with NumPy, SciPy, Pillow, and contourpy installed.

## References and licensing

[Google in the AI Era](https://design.google/library/google-ai-era-visual-identity) inspired the hue shifts, luminous intersections, and silhouette studies. [Transitions.dev](https://transitions.dev/) informed the number, tab, and checkbox interactions. The SVGs and motion code were developed for this workshop.

The [Harbormaster tools](https://github.com/Town-of-Provincetown/tools) and [MacMillan Pier model](https://github.com/Town-of-Provincetown/macmillan) informed the first two tasks. Parking tests how the system works away from the harbor.

Project code and original artwork are covered by the [MIT license](LICENSE). Town Tools adapts the harbor illustration, Inter font, colors, and controls from [Lex](https://github.com/Town-of-Provincetown/lex/tree/main/prototype/src). The other bundled fonts came from Fontsource. Their separate Open Font Licenses are included alongside each WOFF2 file.

## Release policy

Follow the [Town CI/CD standard](https://github.com/Town-of-Provincetown/.github/blob/production/CI-CD-standard.md). This site uses Direct Alpha. Start from production and open a pull request directly to production. Run `bash scripts/pages.sh test`. The required **Alpha production checks** job tests the proposal. Merge only when the checks pass and conversations are resolved. The merge publishes once. Verify the workflow, production revision.txt, publication.txt and the live site. Development and staging retain their earlier verified snapshots. Use the production branch for new work.

The publisher archives the prior verified site before upload and checks the new revision and files. On failure it can restore that archive only for the still-current publication. Stop on conflicting evidence. Verify live recovery and reconcile a failed change via a production revert PR before continuing. No force pushes or direct branch writes.

## WoodBlock integration

The standalone workshop, Explorer and Screen Review keep their navigation. WoodBlock uses the same documents with `?embed=woodblock`. The shell starts at `?embed=woodblock#home`. The [manifest](woodblock.json) describes the sections, including the Explorer and Review subdirectories. The local [adapter](embed.js) handles route changes and keyboard shortcuts. It never loads a WoodBlock asset. Run `python3 tests/embedded.py` alongside the standalone suites. Keep the online and optional offline bundles independent of the shell.

## WoodBlock templates

[Templates](https://town-of-provincetown.github.io/woodblock/#/design-system/templates) previews the four page types. Browser drafts are shared by WoodBlock and its embedded Design System on the same origin and environment. Reset clears the draft. Export JSON produces a proposal without changing the published defaults.

Review an export against design-system.json. To adopt approved settings replace that file and run `node scripts/design.cjs`. Commit the source and generated system.js together. The release checks reject invalid settings or a stale runtime. shared.css defines the visual rules for embedded page slots. The WoodBlock shell owns the outer page box and selects the template. Integrated previews need both sites mounted at their public paths.
