"""Named states supplement automatic HTML and React route discovery."""
from pathlib import Path
import re

PROJECTS = ('design-system','tools','data-catalog','lex','macmillan','pierkeeper')
SIZES = {'desktop': (1360, 900), 'phone': (390, 844)}


def inventory(root):
    screens, gaps = [], []
    covered = set()
    def add(repo, app, source, key, name, url='', ready='body', clicks=(), mode=''):
        covered.add((repo, source))
        screens.append(dict(repo=repo, app=app, source=source, id=key, title=name,
                            url=url or source, ready=ready, clicks=clicks, mode=mode))

    for layer in ['wind','water','pressure','waves','combined']:
        selector = f'[data-layer="{layer}"]'
        add('tools','Harbormaster Forecast','harbormaster-forecast/index.html','forecast-'+layer,
            layer.title(), '', selector+'[aria-pressed="true"]', [] if layer=='wind' else [selector], 'Simulation')
    add('tools','Harbor Tools','index.html','portal','Tool directory','','#launch-links')
    add('tools','Water Level','water-level/index.html','water','Tide chart','','#stats > *',(), 'Synthetic tide')
    add('tools','Harbormaster Forecast','harbormaster-forecast/models.html','models','Model comparison','','#cursor',(), 'Offline')
    add('tools','Harbormaster Forecast','wind-and-tide/index.html','redirect','Wind and Tide redirect','','#app-root',(), 'Redirect')
    add('tools','Bigboard','bigboard/index.html','board','Pipelines','','#status',(), 'Offline')
    add('tools','Bigboard','bigboard/index.html','board-about','About the data','','dialog[open]', ['[data-about]'], 'Offline')
    add('tools','Lex Lean','lex-lean/index.html','lean','Source register','','#sources-body tr')
    bids = 'bid-manager/dist/index.html'
    for key, label, fragment in [('bids','Solicitations','bids'),('vendors','Vendors','vendors'),('users','Users','users')]:
        add('tools','Bid Manager','bid-manager/index.html',key,label,bids+'#'+fragment,'main h1',(), 'Sample bids')
    for tab in ['requirements','vendors','qa','announcements']:
        add('tools','Bid Manager','bid-manager/index.html','bid-'+tab, 'Bid · '+('Q&A' if tab=='qa' else tab.title()),
            bids+'#bid/bid-ptwn-2026-014/'+tab,'main h1',(), 'Sample bids')
    add('tools','Bid Manager','bid-manager/index.html','new-bid','New bid',bids,'#new-bid-form',
        ['button:has-text("New Bid")'], 'Sample bids')
    for path in sorted((root/'tools/bid-manager/src').glob('**/*[wl].tsx')):
        if path.name.endswith(('Modal.tsx','View.tsx')) and path.parent.name in ('views','modals') and path.stem not in (
                'BidsIndexView','BidDetailView','VendorsControlPanelView','UsersControlPanelView','NewBidModal'):
            gaps.append(['tools',path.stem,'Needs a persona or dialog path',str(path.relative_to(root/'tools'))])
    for tab in ['datasets','tools','stations']:
        add('data-catalog','Data Catalog','browser/index.html','catalog-'+tab,tab.title(),'',
            '#catalog-list li', ['#tab-'+tab])
    for key, label, path, wait in [('regional','Regional forecast','browser/forecast','#forecast-main'),
                                   ('coast','Coastal map','browser/maps','#app-root'),
                                   ('tideline','Tideline preview','maps/preview','#map')]:
        add('data-catalog','Data Catalog',path+'/index.html',key,label,'',wait,(), 'Offline')
    for key, label in [('catalog','Code library'),('read/h/mooring-permits-fees','Mooring permits'),
                       ('lab','Shellfish test'),('review','Review'),('structure','Structure'),
                       ('post-review','Post-review'),('publish','Publish'),('account','Account'),
                       ('drafts','Drafts'),('import','Import'),('export-drafts','Export drafts')]:
        add('lex','Lex','prototype/src/shell.html','lex-'+key.split('/')[0],label,
            'prototype/Lex.html#'+key,'#view > *',(), 'Offline')
    for flow in ['setup','invite','reset']:
        gaps.append(['lex',flow,'Needs a synthetic link','prototype/src/shell.html'])
    for key, label in [('motion','Color & motion'),('directions','Directions'),('studies','App studies'),('mix','Mix & match')]:
        add('design-system','Workshop','index.html','workshop-'+key,label,'index.html#'+key,'#main > *',(), 'Study')
    explorer = root/'design-system/explorer/app.js'
    if explorer.exists():
        for key,label in re.findall(r"\[\s*'([\w-]+)',\s*'[.\w-]+',\s*'([^']+)'",explorer.read_text().split('];')[0]):
            add('design-system','Design explorer','explorer/index.html','study-'+key,label,
                'explorer/index.html#'+key,'#demo > *',(), 'Study')
    for key,label in [('pier','Pier overview'),('explore','Explore'),('simulate','Simulate'),('inspect','Inspect'),
                      ('board','Board view'),('map','2D map')]:
        active = key in ('explore','simulate','inspect')
        url = 'dist/index.html'+{'map':'?map=2d','board':'?mode=board'}.get(key,'')
        add('macmillan','MacMillan','index.html','pier-'+key,label,url,
            f'[data-workspace="{key}"][aria-pressed="true"]' if active else 'canvas',
            ['#local-tools',f'[data-workspace="{key}"]'] if active else [], 'Simulation')
    routes = root/'pierkeeper/web/src/App.tsx'
    if routes.is_file():
        for path in sorted(set(re.findall(r'<Route\s+path="([^"]+)"',routes.read_text()))):
            if path in ['/login','/register','/reset','/explore','/','/waitlists','/available','/apply']:
                add('pierkeeper','PierKeeper','web/index.html','pk-'+(path[1:] or 'home'),path,
                    path,'#root > *',(), 'Visitor fixture')
            else:
                gaps.append(['pierkeeper',path,'Needs route verification or a test record','web/src/App.tsx'])
    # Public mockups are never counted as working routes.
    excluded = {'design-system':{'review/index.html'},'lex':{'prototype/src/pages-index.html'},
                'pierkeeper':{'web/mock.html','backend/internal/webui/public/index.html'},
                'macmillan':{'build/viewer_template.html'}}
    for repo in PROJECTS:
        base = root/repo
        if not base.is_dir():
            gaps.append([repo,'Repository unavailable','Check checkout',''])
            continue
        for p in sorted(base.rglob('*.html')):
            rel = p.relative_to(base)
            if set(rel.parts) & {'node_modules','dist','.git','coverage','docs','build-output','venv'}:
                continue
            if (repo,str(rel)) in covered or str(rel) in excluded.get(repo,set()) or (
                    repo=='lex' and rel.parent==Path('prototype') and p.name in ('Lex.html','index.html')):
                continue
            gaps.append([repo,str(rel),'Unregistered HTML entry point',str(rel)])
    assert len({s['id'] for s in screens})==len(screens)
    return screens, gaps
