from playwright.sync_api import sync_playwright
import hashlib
import json
import os
import shutil
from pathlib import Path
from threading import Thread
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

os.chdir(Path(__file__).resolve().parents[1])

pin = json.loads(Path("fixtures/catalog-pin.json").read_text(encoding="utf-8"))
assert pin["release_version"] == "v1.0.0"
assert pin["canonical_edition"] == "2026-12-14.1"
demo_out = next(o for o in pin["outputs"] if o["id"] == "demo.workshop")
ex_bytes = Path(demo_out["path"]).read_bytes()
assert hashlib.sha256(ex_bytes).hexdigest() == demo_out["sha256"]
ex_rows = json.loads(ex_bytes.decode("utf-8"))
assert all(r["synthetic"] is True and r["is_official_requirement"] is False for r in ex_rows)

server = ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler)
Thread(target=server.serve_forever, daemon=True).start()

chromium_path = (
    os.environ.get("CHROMIUM_EXECUTABLE")
    or shutil.which("chromium")
    or (
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
        if Path("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome").exists()
        else None
    )
)

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=chromium_path)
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
    assert p.evaluate("catalogMeta") == {
        "release_version": "v1.0.0",
        "canonical_edition": "2026-12-14.1",
        "record_id": "demo.workshop",
        "synthetic": True,
    }
    p.screenshot(path="dist/Color-motion.png", full_page=True)
    assert p.locator(".lockup svg").count() == 3
    names = ["Water", "Land", "Services"]
    assert p.locator(".lockup strong").all_inner_texts() == names
    assert p.locator(".effect h3").all_inner_texts() == [
        "Water level",
        "Pier map",
        "Parking permit",
    ]
    with p.expect_download() as css:
        click('[data-motion="css"]')
    assert css.value.path().read_text() == Path("tokens.css").read_text()
    p.add_style_tag(content=Path("tokens.css").read_text())
    for name, ms in zip(names, [180, 280, 360]):
        key = name.lower()
        assert (
            p.evaluate(
                "key => getComputedStyle(document.documentElement).getPropertyValue('--ppc-'+key+'-duration').trim()",
                key,
            )
            == f"{ms}ms"
        )
        p.goto(p.url.split("#")[0] + "#" + key)
        p.wait_for_selector("dialog[open]")
        assert p.locator("#modal-title").inner_text() == name
        p.keyboard.press("Escape")
        p.wait_for_function("location.hash==='#motion'")
    # Compare the same phase with and without a cloud. The three bands must
    # keep their order and return to exactly the exported still after a cycle.
    p.goto(p.url.split("#")[0] + "#water")
    p.wait_for_selector("[data-cloud]")
    assert p.locator("[data-cloud]").count() == 2
    click('[data-motion="compare"]')
    p.wait_for_function("comparisonFrame > 0")
    p.wait_for_function("comparisonFrame === 0")
    for cloud in [False, True]:
        click(f'[data-cloud="{str(cloud).lower()}"]')
        with p.expect_download() as d:
            click("[data-svg]")
        data = d.value.path().read_text()
        assert ("ppcwatercloud" in data) == cloud
        assert "<circle" not in data
        assert p.evaluate(
            """cloud => {
            const water = document.querySelector('.marks .glyph');
            const initial = water.innerHTML;
            const top = water.querySelector('path[data-part="water0"]');
            const sky = cloud ? water.querySelector('svg > path') : null;
            const limits = [Infinity,Infinity,Infinity];
            const peaks = [-Infinity,-Infinity,-Infinity];
            for(let ms=0;ms<=duration;ms+=10){
                drawFrame(ms);
                if(sky && sky.getBoundingClientRect().bottom >= top.getBoundingClientRect().top) return false;
                // At x=112 all three paths have a segment boundary.
                const heights = [...water.querySelectorAll('[data-part]')].map(p=>Number(p.getAttribute('d').match(/ 112 ([.0-9]+)/)[1]));
                if(!(heights[0]<heights[1] && heights[1]<heights[2]))return false;
                heights.forEach((h,i)=>{
                    peaks[i]=Math.max(h,peaks[i]);
                    limits[i]=Math.min(h,limits[i]);
                })
            }
            const range=peaks.map((v,i)=>v-limits[i]);
            return water.innerHTML===initial && range[0]>range[1] && range[1]>range[2] && range[2]>0;
        }""",
            cloud,
        )
    p.keyboard.press("Escape")
    p.wait_for_function("location.hash==='#motion'")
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
    click('[data-open="0"]')
    assert p.locator('[data-motion="compare"]').is_disabled()
    p.keyboard.press("Escape")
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
    assert p.evaluate("catalogMeta") == {
        "release_version": "v1.0.0",
        "canonical_edition": "2026-12-14.1",
        "record_id": "demo.workshop",
        "synthetic": True,
    }
    p.screenshot(path="dist/Directions.png", full_page=True)
    click('[href="#studies"]')
    p.wait_for_selector(".study")
    p.evaluate("document.fonts.ready")
    p.screenshot(path="dist/App-studies.png", full_page=True)
    click('[data-act="unit"]')
    assert p.locator(".reading strong").all_inner_texts() == ["2.57 m"] * 4
    click('[data-act="table"]')
    assert p.locator("table").count() == 4
    click('[data-study="1"]')
    click('[data-place="1"]')
    assert p.get_by_text("2. Harbor office").count() == 4
    click('[data-act="next"]')
    assert p.get_by_text("3. Ferry dock").count() == 4
    click('[data-study="2"]')
    click('[data-act="step"]')
    assert p.get_by_text("Vehicle registration").count() == 4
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
    click('nav [href="#directions"]')
    click('[data-detail="3"]')
    click('[data-use="3"]')
    p.wait_for_selector('[data-mix="0"]')
    p.reload()
    assert p.evaluate("mix") == [3, 3, 3]
    with p.expect_download() as css:
        click('[data-act="css"]')
    content = css.value.path().read_text()
    for token in ['accent: #1D3FB8', 'radius: 6px', 'body: "Inter"', 'label: "Inter"', 'bg: #F6F7F9']:
        assert '--ppc-' + token in content
    p.evaluate("localStorage.removeItem('ppc-mix-v2'); localStorage.setItem('ppc-mix', '[3,1,2]')")
    p.reload()
    assert p.evaluate("mix") == [4, 1, 2]
    for i, color in enumerate(["#1647CB", "#007351", "#B2174B"]):
        click(f'[data-study="{i}"]')
        assert p.evaluate("tokens(...mix).accent") == color
        assert (
            p.locator('[data-mix="0"] option:checked').inner_text()
            == "Auto · " + names[i]
        )
    for name, color in zip(names, ["#1647CB", "#007351", "#B2174B"]):
        p.select_option('[data-mix="0"]', label=name)
        for i in range(3):
            click(f'[data-study="{i}"]')
            assert p.evaluate("tokens(...mix).accent") == color
            assert p.evaluate("tokens(...mix).paper") == "#FFFFFF"
            assert float(p.evaluate("contrast(true)").split(":")[0]) >= 4.5
        with p.expect_download() as css:
            click('[data-act="css"]')
        assert f"--ppc-accent: {color};" in css.value.path().read_text()
    p.reload()
    assert p.locator('[data-mix="0"] option:checked').inner_text() == "Services"
    click('[data-act="reset"]')
    assert p.locator('[data-mix="0"] option:checked').inner_text() == "Auto · Water"
    for w in [320, 390, 600, 768, 970, 1024, 1366, 1920]:
        p.set_viewport_size({"width": w, "height": 800})
        for page in ["motion", "directions", "studies", "mix"]:
            click('nav [href="#' + page + '"]')
            p.wait_for_selector('nav [href="#' + page + '"][aria-current]')
            check()
            if page == "motion":
                click('[data-mode="0"]')
                click('[data-open="0"]')
                assert p.evaluate("modal.scrollWidth<=modal.clientWidth")
                p.keyboard.press("Escape")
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

    # The public entry point loads separate scripts and the generated palette.
    p.goto(f"http://127.0.0.1:{server.server_port}/")
    click('.explorer-link a[href="explorer/"]')
    p.wait_for_selector('#demo .mapbtn')
    assert p.evaluate("token('action')") == '#c8197c'
    check()
    p.set_viewport_size({"width": 390, "height": 850})
    p.locator('#picker').select_option('reader')
    p.wait_for_selector('#demo article')
    check()

# Exercise the self-contained review file in the same browser installation.
import runpy
runpy.run_path("tests/explorer.py")
