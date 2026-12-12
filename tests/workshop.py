from playwright.sync_api import sync_playwright
import os
import shutil
from pathlib import Path
from threading import Thread
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

os.chdir(Path(__file__).resolve().parents[1])
server = ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler)
Thread(target=server.serve_forever, daemon=True).start()

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which("chromium"))
    p = b.new_page(viewport={"width": 1440, "height": 940}, accept_downloads=True)
    errors = []
    p.on("pageerror", lambda error: errors.append(str(error)))
    requests = []
    p.on("request", lambda req: requests.append(req.url[:80]))
    p.goto(f"http://127.0.0.1:{server.server_port}/dist/Provincetown.html")
    p.evaluate("document.fonts.ready")
    click = lambda sel: p.locator(sel).first.click(timeout=2400)

    def check():
        p.evaluate("document.fonts.ready")
        assert p.evaluate(
            "Array.from(document.images).every(img=>img.complete&&img.naturalWidth>0)"
        )
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert not errors, errors

    check()
    assert len(requests) == 1, requests
    p.screenshot(path="dist/Color-motion.png", full_page=True)
    assert p.locator(".lockup svg").count() == 3
    # The pin enters from above. It must fit its SVG even at the start of the drop.
    for ms in range(320, 980, 20):
        assert p.evaluate(
            """ms=>{
            drawFrame(ms)
            const pin=document.querySelector('[data-part="pin"]')
            return pin.getBoundingClientRect().top >= pin.ownerSVGElement.getBoundingClientRect().top
        }""",
            ms,
        )
    p.evaluate("drawFrame(duration)")
    click("#speed")
    click("#play")
    p.wait_for_function("time>40 && time<1200")
    click("#play")
    assert p.evaluate("frame===0 && time<1200")
    p.locator("#seek").press("End")
    assert p.evaluate("time===duration")
    for m in range(3):
        click(f'[data-mode="{m}"]')
        for i in range(3):
            click(f'[data-open="{i}"]')
            with p.expect_download(timeout=3000) as d:
                click("[data-svg]")
            data = d.value.path().read_text()
            assert ("<linearGradient" in data) == (m == 0)
            assert "<svg" in data
            p.keyboard.press("Escape")
    click('[data-test="0"]')
    assert p.locator("#lastDigit").inner_text() == "6"
    click('[data-stop="1"]')
    assert p.locator('[data-stop="1"]').get_attribute("aria-pressed") == "true"
    click(".confirm")
    assert p.locator(".confirm").get_attribute("aria-pressed") == "true"
    p.emulate_media(reduced_motion="reduce")
    p.wait_for_function('document.querySelector("#play").disabled')
    click('[data-test="0"]')
    assert p.evaluate('document.querySelector("#lastDigit").getAnimations().length===0')
    p.emulate_media(reduced_motion="no-preference")
    p.wait_for_function('!document.querySelector("#play").disabled')
    click("#reduced")
    assert p.locator("#play").is_disabled()
    click("#reduced")
    click('nav [href="#directions"]')
    p.wait_for_selector(".card")
    p.evaluate("document.fonts.ready")
    check()
    assert len(requests) == 1, requests
    p.screenshot(path="dist/Directions.png", full_page=True)
    click('[href="#studies"]')
    p.wait_for_selector(".study")
    p.evaluate("document.fonts.ready")
    p.screenshot(path="dist/App-studies.png", full_page=True)
    click('[data-act="unit"]')
    assert p.locator(".reading strong").all_inner_texts() == ["2.57 m"] * 3
    click('[data-act="table"]')
    assert p.locator("table").count() == 3
    click('[data-study="1"]')
    click('[data-place="1"]')
    assert p.get_by_text("2. Harbor office").count() == 3
    click('[data-act="next"]')
    assert p.get_by_text("3. Ferry dock").count() == 3
    click('[data-study="2"]')
    click('[data-act="step"]')
    assert p.get_by_text("Vehicle registration").count() == 3
    click('[data-fav="1"]')
    p.reload()
    click("#saved")
    click(".saveditem .explore")
    click('[data-use="1"]')
    p.select_option('[data-mix="1"]', "0")
    p.select_option('[data-mix="2"]', "2")
    with p.expect_download(timeout=3000) as d:
        click('[data-act="css"]')
    content = d.value.path().read_text()
    assert (
        "Newsreader" in content
        and "#1646E8" in content
        and "--ppc-radius: 2px" in content
    )
    click('[data-act="guide"]')
    p.fill("#notes", "Test choices.")
    p.keyboard.press("Escape")
    p.reload()
    click('[data-act="guide"]')
    assert p.input_value("#notes") == "Test choices."
    with p.expect_download(timeout=3000) as d:
        click('[data-act="notes"]')
    assert "Test choices." in d.value.path().read_text()
    p.keyboard.press("Escape")
    p.select_option('[data-mix="0"]', "3")
    for i, color in enumerate(["#1647CB", "#007351", "#B2174B"]):
        click(f'[data-study="{i}"]')
        assert p.evaluate("tokens(...mix).accent") == color
    for w in [320, 390, 600, 768, 970, 1024, 1366, 1920]:
        p.set_viewport_size({"width": w, "height": 800})
        for page in ["motion", "directions", "studies", "mix"]:
            click('nav [href="#' + page + '"]')
            p.wait_for_selector('nav [href="#' + page + '"][aria-current]')
            check()
            if page == "motion":
                click('[data-mode="0"]')
                check()
            elif page == "directions":
                click('[data-detail="2"]')
                check()
                assert p.evaluate("modal.scrollWidth<=modal.clientWidth")
                p.keyboard.press("Escape")
            else:
                for i in range(3):
                    click('[data-study="' + str(i) + '"]')
                    check()
    print("All interactions and viewport checks passed.", errors)
