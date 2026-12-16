"""Exercise the offline build and every source-backed study with synthetic data."""
from pathlib import Path
import os
import shutil
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_EXECUTABLE") or shutil.which('chromium'))
    errors = []
    for width in (1440, 390, 320, 980):
        page = browser.new_page(viewport={"width":width,"height":960})
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.set_default_timeout(7000)
        page.set_content((root / 'dist/Explorer.html').read_text())
        assert not errors,errors
        assert page.evaluate("studies.every(s=>typeof s[3]==='function')")
        assert page.evaluate("['action','action-hover','action-pressed'].every(k=>lum('#ffffff')/lum(token(k))>=4.5)")
        assert page.evaluate("['#000000','#ffffff','#0ea5e9','#777777'].every(c=>!contrast(townInk(c),c).includes('Fail'))")
        ids = page.eval_on_selector_all('option','els=>els.map(e=>e.value)')
        assert len(ids)==len(set(ids))==19
        assert page.locator('optgroup').count()==7
        for name in ids:
            page.evaluate('id=>location.hash=id', name)
            page.wait_for_function('id=>active[0]===id',arg=name)
            for mode in ('Current','Proposed'):
                page.get_by_role('button',name=mode,exact=True).first.click()
                assert not errors,errors
                assert page.locator('#demo').inner_text().strip(),name
                assert page.evaluate('document.body.scrollWidth<=innerWidth'),(name,width)
                assert page.evaluate('demo.scrollWidth<=demo.clientWidth+1'),(name,width,'sample overflow')
            if os.environ.get('CAPTURE') and width in (1440,390):
                page.screenshot(path=f"dist/{name}-{width}.png",full_page=True)
            page.locator('.switch').click()
            assert page.locator('.gray').count()==1
            page.locator('.switch').click()
            controls=page.locator('#demo button:enabled:not([inert]),#demo input[type=checkbox],#demo a')
            if name=='tokens':
                page.select_option('#demo select','#d2e4eb')
                assert '4.13:1' in page.inner_text('#demo')
            elif controls.count():
                before=page.locator('#demo').inner_html()
                target = page.locator('.task').first if name=='tracker' else controls.last
                target.click()
                page.wait_for_function('b=>demo.innerHTML!==b',arg=before)
            assert not errors,errors
        page.evaluate("location.hash='permit'")
        page.locator('.town input').fill('#091322')
        assert 'Pass' in page.locator('.sample').first.inner_text()
        page.check('input[type=checkbox]')
        page.click('form button')
        assert 'Permit renewed' in page.inner_text('#demo')
        page.click('summary')
        with page.expect_download() as export:
            page.click('#download')
        assert '--ppc-town: #091322' in export.value.path().read_text()
        print(width,'passed')
        page.close()
    browser.close()
