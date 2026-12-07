// Loads the built game (dist/) in headless Chrome and fails when its Core Web Vitals leave Google's "good" range: LCP over 2.5 s or CLS over
// 0.1. Run `pnpm build` first (`pnpm test:vitals` does). Needs Chrome: set CHROME_BIN, or it looks in the usual places. Without one it is
// skipped on a dev machine and fails in CI.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";

const LIMITS = { lcp: 2500, cls: 0.1 };
const DIST = new URL("../dist/", import.meta.url).pathname;
const TYPES = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".css": "text/css",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".png": "image/png",
    ".svg": "image/svg+xml"
};

const chromePath = [
    process.env.CHROME_BIN,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser"
].find((p) => p && existsSync(p));
if (!chromePath) {
    if (process.env.CI) throw new Error("no Chrome found: set CHROME_BIN");
    console.log("vitals: no Chrome found, skipped (set CHROME_BIN to run it)");
    process.exit(0);
}
if (!existsSync(join(DIST, "index.html"))) throw new Error("no dist/: run `pnpm build` first");

const server = createServer((req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
    let file = join(DIST, path);
    if (!file.startsWith(DIST) || !existsSync(file) || statSync(file).isDirectory()) file = join(DIST, "index.html");
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    res.end(readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = `http://127.0.0.1:${server.address().port}/`;

// Chrome is slow to start on a busy CI runner, and sometimes dies at once, so each try waits up to 30 s, a try that exits early is cut short,
// and up to three tries are made. What Chrome printed is kept, so a failure says why.
const launch = async () => {
    const port = 9200 + Math.floor(Math.random() * 500);
    let exited = false;
    let said = "";
    const chrome = spawn(
        chromePath,
        [
            "--headless=new",
            "--no-sandbox",
            "--disable-gpu",
            "--disable-dev-shm-usage",
            "--no-first-run",
            "--disable-extensions",
            "--disable-background-networking",
            `--remote-debugging-port=${port}`,
            "--window-size=1280,800",
            `--user-data-dir=${mkdtempSync(join(tmpdir(), "vitals-"))}`,
            "about:blank"
        ],
        { stdio: ["ignore", "ignore", "pipe"] }
    );
    chrome.stderr.on("data", (d) => void (said = (said + d).slice(-1500)));
    chrome.on("exit", () => void (exited = true));
    for (let i = 0; i < 150 && !exited; i += 1) {
        const targets = await fetch(`http://127.0.0.1:${port}/json`).then(
            (r) => r.json(),
            () => undefined
        );
        if (targets) return { chrome, targets };
        await new Promise((r) => setTimeout(r, 200));
    }
    chrome.kill();
    return { chrome, said: said.trim() || "(it printed nothing)", exited };
};
let chrome = { kill() {} };
const stop = () => {
    chrome.kill();
    server.close();
};
try {
    let targets;
    const failures = [];
    for (let attempt = 1; attempt <= 3 && !targets; attempt += 1) {
        const tried = await launch();
        chrome = tried.chrome;
        targets = tried.targets;
        if (!targets) failures.push(`try ${attempt}: ${tried.exited ? "Chrome exited" : "no answer in 30 s"}: ${tried.said}`);
    }
    if (!targets) throw new Error(`Chrome did not start\n${failures.join("\n")}`);
    const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
    await new Promise((r) => (ws.onopen = r));
    let id = 0;
    const waiting = new Map();
    ws.onmessage = (m) => {
        const d = JSON.parse(m.data);
        waiting.get(d.id)?.(d);
    };
    const send = (method, params = {}) =>
        new Promise((r) => {
            waiting.set(++id, r);
            ws.send(JSON.stringify({ id, method, params }));
        });
    await send("Page.enable");
    await send("Page.addScriptToEvaluateOnNewDocument", {
        source: `window.__vitals = { lcp: 0, cls: 0 };
            new PerformanceObserver((l) => { for (const e of l.getEntries()) __vitals.lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
            new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) __vitals.cls += e.value; }).observe({ type: "layout-shift", buffered: true });`
    });
    await send("Page.navigate", { url });
    await new Promise((r) => setTimeout(r, 8000)); // the opening plays meanwhile: shifts and paints after the load count too
    const { result } = await send("Runtime.evaluate", { expression: "JSON.stringify(__vitals)", returnByValue: true });
    const { lcp, cls } = JSON.parse(result.result.value);
    console.log(`vitals: LCP ${Math.round(lcp)} ms (limit ${LIMITS.lcp}), CLS ${cls.toFixed(3)} (limit ${LIMITS.cls})`);
    const bad = [];
    if (!(lcp > 0)) bad.push("no LCP was recorded: the page painted nothing");
    if (lcp > LIMITS.lcp) bad.push(`LCP ${Math.round(lcp)} ms is over ${LIMITS.lcp} ms`);
    if (cls > LIMITS.cls) bad.push(`CLS ${cls.toFixed(3)} is over ${LIMITS.cls}`);
    stop();
    if (bad.length) {
        console.error(bad.join("\n"));
        process.exit(1);
    }
} catch (error) {
    stop();
    throw error;
}
