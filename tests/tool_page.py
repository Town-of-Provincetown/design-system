"""Check where a tool page opens: by itself, in a frame, and as a copy."""
SITE = 'https://town-of-provincetown.github.io'
TOOL = """<!doctype html><title>Tool</title><header data-standalone>Header</header><main>Tool page</main>
<script>window.sent = []; addEventListener('message', e => sent.push(e.data))</script>
<script src="/design-system/kit/v1/tool.js" data-tool="sample" data-views="list" %s></script>"""


def check_tool_page(browser, origin):
    page = browser.new_page()
    page.set_default_timeout(4000)

    def site(route):
        path = route.request.url.replace(SITE, '').split('?')[0]
        if path.startswith('/design-system/'):
            return route.fulfill(response=page.request.get(origin.replace('/design-system/kit/', path)))
        if path.startswith('/woodblock/'):
            return route.fulfill(content_type='text/html', body='WoodBlock')
        route.fulfill(content_type='text/html', body=TOOL % ('' if path == '/plain/' else 'data-opens-in="woodblock"'))

    page.route(SITE+'/**', site)
    page.route('https://notion.example/**', lambda r: r.fulfill(content_type='text/html', body=(
        "<script>window.sent = []; addEventListener('message', e => sent.push(e.data))</script>"
        f'<iframe src="{SITE}/sample/{r.request.url.split("/")[-1]}"></iframe>')))

    # Opened by itself, the page moves to the same section in WoodBlock.
    for hash, wanted in (('', ''), ('#list', '/list'), ('#list/3', '/list/3'), ('#lat=42.05', '')):
        page.goto('about:blank')
        page.goto(SITE+'/sample/'+hash, wait_until='commit')
        page.wait_for_url(SITE+'/woodblock/#/sample'+wanted)
    # These stay where they are.
    for path in ('/plain/', '/sample/?embed=page', '/sample/?embed=woodblock', '/staging/sample/', '/sample/development/'):
        page.goto(SITE+path)
        page.wait_for_timeout(150)
        assert page.url == SITE+path, (path, page.url)
        assert page.locator('header').is_visible() == ('embed' not in path), path
    # Another site can frame it either way. Neither moves it or sends messages.
    for query in ('', '?embed=page'):
        page.goto('https://notion.example/'+query)
        frame = page.frame_locator('iframe')
        frame.get_by_text('Tool page').wait_for()
        page.wait_for_timeout(150)
        assert page.frames[1].url == SITE+'/sample/'+query
        assert frame.locator('header').is_visible() == (query == '')
        assert page.evaluate('sent') == []
    page.close()
