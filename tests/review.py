"""Test the published gallery, note privacy and design-check failure path."""
import json, os, shutil, sys
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from urllib.parse import urlsplit, parse_qs
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parents[1]
os.chdir(base)
sys.path.insert(0, str(base/'scripts'))
from tempfile import TemporaryDirectory
from capture import CHECKS, policy, failures, inventory, capture, SIZES

rules,tokens=policy()
server = ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=server.serve_forever,daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/review/'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or shutil.which('chromium'))
    with TemporaryDirectory() as tmp:
        root = Path(tmp).resolve()
        for path in ('tools/public-code/index.html','tools/public-code/about us.html',
                     'tools/bigboard/index.html','tools/dist/index.html','tools/.hidden/index.html',
                     'design-system/review/index.html','pierkeeper/public-code/index.html'):
            file = root/path
            file.parent.mkdir(parents=True,exist_ok=True)
            file.write_text('<main><h1>Sample public page</h1></main>')
        (root/'images').mkdir()
        def discovered():
            return {(s['repo'],s['source']):s for s in inventory(root)[0] if s['mode']=='Discovered'}
        pages = discovered()
        assert len(pages)==3, pages
        public = pages['tools','public-code/index.html']
        assert public['app']=='Public Code'
        (root/'tools/another.html').touch()
        assert discovered()['tools','public-code/index.html']['id']==public['id']
        for (repo,_), state in pages.items():
            for size in SIZES:
                view = capture(b,root/repo,state,size,root,rules,tokens)
                assert (root/view['image']).is_file()
    p = b.new_page()
    errors, outside = [], []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('request', lambda r: outside.append(r.url) if r.url.startswith(('http:','https:')) and not r.url.startswith(url.split('/review')[0]) else None)
    p.goto(url)
    # The workshop is responsible for enforcing its own action roles on every release.
    assert p.locator('#choose').is_visible()
    action_rules = [r for r in rules if r['check']=='token']
    assert not p.evaluate(CHECKS,dict(rules=action_rules,tokens=tokens))['counts']
    image = p.evaluate("""() => {
      const c=document.createElement('canvas');c.width=390;c.height=844;
      const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,390,844);
      ctx.fillStyle='#111';ctx.fillText('Town review fixture',50,100);return c.toDataURL('image/webp');
    }""")
    view=dict(image='test',findings=[],counts={'contrast':1})
    screen=dict(id='example',repo='design-system',source='index.html',app='Workshop',title='Example',
                views={'desktop':view,'phone':view})
    data=dict(date='2026-12-17',rules=rules,tokens=tokens,sizes={'desktop':[1360,900],'phone':[390,844]},
              screens=[screen],revisions={'design-system':'a'*40},gaps=[['design-system','Dialog','Test','index.html']])
    payload=json.dumps(dict(report=data,images={'test':image}))
    value='<script type="application/json" id="town-report">'+payload+'</script><script>throw Error("Imported HTML ran")</script>'
    def open_report():
        p.set_input_files('#file',dict(name='Screen-review.html',mimeType='text/html',buffer=value.encode()))
        p.wait_for_selector('.card')
    open_report()
    for width in [320,768,1280]:
        p.set_viewport_size(dict(width=width,height=860))
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth"),width
    p.locator('.card').first.click()
    p.locator('dialog [data-size=phone]').click()
    p.wait_for_function("document.querySelector('#capture').naturalWidth === 390")
    assert not p.evaluate(CHECKS,dict(rules=action_rules,tokens=tokens))['counts']
    p.locator('#capture').click()
    assert p.locator('#pin').is_visible()
    p.fill('#message','Use the shared action style <b>everywhere</b>')
    p.select_option('#scope', label='Town-wide')
    p.click('#form button')
    assert p.locator('#local b').count()==0
    p.reload()
    open_report()
    p.wait_for_selector('dialog[open]')
    assert p.locator('#local .item').count()==1
    p.click('#close')
    p.click('[data-tab=notes]')
    issue = p.locator('#results a').first.get_attribute('href')
    assert urlsplit(issue).hostname=='github.com'
    assert '<b>everywhere</b>' in parse_qs(urlsplit(issue).query)['body'][0]
    p.click('[data-tab=gaps]')
    assert p.locator('#results details').count()>0
    p.click('[data-tab=rules]')
    p.locator('[data-rule]').first.click()
    assert p.locator('.card').count()>0
    p.goto(url)
    p.wait_for_selector('#welcome')
    assert not errors and not outside, (errors,outside)
    p.set_content('<button data-primary class="primary" style="background:#000;color:#111">Example</button>')
    check = p.evaluate(CHECKS,dict(rules=rules,tokens=tokens))
    assert 'contrast' in check['counts'] and 'primary' in check['counts']
    sample = dict(screens=[dict(id='demo',views={k:dict(image='test',**check) for k in data['sizes']})],
                  gaps=[],rules=[dict(r,level='block') for r in rules])
    assert list(failures(sample))
    assert list(failures({**sample,'rules':rules}))
    p.locator('button').evaluate("(el, color) => {el.style.background=color;el.style.color='white'}",tokens['--ppc-action'])
    assert not p.evaluate(CHECKS,dict(rules=rules,tokens=tokens))['counts']
    b.close()
server.shutdown()
print('Gallery, mobile, notes, rule drilldown, issue draft and blocking checks passed')
