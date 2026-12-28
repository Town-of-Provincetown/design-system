# Provincetown Design System

The shared look and controls of the Town of Provincetown's tools. [Open it in WoodBlock](https://town-of-provincetown.github.io/woodblock/#/design-system).

**The rule:** design follows need. When a page needs something, its design goes here and the page uses it. Every component on every page of every tool in WoodBlock comes from here. PierKeeper keeps its own design system and takes only the shared controls.

| Section | What it holds |
| --- | --- |
| Home | How much of each tool the Design System drives |
| Tool Kit | Every shared control and layout, with the tools that use it |
| Templates | The shared settings, with a live preview of real pages |
| Color and Motion | The colors and the interactions that tools use |

To work on it, serve the parent folder with `python3 -m http.server 4173 --bind 127.0.0.1` and open this folder. There is no build step.

## The two reports

Both take a folder that holds the released source of each tool. `bash scripts/consumers.sh` makes one and prints its path.

```sh
checkouts=$(bash scripts/consumers.sh)
python3 scripts/live_parts.py "$checkouts" --write
python3 scripts/coverage.py "$checkouts" --write
```

- [live_parts.py](scripts/live_parts.py) lists which tools use each shared part. It writes [live.json](live.json), which fills in the "Used by" lines. It never blocks a change. A design can come before its first page.
- [coverage.py](scripts/coverage.py) opens the live pages and measures two shares for each tool: the controls that use a shared style, and the parts of the look that shared styles set. It writes [coverage.json](coverage.json), which fills in the table on Home. The weekly check fails when a tool falls below its recorded share. Write a new record after a release that raises one.

Start a part from the need: name the page and the task it serves in the pull request.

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

## The WoodBlock shell

WoodBlock loads one stylesheet, [shell.css](kit/v1/shell.css), and ships none of its own. It holds the header, the page box and the frame that a tool runs in. [page-change.css](kit/v1/page-change.css) holds the motion when a person opens another page. **Header transition** in Templates sets its time. [content.css](kit/v1/content.css) holds the words, pictures, news, steps and questions of a page, and any tool can use it. [reading.css](kit/v1/reading.css) holds the parts for a library of long texts: the search bar, results, contents rail, passages and references. Lex uses it.

## Shared settings

[design-system.json](design-system.json) holds the published settings. [foundations.js](foundations.js) defines the palettes and the motion families. [rules.js](rules.js) sets the range of each setting.

- **Templates** changes a draft. The draft updates every open page of WoodBlock in the same browser. Nobody else sees it. Reset returns to the published settings. Export JSON makes a proposal.
- To adopt an export, replace design-system.json and run `node scripts/design.cjs`. Commit the generated system.js and tokens.css with it. The release checks reject invalid settings and stale files.
- [shared.css](shared.css) sets the look of embedded pages. The WoodBlock shell owns the outer page box and selects the template.

Put `data-wb-reading` on a changing text value and leave the unit outside it. Put `data-wb-slide` on a group of direct child buttons with one pressed choice. The script observes existing controls and never sets a value. Use text or shape to communicate state even when motion is off. All motion follows the reduced-motion setting of the device.

The optional [public view state protocol](kit/state/README.md) adds share links and history for tools that opt in with WoodBlock.

## Release policy

Follow the [Town CI/CD standard](https://github.com/Town-of-Provincetown/.github/blob/production/CI-CD-standard.md). This site uses Direct Alpha. Start from production and open a pull request directly to production. Run `bash scripts/pages.sh test`. The required **Alpha production checks** job tests the proposal. Merge only when the checks pass and conversations are resolved. The merge publishes once. Verify the workflow, production revision.txt, publication.txt and the live site. Development and staging retain their earlier verified snapshots. Use the production branch for new work.

The publisher archives the prior verified site before upload and checks the new revision and files. On failure it can restore that archive only for the still-current publication. Stop on conflicting evidence. Verify live recovery and reconcile a failed change via a production revert PR before continuing. No force pushes or direct branch writes.

## WoodBlock integration

WoodBlock opens each section with `?embed=woodblock`. See the [manifest](woodblock.json). Run `python3 tests/embedded.py` and `python3 tests/kit.py` before a pull request.

People open a tool inside WoodBlock. Three rules in [tool.js](kit/v1/tool.js) cover the other ways to reach it:

- Another site, such as Notion, frames the tool with `?embed=page`. It looks the same as inside WoodBlock and hides parts marked `data-standalone`. Keep `?embed=woodblock` for the shell.
- Add `data-opens-in="woodblock"` to the script tag when the tool no longer needs a standalone version. A person who opens the page by itself then goes to the same section in WoodBlock.
- Framed pages, staging and development copies, downloaded files and local servers never move. Change any site that frames the tool to `?embed=page` first.

## Templates

### Browse

Data Catalog uses this layout. Choose **Browse** in Templates to adjust the
sidebar and card columns on its live pages. The release checks use
[a page with sample data](tests/browse/).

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

Change control treatments in [Tool Kit controls](kit/v1/controls.css), palette roles in [tokens](tokens.css) and defaults in [design-system.json](design-system.json). The [Tool Kit](kit/) shows each one. WoodBlock and embedded tools consume them and respond to local drafts. Keep chart scales, map symbols, 3D rendering and operational status meanings with the tool.

For offline or independently released tools, run the following from this checkout. Omit `--check` to regenerate, review the resulting consumer diff and run that tool’s tests. The generator exports the Tool Kit dark overlay roles and owns the Tideline mappings. Data Catalog also pins Browse with its own `scripts/sync_browse.py`.

```sh
python3 scripts/consumer_assets.py tools ../tools --check
python3 scripts/consumer_assets.py water ../tools --check
python3 scripts/consumer_assets.py data-catalog ../data-catalog --check
python3 scripts/consumer_assets.py macmillan ../macmillan --check
python3 scripts/consumer_assets.py pierkeeper ../pierkeeper --check
```

Publish shared assets first, then update consumer pins and promote each application through its own release process. The Published design inheritance workflow compares production copies weekly and on demand. It reports outstanding releases until all copies land. It also runs Playwright against the public site. Set `TOWN_URL` to a sibling-site server to run `python3 tests/consumers.py` before publishing. It uses isolated browser contexts and synthetic gauge data.

Pull requests also run the candidate styles against pinned WoodBlock, Bigboard, Lex Lean and Water Level pages. Refresh the checkout revisions in `.github/workflows/alpha.yml` when consumer markup changes. The weekly run covers the complete deployed suite, including the tools that need a production build.

The Design System owns palette, type, spacing, corners and interaction timing. The Tool Kit owns control states and variants. Templates choose the layout. A selected choice uses the inset radius, while joined fields keep the interior seam square. Water Level provides chart contrast colors for the shared range variant. MacMillan uses the dark viewer roles. Test both examples when changing colors or focus. Preserve reduced motion and native keyboard operation.

## License

Project code and original artwork are covered by the [MIT license](LICENSE). The Inter font has its own Open Font License beside its WOFF2 file.
