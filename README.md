# Provincetown Design System

A public workshop for the Town of Provincetown’s civic apps. Compare visual directions, try a task, and take a mix of colors, type, and controls into a design review.

![Water, Land, and Services above their example interactions](preview.png)

[Watch the 8-second motion study](preview.mp4) to compare the three icon treatments and interactions.

These are exploratory designs. All readings, map stops, permit requirements, and chart contours are examples. The workshop makes no service calls and collects no resident information.

## Try the workshop

[Open the public workshop](https://town-of-provincetown.github.io/design-system/) or serve this directory locally with `python3 -m http.server 4173 --bind 127.0.0.1` and visit [localhost](http://127.0.0.1:4173/). No build step is required.

| View | What to try |
| --- | --- |
| Home | Follow the path from the WoodBlock directory to a tool and section. See how a shared design choice reaches an app and open any of the six sections. |
| Color & motion | Replay the icon sequence, scrub the timeline, and compare Luminous, Flat, and One ink. Select an icon to inspect its palette or save an SVG. |
| Directions | Compare Town Press, Signal, Soundings, and Town Tools. Save a direction with the heart. |
| App studies | Try the same task in four designs side by side. Switch units, choose a pier stop, or inspect the example permit requirements. |
| Mix & match | Choose **Auto** to follow the app, or keep **Water**, **Land**, or **Services** selected across apps. Change the type or control shape independently. Export CSS for the selected combination. |

Use **Saved → Workshop notes** to export a record of the discussion. Notes, picks, and the mix stay in the current browser when local storage is available. Export before closing a private window.

## Tool Kit

[Tool Kit](https://town-of-provincetown.github.io/design-system/kit/) holds the shared layouts and controls for new Town tools, plus a [starter](kit/starter/) to copy. Load the shared styles and scripts before the tool starts.

```html
<link rel="stylesheet" href="/design-system/kit/v1/kit.css">
<link rel="stylesheet" href="/design-system/kit/v1/motion.css">
<script defer src="/design-system/kit/v1/motion.js"></script>
<script src="/design-system/system.js"></script>
<script src="/design-system/kit/v1/tool.js" data-tool="my-tool"></script>
```

tool.js connects any tool to WoodBlock and does nothing elsewhere. Its opening comment lists the options. Published tools depend on kit/v1, so keep its class names, attributes and messages compatible. Put a breaking change in a new folder. Primary actions use the shared palette and its matching foreground.

## Shared design decisions

[Foundations](foundations.js) defines the Directions, type, control shapes and motion families. [Published settings](design-system.json) selects a direction by its art ID. Explicit values take precedence, including the existing 8 px corner radius. The default interaction is Water. Header transitions are independent.

- Choose **Directions → Remix → Apply to draft** or use **Mix & Match** directly. Auto resolves to the current app. A family palette selects its timing. Other palettes use the current study’s timing.
- **Templates** applies the same presets, edits individual values, and controls page layout. **Workspace** previews the Tool Kit action row and its sidebar. The Tool Kit uses the full palette. Shell navigation stays on white and uses the dark chart color for Soundings.
- Drafts update same-origin tabs in the same environment. Favorites do not apply a draft. Reset restores published settings. Export JSON stores a complete snapshot. When adopting a mix, keep the direction and only intentional overrides if it should continue inheriting changes.
- Run `node scripts/design.cjs` and `node export.cjs` after editing foundations. Commit the generated files. CI checks the runtime and motion stylesheet. Run `python3 tests/kit.py` to check consumers.

The optional motion files use [the study’s palette and timing](tokens.css). Put `data-wb-reading` on a changing text value and leave the unit outside it. Put `data-wb-slide` on a group of direct child buttons with one pressed choice. Put `data-wb-check` on a native checkbox. The script observes existing controls and never sets a value. Use text or shape to communicate state even when motion is off.

The optional [public view state protocol](kit/state/README.md) adds share links and history for tools that opt in with WoodBlock.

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
- Edit [identity.js](identity.js) to change the marks and [foundations.js](foundations.js) to change their palettes. Run `node export.cjs` to regenerate the icons and CSS with Node.js. No npm packages are required.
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

The standalone workshop keeps its own navigation. WoodBlock embeds it with `?embed=woodblock`. See [manifest](woodblock.json) and [adapter](embed.js). Run `python3 tests/embedded.py` alongside the standalone suites.

## WoodBlock templates

[Templates](https://town-of-provincetown.github.io/woodblock/#/design-system/templates) previews the five page types. Browser drafts are shared by WoodBlock and its embedded Design System on the same origin and environment. Reset clears the draft. Export JSON produces a proposal without changing the published defaults.

Review an export against design-system.json. To pin all approved settings replace that file and run `node scripts/design.cjs`. Commit the source and generated system.js together. The release checks reject invalid settings or a stale runtime. shared.css defines the visual rules for embedded page slots. The WoodBlock shell owns the outer page box and selects the template. Integrated previews need both sites mounted at their public paths.

### Browse

Choose **Browse** in Templates to adjust the sidebar and card columns. Open the
[town services example](templates/browse/) to try search, category filters and
both layouts with sample data.

Load [browse.css](kit/v1/browse.css) and import the ES module alongside it.
The host handles lowercase hash routes, data and events. Mount once to keep
the same navigation during transitions.

```js
import {createBrowse, browseLayout, searchBox} from './kit/v1/browse.js'
const page = createBrowse(document.querySelector('main'), {
  label: 'Library', tabs: ['Explore', 'Books']
})
page.show('Explore', searchBox('Find a book') + browseLayout({
  rail: '<div class="type-list"><a href="#books">Books</a></div>',
  railLabel: 'By format', cards: true,
  content: '<div class="tiles">…</div>'
}))
```

Pass only trusted HTML to the layout and show functions. Escape record values
before interpolation. Omit `cards` for a results list with a filter sidebar.
Call `page.collapseRail()` after a mobile filter selection. The active tab is
the page heading unless you pass `{ownHeading:true}` as the third argument
to `show` for a detail page that provides its own heading. Call
`page.destroy()` when unmounting. The template respects reduced motion.

### Home and the tool directory

Change the split, spacing, radius and column defaults in `design-system.json`. The Home editor also uses the feature column setting shared by Tool home and Browse. Phone directories keep two columns.

- [Home](templates/home.css) positions the tools slot alongside the introduction and updates. Its rows size independently of that text.
- [Directory](kit/v1/directory.css) defines the current page title, card dimensions, family colors and motion. Use `wb-page-title` and `wb-tool-grid` with direct child links as in the [Tool Kit example](kit/index.html). Each link declares a water, land, services or all family. Keep focus outlines visible and omit decorative underlines.
- WoodBlock loads [shared.css](shared.css). Standalone tools load [kit.css](kit/v1/kit.css). Both use the same directory stylesheet. Publish the Design System before a shell change that requires new classes.

Run `python3 tests/kit.py` to compare both entry points and exercise the Home layout with a growing updates column.

## Shared controls and portable tools

Change control treatments in [Tool Kit controls](kit/v1/controls.css), palette roles in [tokens](tokens.css) and defaults in [design-system.json](design-system.json). Templates compose these controls. WoodBlock and embedded tools consume them and respond to local drafts. Keep chart scales, map symbols, 3D rendering and operational status meanings with the tool.

For offline or independently released tools, run the following from this checkout. Omit `--check` to regenerate, review the resulting consumer diff and run that tool’s tests. The generator exports the Tool Kit dark overlay roles and owns the Tideline mappings. Data Catalog also pins Browse with its own `scripts/sync_browse.py`.

```sh
python3 scripts/consumer_assets.py tools ../tools --check
python3 scripts/consumer_assets.py water ../tools --check
python3 scripts/consumer_assets.py data-catalog ../data-catalog --check
python3 scripts/consumer_assets.py macmillan ../macmillan --check
python3 scripts/consumer_assets.py pierkeeper ../pierkeeper --check
```

Publish shared assets first, then update consumer pins and promote each application through its own release process. The Published design inheritance workflow compares production copies weekly and on demand. It reports outstanding releases until all copies land. It also runs Playwright against the public site. Set `TOWN_URL` to a sibling-site server to run `python3 tests/consumers.py` before publishing. It uses isolated browser contexts and synthetic gauge data.

Pull requests also run the candidate styles against pinned WoodBlock, Bigboard, Forecast, Lex Lean and Water Level pages. Refresh the checkout revisions in `.github/workflows/alpha.yml` when consumer markup changes. The weekly run covers the complete deployed suite, including the tools that need a production build.

The Design System owns palette, type, spacing, corners and interaction timing. The Tool Kit owns control states and variants. Templates choose the layout. A selected choice uses the inset radius, while joined fields keep the interior seam square. Water Level provides chart contrast colors for the shared range variant. MacMillan uses the dark viewer roles. Test both examples when changing colors or focus. Preserve reduced motion and native keyboard operation.
