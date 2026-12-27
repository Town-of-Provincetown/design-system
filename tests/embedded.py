"""Run from the repository root with Python Playwright and a local browser."""
import json
import os
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

server = ThreadingHTTPServer(('127.0.0.1', 0), type("Quiet", (SimpleHTTPRequestHandler,), {"log_message": lambda *a: None}))
Thread(target=server.serve_forever, daemon=True).start()
origin = f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'))
    p = browser.new_context(viewport={'width':390,'height':844}, color_scheme='dark').new_page()
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(4000)
    p.goto(origin)
    assert p.locator('header').is_visible()
    assert p.locator('h1:visible').inner_text() == 'Design System'
    recorded = json.loads(Path('coverage.json').read_text())['tools']
    p.locator('#coverage tr').first.wait_for()
    assert p.locator('#coverage tr').count() == len(recorded)
    # Every section and part that the pages show is recorded as live.
    sections = [s['id'] for s in json.loads(Path('woodblock.json').read_text())['sections']]
    assert sections == ['home', 'kit', 'templates', 'motion']
    for path in ('/#motion', '/kit/'):
        p.goto(origin+path)
        p.wait_for_function("[...document.querySelectorAll('[data-used]')].every(e=>e.textContent)")
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    p.goto(origin+'/#studies')
    assert p.locator('h1:visible').inner_text() == 'Design System'
    p.set_content("""<script>window.events=[];onmessage=e=>events.push(e.data)</script>
    <iframe style="width:350px;height:720px" src="/?embed=woodblock"></iframe>""")
    frame = p.frame_locator('iframe')
    p.wait_for_function("events.some(m=>m.type==='tool.ready' && m.path==='home')")
    assert not frame.locator('header').is_visible()
    length = p.evaluate('history.length')
    frame.locator('.wb-card[data-section=motion]').click()
    p.wait_for_function("events.some(m=>m.type==='tool.location' && m.path==='motion' && m.mode==='push')")
    assert frame.locator('h1:visible').inner_text() == 'Color and Motion'
    p.keyboard.press('Control+k')
    p.wait_for_function("events.some(m=>m.type==='tool.shortcut')")
    assert p.evaluate("events.some(m=>m.type==='tool.interact')")
    # A bookmarked section that was retired opens Home.
    p.evaluate("""() => document.querySelector('iframe').contentWindow.postMessage({
      version:1,tool:'design-system',type:'tool.navigate',path:'mix',request:7},location.origin)""")
    p.wait_for_function("events.some(m=>m.mode==='ack' && m.request===7)")
    assert frame.locator('h1:visible').inner_text() == 'Design System'
    assert p.evaluate('history.length') == length
    assert p.evaluate("events.filter(m=>m.mode==='push').length") == 1
    p.goto(origin+'/templates/?embed=woodblock&layout=v1')
    example = p.context.new_page()
    example.set_default_timeout(4000)
    example.goto(origin+'/tests/browse/')
    example.locator(".drawer summary").click()
    example.locator('[data-type="Harbor"]').click()
    example.locator(".list").wait_for()
    assert example.locator("article").count() == 2
    assert example.locator("h1").inner_text() == "Services"
    example.locator("input").fill("boat")
    assert example.locator("article").count() == 1
    example.set_viewport_size({"width":1280,"height":800})
    example.locator(".facets").wait_for()
    example.locator('[data-type="Parking"]').click()
    assert example.locator("article").count() == 0
    example.close()
    p.locator("#types button").first.click()
    assert p.locator("#layout [data-key=columns]").count() == 1
    sides = p.locator('[data-key=sides]')
    start = sides.input_value()
    sides.press('ArrowRight' if start != '7' else 'ArrowLeft')
    changed = sides.input_value()
    assert changed != start
    p.reload()
    assert sides.input_value() == changed
    assert p.locator('#comparison tr').count() == 1
    p.locator('#reset').click()
    assert sides.input_value() == start
    # A draft travels to every page in this browser.
    kit = p.context.new_page()
    kit.set_default_timeout(4000)
    kit.goto(origin+'/kit/')
    for key, value in (('accent','#007351'), ('font','Georgia'), ('motion','land')):
        p.locator(f'[data-key={key}]').select_option(value)
    kit.wait_for_function("""() => {
      const button = getComputedStyle(document.querySelector('[data-kind=primary]'))
      return button.backgroundColor==='rgb(0, 115, 81)' && button.transitionDuration==='0.28s'
        && getComputedStyle(document.querySelector('h1')).fontFamily.includes('Georgia')
    }""")
    kit.emulate_media(reduced_motion='reduce')
    assert kit.locator('.wb-button').first.evaluate('el=>getComputedStyle(el).transitionDuration') == '0s'
    p.locator('#undo').click()
    assert p.locator('[data-key=motion]').input_value() == 'water'
    # A draft with a retired palette or typeface falls back to the published look.
    p.evaluate("""() => localStorage.setItem('woodblock.design.v1.production', JSON.stringify({version:1,
      values:{...designSystem.defaults, font:'Newsreader', accent:'#103e38'}}))""")
    p.reload()
    assert p.evaluate('designSystem.read()===designSystem.defaults')
    p.locator('[data-key=font]').select_option('Georgia')
    # Previous settings files keep their layout and gain the default timing.
    legacy = p.evaluate('designSystem.read()')
    del legacy['motion']
    p.locator('#file').set_input_files({'name':'design.json','mimeType':'application/json',
        'buffer':json.dumps({'version':1,'values':legacy}).encode()})
    p.wait_for_function("designSystem.read().motion==='water'")
    assert p.locator('[data-key=font]').input_value() == 'Georgia'
    p.locator('#reset').click()
    assert p.evaluate("designSystem.read()===designSystem.defaults")
    assert not errors, errors
    browser.close()
server.shutdown()
print('Design System embedded checks passed')
