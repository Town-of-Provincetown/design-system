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
    p = browser.new_context(viewport={'width':390,'height':844}, color_scheme='dark').new_page()
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(4000)
    p.goto(origin)
    assert p.locator('header').is_visible()
    assert p.locator("h1").inner_text() == "Design System"
    assert p.locator(".home-path dd").all_text_contents() == ["WoodBlock", "Design System", "Color and Motion"]
    assert p.locator(".home-links a").evaluate_all("links=>links.map(a=>a.getAttribute('href'))") == [
        "#motion", "#directions", "#mix", "kit/", "templates/", "#studies"
    ]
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
    p.goto(origin+'/templates/?embed=woodblock&layout=v1')
    p.get_by_role("button", name="Browse", exact=True).click()
    p.frame_locator("iframe").locator(".tiles").wait_for()
    example = p.context.new_page()
    example.set_default_timeout(4000)
    example.goto(p.locator("#visit").get_attribute("href"))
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
    # Workshop choices travel through a browser draft into independent consumers.
    workshop = p.context.new_page()
    kit = p.context.new_page()
    workshop.goto(origin+'/#mix')
    kit.goto(origin+'/kit/')
    workshop.set_default_timeout(4000)
    kit.set_default_timeout(4000)
    for i, value in enumerate(['6','1','2']):
        workshop.locator(f'[data-mix="{i}"]').select_option(value)
    assert p.locator('[data-key=motion]').input_value() == 'water'
    workshop.locator('[data-act=apply]').click()
    p.wait_for_function("document.querySelector('[data-key=motion]').value==='land'")
    assert p.locator('[data-key=radius]').input_value() == '2'
    assert p.locator('[data-key=font]').input_value() == 'Archivo'
    kit.wait_for_function("""() => {
      const button = getComputedStyle(document.querySelector('[data-kind=primary]'))
      return button.borderRadius==='2px' && button.backgroundColor==='rgb(0, 115, 81)'
        && button.transitionDuration==='0.28s' && getComputedStyle(document.querySelector('h1')).fontFamily.includes('Archivo')
    }""")
    kit.emulate_media(reduced_motion='reduce')
    assert kit.locator('.wb-button').first.evaluate('el=>getComputedStyle(el).transitionDuration') == '0s'
    for i in range(4):
        p.locator('#direction').select_option(str(i))
        assert p.evaluate("""() => {
          const ds=designSystem, i=Number(document.querySelector('#direction').value)
          const t=ds.tokens(i)
          return ds.read().accent===t.accent.toLowerCase() && ds.read().radius+'px'===t.radius
        }""")
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        if i == 2:
            kit.wait_for_function("document.documentElement.hasAttribute('data-night')")
            assert kit.locator('body').evaluate('e=>getComputedStyle(e).backgroundColor') == 'rgb(9, 29, 48)'
    p.locator('#undo').click()
    assert p.locator('#direction').input_value() == '2'
    # Previous settings files keep their layout and gain the default timing.
    legacy = p.evaluate('designSystem.read()')
    del legacy['motion']
    import json
    p.locator('#file').set_input_files({'name':'design.json','mimeType':'application/json',
        'buffer':json.dumps({'version':1,'values':legacy}).encode()})
    p.wait_for_function("designSystem.read().motion==='water'")
    assert p.locator('#direction').input_value() == '2'
    p.locator('#reset').click()
    assert p.evaluate("designSystem.read()===designSystem.defaults")
    assert not errors, errors
    browser.close()
server.shutdown()
print('Design System embedded checks passed')
