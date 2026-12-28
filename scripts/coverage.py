"""Measure how much of each live tool the Design System styles.

Usage: python3 scripts/coverage.py CHECKOUTS [--write | --check]
Two shares per tool, from every section WoodBlock lists, at desktop width:
  controls  visible buttons, fields, menus and tables that use a shared part
  look      visible elements with no color, type, border, corner, padding or
            motion rule of the tool's own
Drawings, charts and maps (svg, canvas, img) belong to the tool and are left out.
--check fails when a tool drops more than two points below coverage.json.
"""
import asyncio
import datetime
import json
import os
import sys
from pathlib import Path

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = os.environ.get('TOWN_URL', 'https://town-of-provincetown.github.io').rstrip('/')
SHARED = ['/design-system/kit/v1/', '/design-system/shared.css', '/design-system/tokens.css',
          '/design-system/fonts.css', '/design-system/templates/home.css', '/town.css', '/vendor/browse.css']
MEASURE = r"""shared => {
  const LOOK = /^(color|background|font|letter-spacing|line-height|text-(transform|decoration|shadow)|border|box-shadow|padding|transition|animation|outline)/
  const own = []
  const walk = (rules, parent) => {
    for (const rule of rules) {
      if (rule.type === CSSRule.IMPORT_RULE) { if (rule.styleSheet) sheet(rule.styleSheet) ; continue }
      let selector = parent
      if (rule.selectorText) {
        selector = rule.selectorText
        if (parent) selector = selector.includes('&') ? selector.replaceAll('&', `:is(${parent})`) : `:is(${parent}) ${selector}`
        if ([...rule.style].some(p => LOOK.test(p))) own.push(selector)
      } else if (rule.media && !matchMedia(rule.media.mediaText).matches) continue
      if (rule.cssRules?.length && rule.type !== CSSRule.KEYFRAMES_RULE) walk(rule.cssRules, selector)
    }
  }
  const sheet = s => {
    if (s.href && shared.some(path => new URL(s.href).pathname.includes(path))) return
    try { walk(s.cssRules, '') } catch {}
  }
  for (const s of [...document.styleSheets, ...document.adoptedStyleSheets]) sheet(s)
  // A hover or focus rule counts on the element it names. A bare :focus-visible
  // names none, so it is left out.
  const state = /:{1,2}(hover|focus-visible|focus-within|focus|active|before|after|placeholder|marker|selection|backdrop|-webkit-[a-z-]+)(\([^)]*\))?/g
  const plain = own.flatMap(s => s.split(/,(?![^(]*\))/)).filter(s => s.replace(state, '').trim())
    .map(s => s.replace(state, '').trim().replace(/([\s>+~])$/, '$1*'))
  const matches = e => plain.some(s => { try { return e.matches(s) } catch { return false } })
  const seen = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' }
  const all = [...document.querySelectorAll('body, body *')].filter(e =>
    !e.closest('svg,canvas,img,iframe,script,style,template,noscript') && seen(e))
  const styled = e => matches(e) || [...e.style].some(p => LOOK.test(p))
  const controls = all.filter(e => e.matches('button,select,input,textarea,table,summary,dialog,[role=button],[role=tab]'))
  const part = e => !!e.closest('[data-wb-browse],.wb-choices,.wb-field,.wb-toolbar,.wb-popover,.wb-trail,.wb-search,.wb-disclosure,.wb-find,.wb-range,.wb-branch,.wb-check,.wb-text') ||
    [...e.classList].some(c => c.startsWith('wb-')) || !!e.parentElement?.matches('[data-wb-slide]')
  return {controls:[controls.filter(part).length, controls.length], look:[all.filter(e => !styled(e)).length, all.length]}
}"""


def pages(checkouts):
    listed = json.loads((checkouts/'woodblock/tools.json').read_text())
    listed = listed if isinstance(listed, list) else listed['tools']
    yield 'woodblock', 'WoodBlock', ['/woodblock/', '/woodblock/about.html', '/woodblock/#/bigboard']
    for tool in listed:
        if tool['id'] == 'pierkeeper':
            continue
        shell = tool.get('shell')
        if not shell:
            yield tool['id'], tool['name'], [tool['url'].replace('https://town-of-provincetown.github.io', '')]
            continue
        # Keep to the sections the tool itself still has.
        sections = [s['id'] for s in shell.get('sections', [])] or ['home']
        if tool['id'] == 'design-system':
            own = json.loads((ROOT/'woodblock.json').read_text())['sections']
            sections = [s['id'] for s in own]
        yield tool['id'], tool['name'], [f'/woodblock/#/{tool["id"]}'+('' if s == 'home' else '/'+s) for s in sections]


async def measure(browser, path):
    page = await browser.new_page(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce')
    await page.goto(BASE+path, wait_until='domcontentloaded', timeout=45000)
    frame = page.main_frame
    # BigBoard is WoodBlock's own page. Tools open in a frame.
    if '#/' in path and path != '/woodblock/#/bigboard':
        await page.locator('main iframe').wait_for(timeout=20000)
        frame = await (await page.locator('main iframe').element_handle()).content_frame()
        await frame.wait_for_load_state('load')
    # Live data arrives after load. Wait until the page stops growing.
    size = steady = 0
    for _ in range(20):
        await page.wait_for_timeout(700)
        now = await frame.evaluate('document.querySelectorAll("body *").length')
        steady = steady+1 if now == size else 0
        size = now
        if steady == 3:
            break
    result = await frame.evaluate(MEASURE, SHARED)
    await page.close()
    return result


async def tools(checkouts):
    rows = []
    async with async_playwright() as pw:
        browser = await pw.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'))
        slots = asyncio.Semaphore(4)

        async def one(path):
            async with slots:
                return await measure(browser, path)
        for key, name, results in [(k, n, [asyncio.ensure_future(one(p)) for p in paths]) for k, n, paths in pages(checkouts)]:
            total = {'controls': [0, 0], 'look': [0, 0]}
            for result in results:
                for kind, (part, whole) in (await result).items():
                    total[kind][0] += part
                    total[kind][1] += whole
            share = {k: 100*a//b if b else 100 for k, (a, b) in total.items()}
            rows.append({'id': key, 'name': name, 'pages': len(results), **share})
            print(f'{name:18} controls {share["controls"]:3}%  look {share["look"]:3}%  {total}', flush=True)
        await browser.close()
    return rows


def main():
    rows = asyncio.run(tools(Path(sys.argv[1]).resolve()))
    record = ROOT/'coverage.json'
    if '--write' in sys.argv:
        record.write_text(json.dumps({'measured': datetime.date.today().isoformat(), 'tools': rows}, indent=1)+'\n')
    if '--check' in sys.argv:
        before = {r['id']: r for r in json.loads(record.read_text())['tools']}
        lost = [f'{r["name"]}: {kind} fell from {before[r["id"]][kind]}% to {r[kind]}%'
                for r in rows if r['id'] in before for kind in ('controls', 'look')
                if r[kind] < before[r['id']][kind]-(0 if before[r['id']][kind] == 100 else 2)]
        if lost:
            raise SystemExit('\n'.join(lost))


if __name__ == '__main__':
    main()
