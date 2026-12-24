"""Check the kit page and starter on their own. Run from the repository root."""
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright


class Site(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        return super().translate_path(path.replace('/design-system/', '/', 1))

    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(('127.0.0.1', 0), Site)
Thread(target=server.serve_forever, daemon=True).start()
origin = f'http://127.0.0.1:{server.server_port}/design-system/kit/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'))
    for width in (1280, 390, 320):
        p = browser.new_page(viewport={'width': width, 'height': 800})
        p.set_default_timeout(4000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        for page in ('', 'starter/'):
            p.goto(origin + page)
            assert p.locator('[data-standalone]').is_visible()
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'), (page, width)
        assert p.locator('#rows tr').count() == 4
        p.get_by_role('link', name='About').click()
        p.get_by_role('heading', name='About Dock Requests').wait_for()
        p.go_back()
        p.get_by_role('heading', name='Dock Requests', exact=True).wait_for()
        assert p.evaluate("typeof window.woodblock") == 'undefined'
        assert not errors, errors
        p.close()
    # Text and control colors meet 4.5:1 and 3:1 against their backgrounds.
    p = browser.new_page()
    p.goto(origin)
    # Exercise actual changes, including the pseudo-elements on native controls.
    p.evaluate("""() => {
      window.effects = {}
      document.addEventListener('animationstart', e => effects[e.animationName] = e.elapsedTime)
    }""")
    for preference in ('no-preference', 'reduce'):
        p.emulate_media(reduced_motion=preference)
        p.evaluate('window.effects = {}')
        p.locator('#update-level').click()
        p.locator('.family-examples [aria-pressed=false]').first.click()
        selected = p.locator('.family-examples [aria-pressed=true]')
        assert selected.evaluate("e=>getComputedStyle(e,'::after').content") == 'none'
        box = p.locator('.family-examples input')
        box.uncheck()
        box.check()
        assert box.is_checked()
        if preference == 'reduce':
            p.wait_for_timeout(100)
            assert p.evaluate('Object.keys(effects)') == []
        else:
            p.wait_for_function("['wb-out','wb-in','wb-slide','wb-draw'].every(k=>k in effects)", timeout=4000)
            assert p.locator('#level').inner_text() == '8.47'
    contrast = """() => {
      const rgb = c => { const x = document.createElement('canvas').getContext('2d', {willReadFrequently:true})
        x.fillStyle = c; x.fillRect(0,0,1,1); return [...x.getImageData(0,0,1,1).data].slice(0,3) }
      const lum = c => { const [r,g,b] = rgb(c).map(v => (v/=255) <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4)
        return .2126*r + .7152*g + .0722*b }
      const back = e => { for (; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor
        if (c !== 'rgba(0, 0, 0, 0)') return c } return 'white' }
      return [...document.querySelectorAll('main *')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()))
        .map(e => { const a = lum(getComputedStyle(e).color), b = lum(back(e))
          return [e.className || e.tagName, (Math.max(a,b)+.05)/(Math.min(a,b)+.05)] }).filter(x => x[1] < 4.5)
    }"""
    p.emulate_media(reduced_motion='reduce')
    for accent in p.evaluate('designSystem.schema.accent[2]'):
        p.evaluate('accent=>designSystem.save({...designSystem.defaults,accent})', accent)
        low = p.evaluate(contrast)
        assert not low, (accent,low)
    from directory import check_directory
    check_directory(browser, origin)
    from state import check_state
    check_state(browser, origin)
    browser.close()
server.shutdown()
print('Tool Kit checks passed')
