"""Run from the repository root with Python Playwright and a local browser."""
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright

server = ThreadingHTTPServer(('127.0.0.1', 0), SimpleHTTPRequestHandler)
Thread(target=server.serve_forever, daemon=True).start()
origin = f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'))
    p = browser.new_page(viewport={'width':390,'height':844}, color_scheme='dark')
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(4000)
    p.goto(origin)
    assert p.locator('header').is_visible()
    p.set_content("""<script>window.events=[];onmessage=e=>events.push(e.data)</script>
    <iframe style="width:350px;height:720px" src="/?embed=woodblock"></iframe>""")
    frame = p.frame_locator('iframe')
    p.wait_for_function("events.some(m=>m.type==='tool.ready' && m.path==='home')")
    assert not frame.locator('header').is_visible()
    length = p.evaluate('history.length')
    frame.locator('.workshop-home [href="#directions"]').click()
    p.wait_for_function("events.some(m=>m.type==='tool.location' && m.path==='directions' && m.mode==='push')")
    frame.locator('[data-detail]').first.click()
    frame.locator('dialog[open]').wait_for()
    p.keyboard.press('Escape')
    p.keyboard.press('Control+k')
    p.wait_for_function("events.some(m=>m.type==='tool.shortcut')")
    assert p.evaluate("events.some(m=>m.type==='tool.interact')")
    p.evaluate("""() => document.querySelector('iframe').contentWindow.postMessage({
      version:1,tool:'design-system',type:'tool.navigate',path:'mix',request:7},location.origin)""")
    p.wait_for_function("events.some(m=>m.mode==='ack' && m.request===7 && m.path==='mix')")
    assert p.evaluate('history.length') == length
    assert p.evaluate("events.filter(m=>m.mode==='push').length") == 1
    for folder, selector in [('review','#choose'),('explorer','#picker')]:
        p.goto(origin+'/'+folder+'/?embed=woodblock')
        p.locator(selector).wait_for()
        assert not p.locator('header').is_visible()
        assert p.evaluate("getComputedStyle(document.body).backgroundColor") == 'rgb(255, 255, 255)'
    p.goto(origin+'/templates/?embed=woodblock&layout=v1')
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
    assert not errors, errors
    browser.close()
server.shutdown()
print('Design System embedded checks passed')
