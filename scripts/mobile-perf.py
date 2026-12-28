"""Optional lab check with Python Playwright and Chromium. Start npm run dev,
then run python scripts/mobile-perf.py [URL] [--projects]. Compare on the same host with
the same compression settings. These are frame intervals, not device FPS.
"""
from shutil import which
from statistics import median
import argparse

from playwright.sync_api import sync_playwright


def script_ms(cdp):
    metrics = cdp.send("Performance.getMetrics")["metrics"]
    return 1000 * next(m["value"] for m in metrics if m["name"] == "ScriptDuration")


def sample(browser, url, projects):
    page = browser.new_page(viewport={"width": 390, "height": 844},
                            device_scale_factor=2, is_mobile=True, has_touch=True)
    cdp = page.context.new_cdp_session(page)
    cdp.send("Network.enable")
    cdp.send("Network.emulateNetworkConditions", {
        "offline": False, "latency": 80, "downloadThroughput": 500000,
        "uploadThroughput": 200000,
    })
    cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
    page.add_init_script("""
        window.startupShift = 0;
        new PerformanceObserver(list => {
            for (const entry of list.getEntries()) {
                if (!entry.hadRecentInput) window.startupShift += entry.value;
            }
        }).observe({type: 'layout-shift'});
    """)
    if projects:
        cdp.send("Performance.enable")
        page.goto(url, wait_until="domcontentloaded")
        page.wait_for_timeout(1500)
        startup = script_ms(cdp)
        size = page.evaluate("""performance.getEntriesByType('resource')
            .filter(entry => entry.name.includes('.js'))
            .reduce((sum, entry) => sum + entry.encodedBodySize, 0)""")
        page.locator('[data-nav-link]', has_text="Projects").first.tap()
        page.wait_for_selector("article.projects.active")
        page.wait_for_timeout(1300)
        before = script_ms(cdp)
    else:
        page.goto(url, wait_until="commit")
        page.wait_for_function("""document.querySelector('.craft-hero-greeting')?.offsetWidth
            && !document.querySelector('#premium-preloader')?.offsetWidth""")
        hero = page.evaluate("performance.now()")
        page.wait_for_timeout(2000)
        resources = page.evaluate("""performance.getEntriesByType('resource')
            .reduce((sum, entry) => sum + entry.encodedBodySize, 0)""")
        shift = page.evaluate("window.startupShift")
        assert page.locator(".rk-desk-item:visible").count() == 3, "Missing mobile desk actions"
    scroll, slow = page.evaluate("""([distance, count]) => new Promise(resolve => {
        let last = performance.now(), frames = 0, slow = 0;
        const start = last;
        function step(now) {
            if (now - last > 32) slow++;
            last = now;
            window.scrollBy({top: distance, behavior: 'instant'});
            if (++frames < count) requestAnimationFrame(step);
            else resolve([now - start, slow]);
        }
        requestAnimationFrame(step);
    })""", [45, 90] if projects else [15, 60])
    if projects:
        assert page.evaluate("window.scrollY") == 4050, "Projects scroll did not finish"
        results = [startup, size, scroll, slow, script_ms(cdp) - before]
    else:
        results = [hero, resources, scroll, slow, shift]
    page.close()
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url", nargs="?", default="http://localhost:3000/")
    parser.add_argument("--projects", action="store_true")
    args = parser.parse_args()
    labels = (["Startup script (ms)", "JS bytes", "90 frames (ms)", "Intervals >32ms",
               "Scroll script (ms)"] if args.projects else
              ["Uncovered heading (ms)", "Resource bytes", "60 frames (ms)", "Intervals >32ms"])
    with sync_playwright() as driver:
        chrome = driver.chromium.launch(executable_path=which("chromium"))
        results = [sample(chrome, args.url, args.projects) for _ in range(3)]
        print("Median of 3 cold loads")
        for label, values in zip(labels, zip(*results)):
            print(label, round(median(values)))
        if not args.projects:
            # A median can mask late hero insertion on a single cold load.
            print("Worst startup layout shift", round(max(run[-1] for run in results), 4))
        chrome.close()
