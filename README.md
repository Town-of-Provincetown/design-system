# Provincetown Design System

A public workshop for the Town of Provincetown’s civic apps. Compare visual directions, try a task, and take a mix of colors, type, and controls into a design review.

![Water, Land, and Services above their example interactions](preview.png)

[Watch the 8-second motion study](preview.mp4) to compare the three icon treatments and interactions.

These are exploratory designs. All readings, map stops, permit requirements, and chart contours are examples. The workshop makes no service calls and collects no resident information.

## Try the workshop

[Open the public workshop](https://town-of-provincetown.github.io/design-system/) or serve this directory locally with `python3 -m http.server 4173 --bind 127.0.0.1` and visit [localhost](http://127.0.0.1:4173/). No build step is required.

| View | What to try |
| --- | --- |
| Color & motion | Replay the icon sequence, scrub the timeline, and compare Luminous, Flat, and One ink. Select an icon to inspect its palette or save an SVG. |
| Directions | Compare Town Press, Signal, Soundings, and Town Tools. Save a direction with the heart. |
| App studies | Try the same task in four designs side by side. Switch units, choose a pier stop, or inspect the example permit requirements. |
| Mix & match | Choose **Auto** to follow the app, or keep **Water**, **Land**, or **Services** selected across apps. Change the type or control shape independently. Export CSS for the selected combination. |

Use **Saved → Workshop notes** to export a record of the discussion. Notes, picks, and the mix stay in the current browser when local storage is available. Export before closing a private window.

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

Read the [Town release procedure](https://github.com/Town-of-Provincetown/.github/blob/production/CI-CD-standard.md) before starting. The release job verifies each site, then requests a fast-forward from the locked `town-promotion` branch. The Town release app can advance staging and production only after the corresponding check passes. Direct updates are blocked. Keep the production hold until the prior publication and incident have been reviewed.

Alpha reflects the experimental workshop and synthetic examples. Push to development. Workshop Alpha verifies the package at /development/ and /staging/ before the root. Check revision.txt at each URL and inspect the Actions result. On production failure, the publisher may restore the verified staging archive containing the prior root. Review production-hold before resuming. Only a person changes the classification.
