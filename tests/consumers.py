"""Exercise actual consumers on a sibling server or on the deployed Town site."""
import datetime
import os
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get('TOWN_URL','https://town-of-provincetown.github.io').rstrip('/')
# The joined field owns its outer corner. The inset choice is two pixels smaller.
FIXTURES = os.getenv('PINNED_CONSUMERS') == '1'
EMBEDDED = [
    ('bigboard', '#refresh', 0),
    ('data-catalog', '.intro .finder input', 0),
    ('lex/catalog', '.catalog .book', 0),
    ('harbormaster-forecast', '#share-view', 0),
    ('design-system/kit', '.family-examples .wb-choices button', 2),
    ('design-system/templates', '#export', 0),
    ('design-system', '.btn', 0),
]


def check_frames(context):
    editor = context.new_page()
    editor.goto(BASE+'/design-system/templates/',wait_until='domcontentloaded')
    for tool,selector,inset in EMBEDDED:
        if FIXTURES and tool in ('data-catalog', 'lex/catalog'):
            continue
        page = context.new_page()
        page.goto(BASE+'/woodblock/#/'+tool,wait_until='domcontentloaded')
        frame = page.frame_locator('main iframe')
        target = frame.locator(selector).first
        expect(target).to_be_attached(timeout=20000)
        for r in (8,18,0):
            editor.evaluate('r=>designSystem.save({...designSystem.defaults,radius:r})', r)
            expect(page.locator('#query')).to_have_css('border-top-left-radius', f'{r}px')
            expect(target).to_have_css('border-top-left-radius', f'{max(0,r-inset)}px')
            if tool=='data-catalog':
                expect(frame.locator('.intro button')).to_have_css('border-top-right-radius', f'{r}px')
                expect(frame.locator('.panel').first).to_have_css('border-top-left-radius', f'{r}px')
            if tool=='bigboard':
                expect(frame.locator('#views button').first).to_have_css('border-top-left-radius', f'{max(0,r-2)}px')
        editor.evaluate('''() => designSystem.save({...designSystem.defaults,
            gap:40,accent:'#08716c',font:'Georgia',motion:'land'})''')
        for role,value in [('gap','40px'),('accent','#08716c'),('interaction','280ms'),('font','Georgia,serif')]:
            expect(frame.locator('html')).to_have_css('--wb-'+role,value)
        print('Draft propagation passed',tool,flush=True)
        page.close()
    editor.close()


def water_fixture(route):
    # Never rely on the availability, age or value of live readings.
    now = datetime.datetime.now(datetime.timezone.utc)
    def point(hours):
        return dict(validTime=(now+datetime.timedelta(hours=hours)).isoformat(),primary=4)
    data = {}
    if urlsplit(route.request.url).path.endswith('/stageflow'):
        data = dict(observed=dict(data=[point(-24),point(0)]),
                    forecast=dict(issuedTime=now.isoformat(),data=[point(12),point(360)]))
    route.fulfill(json=data)


def check_standalone(context):
    page = context.new_page()
    for path,selector in [('tools/harbor-tools.html', '.wb-launcher #launch-links a'),
                          ('tools/lex-lean/', 'td[data-label]'),
                          ('tools/bid-manager/', 'button'),
                          ('tools/bigboard/', '#refresh'),
                          ('tools/harbormaster-forecast/', '#share-view'),
                          ('data-catalog/', 'input'),
                          ('design-system/', '.wb-button'),
                          ('design-system/templates/browse/', '.intro input'),
                          ('woodblock/', '.wb-tool-grid > a'),
                          ('macmillan/', '#public-modes')]:
        if FIXTURES and path in ('tools/harbor-tools.html', 'tools/bid-manager/', 'macmillan/', 'data-catalog/'):
            continue
        page.goto(BASE+'/'+path,wait_until='domcontentloaded')
        expect(page.locator(selector).first).to_be_attached(timeout=15000)
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),path
        if path=='woodblock/':
            page.locator('#tools summary').click()
            expect(page.locator('#tools .wb-popover')).to_be_visible()
            page.keyboard.press('Escape')
            expect(page.locator('#tools .wb-popover')).to_be_hidden()
        if path=='tools/lex-lean/':
            assert page.locator('td').evaluate_all('els=>els.every(e=>e.dataset.label)')
        print('Standalone passed',path,flush=True)
    page.route('https://*.noaa.gov/**',water_fixture)
    page.goto(BASE+'/tools/water-level/',wait_until='domcontentloaded')
    chosen = page.locator('#zb [aria-pressed=true]')
    expect(chosen).to_have_count(1)
    for button in page.locator('#zb button').all():
        button.press('Enter')
        expect(chosen).to_have_count(1)
        expect(button).to_have_attribute('aria-pressed','true')
    page.locator('#zb button').first.press('Enter')
    nav = page.locator('#nav')
    box = nav.bounding_box()
    x,y = box['x']+box['width']*.12,box['y']+box['height']/2
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x+40,y,steps=5)
    page.mouse.up()
    expect(chosen).to_have_count(0)
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    print('Water Level keyboard and drag passed')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'))
        for width in (1440,390):
            ctx = browser.new_context(viewport={'width':width,'height':850},reduced_motion='reduce')
            ctx.set_default_timeout(15000)
            check_frames(ctx)
            ctx.close()
            ctx = browser.new_context(viewport={'width':width,'height':850},reduced_motion='reduce')
            check_standalone(ctx)
            ctx.close()
            if not FIXTURES:
                ctx = browser.new_context(viewport={'width':width,'height':850}, java_script_enabled=False)
                page = ctx.new_page()
                page.goto(BASE+'/tools/harbor-tools.html')
                expect(page.locator('#launch-links a[href="water-level/"]')).to_be_visible()
                expect(page.locator('#launch-links a[href="harbormaster-forecast/"]')).to_be_visible()
                expect(page.locator('#saved-views a')).to_have_count(3)
                ctx.close()
        browser.close()
