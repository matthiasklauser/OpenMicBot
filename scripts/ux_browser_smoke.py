#!/usr/bin/env python3
"""Optional desktop Chromium smoke test of ALL offline OpenMicBot HTML pages.

Requires an installed Chrome/Chromium binary. Does not install dependencies.
Checks DOM after local JS runs; not a full keyboard, WCAG, Safari or hardware
verification. Prints an explicit SKIP if no compatible browser is available.
"""
import pathlib
import http.server
import threading
import functools
import shutil
import subprocess
import sys

ROOT=pathlib.Path(__file__).resolve().parents[1]
PAGES={
    "index.html":("OpenMicBot","Parametric Rig Studio"),
    "motion_emulator.html":("OpenMicBot","Select a virtual rig, then connect"),
    "parametric_studio.html":("OpenMicBot","Reference warnings ("),
    "xyza_studio.html":("OpenMicBot","No exterior enclosure-boundary warnings"),
    "pivot_lab.html":("OpenMicBot","No threshold warning"),
    "pivot_feasibility.html":("OpenMicBot","Envelope-only minimum capsule depth"),
    "studio.html":("OpenMicBot","role=\"status\""),
}
CHROME=next((v for name in ("google-chrome","chromium","chromium-browser","chrome")
             if (v:=shutil.which(name))),None)

def main():
    if not CHROME:
        print("SKIP browser QA: Chrome/Chromium not installed; manual browser QA required.")
        return 0
    # Use a local-only HTTP server to preserve same-origin JS error details.
    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        def log_message(self, fmt, *args):
            pass
    server=http.server.ThreadingHTTPServer(
        ("127.0.0.1",0),
        functools.partial(QuietHandler,directory=str(ROOT)))
    thread=threading.Thread(target=server.serve_forever,daemon=True)
    thread.start()
    failed=[]
    for page,checks in PAGES.items():
        url=f"http://127.0.0.1:{server.server_port}/software/{page}"
        cmd=[CHROME,"--headless","--disable-gpu","--no-sandbox",
             "--disable-dev-shm-usage","--disable-background-networking",
             "--virtual-time-budget=2500","--dump-dom",url]
        try:
            proc=subprocess.run(cmd,capture_output=True,text=True,timeout=25)
            output=proc.stdout
            missing=[needle for needle in checks if needle not in output]
            if proc.returncode or missing:
                failed.append((page,proc.returncode,missing))
                print("FAIL",page,missing,"chrome_exit",proc.returncode)
                if page=="parametric_studio.html":
                    at=output.find('id="status"')
                    print("STATUS DOM:",output[at:at+750] if at>=0 else "missing status element")
                    print("CHROME STDERR:",proc.stderr[-1300:])
            else:
                print("PASS browser DOM",page)
        except subprocess.TimeoutExpired:
            failed.append((page,"timeout",[]))
            print("FAIL timeout",page)
    server.shutdown()
    server.server_close()
    return 1 if failed else 0

if __name__=="__main__":
    sys.exit(main())
