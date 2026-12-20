# Review Town screens

[Open the gallery](https://town-of-provincetown.github.io/design-system/review/) or [run the cross-repository check](https://github.com/Town-of-Provincetown/design-system/actions/workflows/design-review.yml). Open Screen-review.html from the Actions artifact directly or choose it on the review page. The public page reads the report locally. Only open standalone HTML from a trusted run. Treat all reports in this public project as public material. Check **Coverage** for precise source revisions, missing screens and offline dependencies.

## Decide once and check everywhere

1. Open **Findings**, choose a rule and compare the affected screens. Toggle between desktop and phone. Select a flagged element to locate it when it is in the viewport. Check the rendered evidence before accepting a suggestion.
2. Tap the screenshot to pin feedback. Give it a screen, app, rule or Town-wide scope. Notes stay in this browser until exported or posted. An export includes the viewport, location, source revision and scope.
3. In **My notes**, open a draft for a group of related notes. Review the text before submitting it on public GitHub. Use **Team discussions** for shared decisions. Never include resident records, credentials or private details. A draft alone does not publish a comment or change a build.
4. Agree on the role and scope. Fix a shared component first. Update the app adapters or tokens when needed. Put the agreed test in [rules.json](rules.json) and link the decision in the change. Rerun the scan against the candidate. Compare the affected screens at both widths before adopting the new snapshot.

Mark a control with `data-primary` to opt into the existing Town background and label checks. These fail the scan on a mismatch. Other action selectors start as suggestions.

For instance, after agreeing on the selector and scope, this check would require a marked primary button in two states and enforce its computed color. A missing required button also fails. Replace the selector with the component’s actual stable contract.

```json
{
  "id": "bid-action",
  "name": "Use the Town action color for submitting a bid",
  "level": "block",
  "screens": ["bids", "new-bid"],
  "check": "token",
  "selector": "button[data-primary]:enabled",
  "property": "background-color",
  "token": "--ppc-action",
  "required": true
}
```

Omit `screens` to apply a rule wherever the selector occurs. A `review` finding is advisory. A `block` finding returns a nonzero status in the scan. The scanner also fails on build failures, missing captures or an unfamiliar active public repository. The check does not change another project's protection rules or push fixes. Each consuming project keeps its approved release route.

## Run and extend

Use Linux, Node 26, pnpm 12.26.0, Python 3.12, Poppler and Tesseract. See [the workflow](../.github/workflows/design-review.yml) for the tested installation commands. Run builds only for trusted Town revisions on a disposable runner with no secrets. The isolated browser blocks outside HTTP and WebSocket traffic. Dependency installation and discovery require network access. Lex verifies the four archived PDFs from Tools before importing them.

```sh
bash scripts/scan.sh production
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open [the result](http://127.0.0.1:4173/review/) or open the standalone HTML in the artifact. For local iteration, build the five sibling projects as in [scan.sh](../scripts/scan.sh) and run `python3 scripts/capture.py .. --only water,portal`. A focused run is partial. Omit `--only` for review. Add `--strict` to fail on every finding, notice and coverage gap. Use clean Git checkouts for revision attribution.

The inventory combines entry-point discovery with named states in [screens.py](../scripts/screens.py). New static HTML pages in known projects automatically get desktop and phone captures marked **Discovered**. Their IDs follow the repository and file path. Named states take precedence for pages that need a build, a persona, or an interaction. Give those states a stable ID, a safe local path and a visible readiness check. Supply synthetic test records where needed. Study screenshots document the workshop itself and never count as a live app route. Data Catalog and Tools use static files, Bid Manager and MacMillan use their locked builds, Lex uses the reader importer and PierKeeper uses its web build and console test fixtures. No real sign-in is needed. A changed mock API contract requires a fixture update.

Only opaque, simple text pairs are estimated for contrast. Gradients, imagery, overlays, offscreen clipping, canvas and keyboard behavior need human review. The inspector records up to eight examples per rule and viewport. A screenshot proves only that one state was rendered. Test real journeys and accessibility separately.

Run `python3 tests/review.py` to test report import, notes, grouping, phone and desktop views and the failure path. Workshop Alpha enforces Town action colors on the review page and runs these tests on the development revision before promoting it. Keep captures out of the source tree and Pages. The separate read-only scan retains reports in Actions for 14 days. Treat all fixture content as publicly readable. Never add real records or secrets.

## Use from another Town project

The central job runs on Design System development pushes and on demand. To run it from another enrolled project, include this job in that project's development push workflow after the project owner adopts the check. Use a reviewed Design System release. The caller's exact commit replaces that app's production checkout. The other apps stay on production. The job accepts only Town development pushes from consuming repositories. Do not pass secrets. A project must make the job a dependency of its promotion or a required check to block that project's releases.

```yaml
jobs:
  screen-review:
    permissions:
      contents: read
    uses: Town-of-Provincetown/design-system/.github/workflows/design-review.yml@production
```
