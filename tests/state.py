"""Synthetic shell and tool hosted on the kit test server."""


def check_state(browser, origin):
    page = browser.new_page()
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(origin)
    page.evaluate("""async () => {
        document.body.innerHTML = '<iframe src="starter/?embed=woodblock"></iframe>'
        window.frame = document.querySelector('iframe')
        window.writes = []
    }""")
    child = page.frame_locator('iframe')
    child.locator('#rows').wait_for()
    tool = next(f for f in page.frames if f.parent_frame)
    setup = """async url => {
        window.kit = await import(url)
        window.codec = kit.publicState({view:['harbor','marine'], time:'time'})
        window.config = {tool:'sample', path:'home', codec}
    }"""
    for context in (page, tool):
        context.evaluate(setup, origin + 'state/v1.js')
    assert page.evaluate("""() => {
        const invalid = ['token=abc','view=private','time=2026-02-30T10%3A00%3A00Z',
            'view=marine&view=marine','view=%ZZ','x'.repeat(513),null,[]]
        return invalid.every(q=>codec.decode(q) === null) &&
            codec.encode({view:'harbor', report:'abc'}) === null &&
            codec.encode({time:'now', view:'marine'}) === 'time=now&view=marine' &&
            kit.childState(config) === null
    }""")
    page.evaluate("""() => {
        window.shell = kit.shellState({...config, frame, initial:'view=harbor',
            commit(query, mode) {
                writes.push(mode)
                history[mode+'State'](query, '', '#/sample?'+query)
            }})
        history.replaceState('view=harbor','','#/sample?view=harbor')
        window.onpopstate = e => shell.restore(e.state)
    }""")
    # Old child ignores probe. The latest route wins when its module arrives.
    assert not page.evaluate("shell.ready()")
    assert not page.evaluate("shell.restore('report=private')")
    tool.evaluate("""() => {
        window.views = []
        window.client = kit.childState({...config, render(view) {
            views.push(view)
            if (client.change({view:'marine'})) throw Error('echo')
        }})
    }""")
    page.wait_for_function('shell.ready()')
    assert tool.evaluate('views.at(-1)') == {'view':'harbor'}
    assert page.evaluate("""() => {
        const msg = {version:1, capability:'public-state-v1', tool:'sample',path:'home',type:'state.ready'}
        for (const patch of [{origin:'https://example.org'}, {source:window},
          ...[{tool:'other'},{path:'other'},{version:2},{extra:1},{capability:'old'}].map(x=>({data:{...msg,...x}}))])
            dispatchEvent(new MessageEvent('message',{data:msg,origin:location.origin,source:frame.contentWindow,...patch}))
        return shell.ready()
    }""")
    assert tool.evaluate("client.change({view:'marine',time:'now'})")
    page.wait_for_function('writes.length === 1 && shell.ready()')
    assert tool.evaluate("client.change({time:'2026-12-23T19:00:00Z'},'replace')")
    page.wait_for_function('writes.length === 2 && shell.ready()')
    assert page.evaluate("location.hash") == '#/sample?time=2026-12-23T19%3A00%3A00Z'
    page.evaluate('history.back()')
    tool.wait_for_function("views.at(-1).view === 'harbor'")
    page.evaluate('history.forward()')
    tool.wait_for_function("views.at(-1).time === '2026-12-23T19:00:00Z'")
    assert page.evaluate('writes') == ['push', 'replace']
    page.evaluate('shell.close()')
    tool.evaluate("client.close(); window.legacy = kit.childState({...config,render(){}})")
    assert not tool.evaluate("legacy.change({view:'marine'})")
    page.evaluate("window.late = kit.shellState({...config,frame,commit(){}})")
    page.wait_for_function('late.ready()')
    assert not errors, errors
    page.close()
