"""Named states supplement automatic HTML and React route discovery."""
from hashlib import sha256
from pathlib import Path
from urllib.parse import quote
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
            layer.title(), 'harbormaster-forecast/index.html?layers='+layer, selector+'[aria-pressed="true"]', [], 'Simulation')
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
    for key, label, fragment in [
        ('user','Add User','users'),('vendor','New Vendor','vendors'),('vendor-bid','Associate to Bid','vendors'),
        ('req','Add Requirement','bid/bid-ptwn-2026-014/requirements'),
        ('invite-vendor','Add / Invite Vendor','bid/bid-ptwn-2026-014/vendors'),
        ('announcement','New Announcement','bid/bid-ptwn-2026-014/announcements')]:
        add('tools','Bid Manager','bid-manager/index.html','dialog-'+key,label,bids+'#'+fragment,'#'+key+'-form',
            [f'button:has-text("{label}")'], 'Sample bids')
    dev = 'button[aria-label="Developer tools"]'
    for key, title, fragment, ready, clicks in [
        ('inbox','Simulated inbox','bids','text=Simulated Email Inbox',[dev,'button:has-text("Simulated Inbox")']),
        ('view-ann','Announcement preview','bid/bid-ptwn-2026-014/announcements','text=Target Vendors:',
         ['button:has-text("View Packaged Email")']),
        ('auth','Vendor sign in','bids','#auth-step-1-form',
         [dev,'persona:vendor:guest','button:has-text("Sign in with your email")']),
        ('participate','Vendor participation','bid/bid-ptwn-2026-014/requirements','#participate-form',
         [dev,'persona:user:u-plymouth','button:text-is("Participate")']),
        ('team','Vendor team','bids','main h1',[dev,'persona:user:u-elena','navigate:team'])]:
        add('tools','Bid Manager','bid-manager/index.html','bid-'+key,title,bids+'#'+fragment,ready,clicks,'Sample bids')
    for path in sorted((root/'tools/bid-manager/src').glob('**/*.tsx')):
        if path.name.endswith(('Modal.tsx','View.tsx')) and path.parent.name in ('views','modals') and path.stem not in (
                'BidsIndexView','BidDetailView','VendorsControlPanelView','UsersControlPanelView','NewBidModal',
                'UserModal','VendorModal','VendorBidModal','RequirementModal','InviteVendorModal','AnnouncementModal',
                'AuthModal','InboxModal','ParticipateModal','ViewAnnouncementModal','MyVendorTeamView'):
            gaps.append(['tools',path.stem,'Needs a persona or dialog path',str(path.relative_to(root/'tools'))])
    for tab in ['datasets','tools','stations']:
        add('data-catalog','Data Catalog','browser/index.html','catalog-'+tab,tab.title(),'',
            f'#tab-{tab}[aria-selected="true"]', ['#tab-'+tab])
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
        add('lex','Lex','prototype/src/shell.html','lex-'+flow,flow.title()+' · offline',
            'prototype/Lex.html#'+flow+'/review-example','#view h1',(), 'Offline')
    for key, label in [('motion','Color & motion'),('directions','Directions'),('studies','App studies'),('mix','Mix & match')]:
        add('design-system','Workshop','index.html','workshop-'+key,label,'index.html#'+key,'#main > *',(), 'Study')
    explorer = root/'design-system/explorer/app.js'
    if explorer.exists():
        for key,label in re.findall(r"\[\s*'([\w-]+)',\s*'[.\w-]+',\s*'([^']+)'",explorer.read_text().split('];')[0]):
            add('design-system','Design explorer','explorer/index.html','study-'+key,label,
                'explorer/index.html#'+key,'#demo > *',(), 'Study')
    for key,label in [('pier','Globe'),('explore','Explore'),('simulate','Simulate'),('inspect','Inspect'),
                      ('board','Board view'),('map','2D map')]:
        active = key in ('explore','simulate','inspect')
        url = 'dist/index.html'+{'map':'?map=2d','pier':'','board':'?mode=board'}.get(key,'?mode=desktop')
        add('macmillan','MacMillan','index.html','pier-'+key,label,url,
            f'button[data-workspace="{key}"][aria-pressed="true"]' if active else 'canvas',
            [f'button[data-workspace="{key}"]'] if active else [], 'Simulation')
    routes = root/'pierkeeper/web/src/App.tsx'
    if routes.is_file():
        source = routes.read_text()
        for path in sorted(set(re.findall(r'<Route\s+path="([^"]+)"',source))):
            if path in ('*','/admin','/admin/*','/towns','/console','/console/municipalities',
                        '/console/municipalities/:slug','/checkout/return','/unsubscribe',
                        '/verify-email','/verify-email-change','/set-password') or ':shareId' in path:
                gaps.append(['pierkeeper',path,'Redirect, fallback or token required','web/src/App.tsx'])
                continue
            persona = 'visitor'
            if path.startswith('/console/'):
                persona = 'super' if path.split('/')[2] in ('compliance','tracker','authorities','platform') else 'admin'
            elif path.startswith(('/account','/permits','/invoices','/applications')):
                persona = 'customer'
            key = 'pk-'+(path[1:].replace('/','-').replace(':','by-') or 'home')
            base = '' if path in ('/','/login','/register','/explore','/reset') or persona=='super' else '/provincetown'
            title = path.strip('/').replace('/',' · ').replace('-',' ').title() or 'Home'
            add('pierkeeper','PierKeeper','web/src/App.tsx',key,title,base+path,
                '#root > *',(),persona.title()+' fixture')
            screens[-1]['persona'] = persona
            if path in ('/account/permits/:id','/console/applications'):
                screens[-1]['mode'] = 'Legacy redirect · '+persona
        covered.add(('pierkeeper','web/index.html'))
    # Public mockups are never counted as working routes.
    excluded = {'design-system':{'review/index.html'},'lex':{'prototype/src/pages-index.html'},
                'pierkeeper':{'web/mock.html','backend/internal/webui/public/index.html'},
                'macmillan':{'build/viewer_template.html'}}
    for repo in PROJECTS:
        base = root/repo
        if not base.is_dir():
            gaps.append([repo,'Check checkout','Repository unavailable',''])
            continue
        for p in sorted(base.rglob('*.html')):
            rel = p.relative_to(base)
            if set(rel.parts) & {'node_modules','dist','.git','coverage','docs','build-output','venv'}:
                continue
            if (repo,str(rel)) in covered or str(rel) in excluded.get(repo,set()) or (
                    repo=='lex' and rel.parent==Path('prototype') and p.name in ('Lex.html','index.html')):
                continue
            if any(part.startswith('.') for part in rel.parts) or p.is_symlink() or not p.is_file():
                continue
            # Independent of scan order, and safe for gallery links and screenshot filenames.
            source = rel.as_posix()
            key = 'page-'+repo+'-'+sha256(source.encode()).hexdigest()[:16]
            app = rel.parts[0] if len(rel.parts)>1 else repo
            title = rel.parent.name if rel.name=='index.html' else rel.stem
            add(repo, app.replace('-', ' ').title(), source, key,
                title.replace('-', ' ').title() or 'Home', quote(source), mode='Discovered')
    assert len({s['id'] for s in screens})==len(screens)
    return screens, gaps
