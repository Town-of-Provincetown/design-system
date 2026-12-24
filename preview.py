"""Render the three treatments at 30 fps using the workshop animation timeline."""

from playwright.sync_api import sync_playwright
import os
import subprocess
import shutil
from pathlib import Path
from threading import Thread
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

os.chdir(Path(__file__).resolve().parent)
server = ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler)
Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which("chromium"))
    p = b.new_page(viewport={"width": 1280, "height": 720})
    p.goto(f"http://127.0.0.1:{server.server_port}/dist/Provincetown.html#motion")
    p.evaluate("document.fonts.ready")
    p.add_style_tag(
        content="""
 nav,#saved,.intro,.player,.sectionhead,.footnote,.effect .spread:last-child{display:none}
 .mast{height:82px}.mast::after{content:attr(data-step);font-size:17px;font-weight:550}
 .motion-stage{margin:28px 0 24px}.marks{padding:20px 0 30px}
 .effect{padding:20px}.sample{margin-bottom:0}
 .glyph{width:210px}.wrap{width:91%}
 .effect h3{font-size:18px}.effect small{font-size:14px}
 """
    )
    proc = subprocess.Popen(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-framerate",
            "30",
            "-f",
            "image2pipe",
            "-i",
            "-",
            "-vcodec",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-crf",
            "15",
            "-movflags",
            "+faststart",
            "preview.mp4",
        ],
        stdin=subprocess.PIPE,
    )
    for f in range(252):
        p.evaluate(
            """f=>{
   const variant=f>=175?0:f>=139?2:f>=103?1:0;
   if(mode!==variant)document.querySelectorAll('[data-mode]')[variant].click()
   const durationMS=(f<103?f/30:f<139?(f-103)/30:f<175?(f-139)/30:(f-175)/30)*1000;
   drawFrame(Math.min(1200,durationMS*(variant?1.5:1)));
   $('.mast').dataset.step='Color & motion   /   '+modes[variant]+'   ·   Sample data';
   if([46,218].includes(f))act(0);
   if([62,130,163,221].includes(f))act(1);
   if([81,156,228].includes(f))act(2);
   document.getAnimations().forEach(a=>{
     if(!a._origin){a.pause();a._origin=f}
     a.currentTime=Math.min((f-a._origin)*1000/30,a.effect.getTiming().duration);
     if(a.currentTime>=a.effect.getTiming().duration)a.finish()
   })
  }""",
            f,
        )
        frame = p.screenshot()
        if f == 100:
            open("preview.png", "wb").write(frame)
        proc.stdin.write(frame)
    proc.stdin.close()
    assert proc.wait() == 0
