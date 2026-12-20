"""Capture only local build outputs. No credentials, live sessions or remote page loads."""
import argparse, datetime as dt, io, json, math, os, re, shutil, subprocess
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlsplit, unquote
from PIL import Image
from playwright.sync_api import sync_playwright
from screens import inventory, PROJECTS, SIZES

HERE = Path(__file__).resolve().parent
SITE = HERE.parent
REVIEW = SITE/'review'
ORIGIN = 'https://review.invalid'
CHECKS = (HERE/'inspect.js').read_text()


def policy():
    rules = json.loads((REVIEW/'rules.json').read_text())
    tokens = dict(re.findall(r'(--ppc-[\w-]+):\s*(#[\da-fA-F]{6});',(SITE/'tokens.css').read_text()))
    ids = set()
    for rule in rules:
        assert rule['id'] not in ids and rule['level'] in ['review','block']
        ids.add(rule['id'])
        assert rule['check'] in ['token','contrast','overflow']
        if rule['check']=='token':
            assert rule['property'] in ['background-color','color','border-top-color']
            assert rule['selector'] and rule['token'] in tokens
    return rules,tokens


def water(path):
    now = dt.datetime(2026,1,8,15,tzinfo=dt.timezone.utc)
    def series(start,stop):
        return [dict(validTime=(now+dt.timedelta(minutes=i*15)).isoformat(),
                     primary=5.1+4.3*math.sin(i*math.pi/24.84)) for i in range(start,stop)]
    if path.endswith('stageflow'):
        return dict(observed=dict(data=series(-384,1)),
                    forecast=dict(issuedTime=now.isoformat(),data=series(0,289)))
    if path.endswith('datagetter'):
        return dict(predictions=[dict(t=d['validTime'][:16].replace('T',' '),v=str(d['primary']-.3))
                                 for d in series(0,960)])
    return {}


def mock(process, **request):
    print(json.dumps(request),file=process.stdin,flush=True)
    return json.loads(process.stdout.readline())


def fixture_path(path,ids):
    keys = {'users':'userJane','people':'userJane','vessels':'vesselSeaBreeze','incidents':'incident1',
            'invoices':'invoice1','applications':'appPending','permits':'permit115','moorings':'mooring114',
            'patons':'paton1','waitlists':'permitTypeMooring','areas':'mooringField1','messages':'broadcast1'}
    segments = path.split('/')
    record = next((ids[v] for k,v in keys.items() if k in segments),None)
    slug = ('provincetown' if 'authorities' in segments else 'sailboat' if 'vessel-types' in segments
            else 'kayak-racks' if 'inventory' in segments else 'seasonal-mooring')
    values = {':rootId':ids['invRoot'],':unitId':ids['invUnit'],':slug':slug,':number':'834',
              ':kind':'mooring-fields',':userId':ids['userJane'],':id':record,':key':record}
    if any(p.startswith(':') and not values.get(p) for p in segments):
        raise ValueError('Missing test record')
    return '/'.join(values.get(p,p) for p in segments)


def capture(browser, base, screen, size, out, rules, tokens):
    w,h = SIZES[size]
    pk = screen['repo']=='pierkeeper' and 'persona' in screen
    if pk:
        repo = base
        base = base/'web/dist'
    target = screen['url'].lstrip('/')
    if not (base/('index.html' if pk else unquote(urlsplit(target).path))).is_file():
        raise ValueError('Build unavailable')
    context = browser.new_context(viewport=dict(width=w,height=h), reduced_motion='reduce',
                                  service_workers='block', timezone_id='America/New_York')
    blocked, errors = set(), []
    helper = None
    def serve(route):
        req = route.request
        url = urlsplit(req.url)
        if screen['id']=='water' and url.hostname in ['api.water.noaa.gov','api.tidesandcurrents.noaa.gov']:
            return route.fulfill(json=water(url.path),headers={'Access-Control-Allow-Origin':'*'})
        if url.netloc!='review.invalid' or (req.method!='GET' and not (pk and '/api/' in url.path)):
            blocked.add(url.hostname)
            return route.abort()
        if pk and '/api/' in url.path:
            reply = mock(helper,method=req.method,url=req.url)
            if reply['status']>=400 and not (reply['status']==401 and screen['persona']=='visitor'):
                blocked.add('api')
            return route.fulfill(status=reply['status'],body=reply.get('body',''),
                                 content_type=reply.get('contentType','application/json'))
        path = (base/unquote(url.path).lstrip('/')).resolve()
        if pk and req.resource_type=='document':
            path = base/'index.html'
        elif path.is_dir():
            path = path/'index.html'
        if not path.is_relative_to(base) or not path.is_file() or path.name.startswith('.'):
            if req.resource_type in ('stylesheet','script'):
                errors.append('Missing asset')
            return route.fulfill(status=404,body='')
        return route.fulfill(path=path)
    try:
        if pk:
            helper = subprocess.Popen(['node',HERE/'pierkeeper.mjs',repo],text=True,
                                      stdin=subprocess.PIPE,stdout=subprocess.PIPE)
            target = fixture_path(target,mock(helper,persona=screen['persona']))
        context.route('**/*',serve)
        context.route_web_socket('**/*',lambda ws: ws.close())
        page = context.new_page()
        scene = screen['repo']=='macmillan' and screen['mode']!='Discovered'
        page.set_default_timeout(45000 if scene else 3200)
        page.on('pageerror',lambda err: errors.append('Script error'))
        if screen['id']=='water':
            page.clock.set_fixed_time('2026-01-08T15:00:00Z')
        page.goto(ORIGIN+'/'+target, wait_until='domcontentloaded',timeout=45000 if scene else 16000)
        if screen['app']=='Data Catalog' and screen['clicks']:
            page.locator('#catalog-list li').first.wait_for(timeout=8000)
        if scene and screen['clicks']:
            # The initial pier defers its analysis modules until the visitor requests them.
            page.locator('#load-town').click(timeout=45000)
            page.locator('#startup').wait_for(state='detached',timeout=90000)
            page.wait_for_function("typeof document.querySelector('#public-modes button')?.onclick === 'function'",timeout=15000)
            if page.locator('#local-tools').is_visible():
                page.locator('#local-tools').press('Enter')
        for selector in screen['clicks']:
            if scene:
                # The software renderer can take seconds per animation frame. Use
                # keyboard activation and verify the resulting pressed state below.
                button = page.locator(selector)
                button.wait_for(state='visible')
                if button.get_attribute('aria-pressed') != 'true':
                    button.press('Enter')
            elif selector.startswith('persona:'):
                page.locator('#dev-view-as').select_option(selector.split(':',1)[1])
                page.wait_for_function("document.querySelector('#dev-view-as').value!=='manager'")
                page.locator('button[aria-label="Developer tools"]').click()
            elif selector=='navigate:team':
                page.evaluate("location.hash='team'")
                page.wait_for_url('**#team')
                target = target.split('#')[0]+'#team'
            else:
                page.locator(selector).first.click(timeout=7500)
        page.locator(screen['ready']).first.wait_for(state='visible',timeout=45000 if scene else 6500)
        page.evaluate('document.fonts.ready')
        page.wait_for_timeout(1200 if screen['repo']=='macmillan' else 350)
        expected = ('/'+target).replace('/account/permits/','/permits/')
        if expected.endswith('/console/applications'):
            expected = expected.removesuffix('applications')+'permits'
            page.wait_for_url('**/console/permits?tab=queue')
        if '/account/permits/' in target:
            page.wait_for_url('**'+expected)
        if pk and (urlsplit(page.url).path.rstrip('/')!=expected.rstrip('/') or not page.locator('body').inner_text().strip()):
            raise ValueError('Unexpected redirect or empty page')
        if screen['app']=='Bid Manager' and urlsplit(target).fragment!=urlsplit(page.url).fragment and screen['id']!='new-bid':
            raise ValueError('Check bid persona')
        page.mouse.move(0,0)
        page.wait_for_timeout(180)
        result = page.evaluate(CHECKS, dict(rules=rules,tokens=tokens))
        # Mask addresses in fixture apps as well as preventing network reads.
        masks = [page.get_by_text(re.compile(r'[\w.+-]+@[\w.-]+\.\w+'))]
        image = Image.open(io.BytesIO(page.screenshot(animations='disabled',mask=masks,mask_color='#63747a',timeout=60000 if scene else 10000))).convert('RGB')
        if len(image.resize((40,40)).getcolors(2000)) < 4:
            raise ValueError('Blank capture')
        for f in result['findings']:
            f['label'] = re.sub(r'[\w.+-]+@[\w.-]+', '[address]',f['label'])
        result['image'] = 'images/'+screen['id']+'-'+size+'.webp'
        image.save(out/result['image'], quality=82)
        if 'api' in blocked:
            result['notice'] = 'Incomplete fixture'
        elif errors or blocked:
            result['notice'] = ' · '.join(filter(None,['Check rendering' if errors else '', 'Offline resources' if blocked else '']))
        return result
    finally:
        context.close()
        if helper:
            helper.terminate()
            helper.wait(timeout=3)


def failures(report, strict=False):
    for gap in report['gaps']:
        if strict or gap[2] in ['Repository unavailable','New repository']:
            yield ' / '.join(gap[:3])
    for s in report['screens']:
        for size in SIZES:
            view = s['views'].get(size,{})
            if 'image' not in view or (strict and view.get('notice')):
                yield f"{s['id']} {size}: {view.get('error') or view.get('notice') or 'missing'}"
            for rule in report['rules']:
                if rule['id'] in view.get('counts',{}) and (strict or rule['level']=='block'):
                    yield f"{s['id']} {size}: {rule['id']}"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('root',type=Path,help='Sibling repository checkouts')
    parser.add_argument('--out',type=Path,default=SITE/'dist/review')
    parser.add_argument('--revisions',type=Path,help='Exact commit map for archive inputs')
    parser.add_argument('--strict',action='store_true')
    parser.add_argument('--only',help='Comma-separated screen IDs for local iteration')
    args = parser.parse_args()
    root, out = args.root.resolve(), args.out.resolve()
    screens,gaps = inventory(root)
    if args.only:
        screens = [s for s in screens if s['id'] in args.only.split(',')]
        assert screens
    rules,tokens = policy()
    for r in rules:
        for key in r.get('screens',[]):
            if not args.only and key not in {s['id'] for s in screens}:
                raise ValueError('Unknown rule scope '+key)
    rev = json.loads(args.revisions.read_text()) if args.revisions else {
        repo: subprocess.check_output(['git','-C',root/repo,'rev-parse','HEAD'],text=True).strip()
        for repo in PROJECTS if (root/repo/'.git').exists()}
    org = root/'inventory.json'
    names = set(json.loads(org.read_text())) if org.exists() else set(rev)
    for repo in sorted(names-set(PROJECTS)-{'.github'}):
        gaps.append([repo,'No adapter','New repository',''])
    assert all(re.fullmatch('[0-9a-f]{40}',sha) for sha in rev.values())
    assert all(s['repo'] in rev for s in screens if (root/s['repo']).exists())
    (out/'images').mkdir(parents=True,exist_ok=True)
    for name in ['index.html','review.js','style.css','rules.json']:
        if out!=REVIEW and (REVIEW/name).exists():
            shutil.copy(REVIEW/name,out/name)
    if out!=REVIEW:
        shutil.copy(SITE/'tokens.css',out.parent/'tokens.css')
        (out.parent/'assets').mkdir(exist_ok=True)
        for name in ['inter.woff2','inter.txt']:
            shutil.copy(SITE/'assets'/name,out.parent/'assets'/name)
    report = dict(date=dt.datetime.now(dt.timezone.utc).isoformat(),revisions=rev,
                  screens=screens,gaps=gaps,rules=rules,tokens=tokens,sizes=SIZES)
    def worker(batch):
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or shutil.which('chromium'),
                                         args=['--enable-unsafe-swiftshader'])
            for s in batch:
                print('Reviewing',s['id'],flush=True)
                s['views'] = {}
                relevant = [r for r in rules if not r.get('screens') or s['id'] in r['screens']]
                for size in SIZES:
                    try:
                        view = capture(browser,root/s['repo'],s,size,out,relevant,tokens)
                    except Exception as exc:
                        print(s['id'],size,str(exc)[:150],flush=True)
                        view = dict(error=str(exc) if isinstance(exc,ValueError) else 'Capture failed · '+type(exc).__name__)
                    s['views'][size] = view
            browser.close()
    # Only one software-rendered 3D scene at a time. Preserve gallery order.
    scenes = [s for s in screens if s['repo']=='macmillan']
    pages = [s for s in screens if s['repo']!='macmillan']
    lanes = max(1,min(len(pages),3))
    with ThreadPoolExecutor(max_workers=lanes) as pool:
        batches = [pages[i::lanes] for i in range(lanes)]
        batches[0] = scenes + batches[0]
        list(pool.map(worker,batches))
    (out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=1)+'\n')
    issues = list(failures(report,args.strict))
    print(len(screens),'states,',len(gaps),'coverage gaps,',len(issues),'failures')
    for issue in issues:
        print(issue)
    return int(bool(issues))

if __name__=='__main__':
    raise SystemExit(main())
