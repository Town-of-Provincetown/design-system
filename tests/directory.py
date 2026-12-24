"""Exercise the public CSS entry points independently, without the WoodBlock repo."""


def component_styles(page):
    # Both entry points must produce the same title, tint and radius.
    page.evaluate("document.documentElement.style.setProperty('--wb-radius','17px')")
    title = page.locator('.wb-page-title')
    cards = page.locator('.wb-tool-grid > a')
    assert title.evaluate("e=>getComputedStyle(e).textOverflow") == 'ellipsis'
    styles = cards.evaluate_all("""cards=>cards.map(e=>{
        const css = getComputedStyle(e)
        return [css.borderRadius, css.backgroundImage, getComputedStyle(e.querySelector('h3')).color]
    })""")
    assert all(radius == '17px' and tint != 'none' for radius, tint, _ in styles)
    assert len({color for _, _, color in styles}) == 3
    for el in [title, *cards.all()]:
        for hover in (False, True):
            if hover:
                el.hover()
            assert el.evaluate("""e=>['::before','::after'].every(part=>
                getComputedStyle(e,part).content==='none')""")
    page.mouse.move(0, 0)
    return styles


def check_directory(browser, origin):
    p = browser.new_page(viewport={'width': 1280, 'height': 800})
    p.goto(origin)
    assert p.locator('.wb-tool-grid > a').count() == 3
    grid = p.locator('.wb-tool-grid')
    assert grid.evaluate("e=>getComputedStyle(e).display") == 'grid'
    kit_styles = component_styles(p)
    title = p.locator('.wb-page-title').evaluate("e=>e.outerHTML")
    directory = grid.evaluate("e=>e.outerHTML")
    # Reuse the Kit example under the shell stylesheet alone. A local copy in
    # kit.css or a broken template import must not mask a missing component.
    p.set_content(f"""
        <link rel="stylesheet" href="../shared.css">
        <header>{title}</header>
        <main data-template="home"><div data-slot="home">
          <section>Introduction</section>
          {directory.replace('<nav ', '<nav data-slot="tools" ')}
          <section data-slot="why">Background</section>
          <section id="updates">Updates</section>
        </div></main>""")
    assert grid.evaluate("e=>getComputedStyle(e).display") == 'grid'
    assert component_styles(p) == kit_styles
    cards = grid.locator('a')
    heights = lambda: cards.evaluate_all("els=>els.map(e=>e.offsetHeight)")
    before = heights()
    p.locator('#updates').evaluate("e=>e.style.height='1200px'")
    assert heights() == before
    assert grid.bounding_box()['x'] > 400
    columns = lambda: grid.evaluate("e=>getComputedStyle(e).gridTemplateColumns.split(' ').length")
    p.evaluate("document.documentElement.style.setProperty('--wb-columns', '2')")
    assert columns() == 2
    p.evaluate("document.documentElement.style.setProperty('--wb-columns', '4')")
    assert columns() == 4
    p.set_viewport_size({'width':390,'height':800})
    assert columns() == 2
    assert grid.bounding_box()['x'] < 20
    p.close()
