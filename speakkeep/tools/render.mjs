import { spawn } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const chromePath = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const args = process.argv.slice(2);
const pages = args.filter((arg) => arg.endsWith(".html"));
const outputIndex = args.indexOf("--output");
const outputDir = resolve(outputIndex >= 0 ? args[outputIndex + 1] : "screenshots");
const profileDir = join(tmpdir(), `speakkeep-chrome-${process.pid}`);
const port = 9300 + Math.floor(Math.random() * 400);

await mkdir(outputDir, { recursive: true });
await mkdir(profileDir, { recursive: true });

const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profileDir}`,
    "about:blank",
  ],
  { stdio: "ignore" },
);

const sleep = (ms) => new Promise((resolveSleep) => setTimeout(resolveSleep, ms));

async function waitForJson(path, attempts = 80) {
  for (let i = 0; i < attempts; i += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}${path}`);
      if (response.ok) return response.json();
    } catch {}
    await sleep(100);
  }
  throw new Error(`Chrome endpoint unavailable: ${path}`);
}

class Cdp {
  constructor(wsUrl) {
    this.nextId = 1;
    this.pending = new Map();
    this.events = new Map();
    this.socket = new WebSocket(wsUrl);
    this.ready = new Promise((resolveReady, rejectReady) => {
      this.socket.addEventListener("open", resolveReady, { once: true });
      this.socket.addEventListener("error", rejectReady, { once: true });
    });
    this.socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(message.error.message));
        else pending.resolve(message.result);
        return;
      }
      const listeners = this.events.get(message.method) || [];
      for (const listener of listeners) listener(message.params);
    });
  }

  async send(method, params = {}) {
    await this.ready;
    const id = this.nextId++;
    const response = new Promise((resolveResponse, rejectResponse) => {
      this.pending.set(id, { resolve: resolveResponse, reject: rejectResponse });
    });
    this.socket.send(JSON.stringify({ id, method, params }));
    return response;
  }

  once(method) {
    return new Promise((resolveEvent) => {
      const listener = (params) => {
        const listeners = this.events.get(method) || [];
        this.events.set(method, listeners.filter((item) => item !== listener));
        resolveEvent(params);
      };
      this.events.set(method, [...(this.events.get(method) || []), listener]);
    });
  }

  on(method, listener) {
    this.events.set(method, [...(this.events.get(method) || []), listener]);
  }

  close() {
    this.socket.close();
  }
}

async function capture(pagePath, width, height, label) {
  const target = await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent("about:blank")}`, {
    method: "PUT",
  }).then((response) => response.json());
  const cdp = new Cdp(target.webSocketDebuggerUrl);
  await cdp.ready;
  const consoleErrors = [];
  cdp.on("Runtime.consoleAPICalled", (event) => {
    if (event.type === "error") {
      consoleErrors.push(event.args.map((item) => item.value || item.description || item.type).join(" "));
    }
  });
  cdp.on("Runtime.exceptionThrown", (event) => {
    consoleErrors.push(event.exceptionDetails?.text || "Uncaught exception");
  });
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Log.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 700,
  });
  const loaded = cdp.once("Page.loadEventFired");
  const pageUrl = `${pathToFileURL(resolve(pagePath)).href}?lang=zh`;
  await cdp.send("Page.navigate", { url: pageUrl });
  await loaded;
  await sleep(700);

  await cdp.send("Runtime.evaluate", {
    awaitPromise: true,
    expression: `(async () => {
      const step = Math.max(300, innerHeight * 0.7);
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        scrollTo(0, y);
        await new Promise(resolve => setTimeout(resolve, 25));
      }
      document.querySelectorAll("img[loading='lazy']").forEach(img => { img.loading = "eager"; });
      await Promise.all([...document.images].map(img => img.decode().catch(() => null)));
      scrollTo(0, 0);
      await new Promise(resolve => setTimeout(resolve, 250));
    })()`,
  });

  const facts = await cdp.send("Runtime.evaluate", {
    returnByValue: true,
    expression: `(() => ({
      title: document.title,
      lang: document.documentElement.lang,
      h1: [...document.querySelectorAll("h1")].map(el => el.textContent.trim()),
      headings: [...document.querySelectorAll("h1,h2,h3")].map(el => ({
        level: Number(el.tagName.slice(1)),
        text: el.textContent.trim()
      })),
      images: [...document.images].map(img => ({
        src: img.getAttribute("src"),
        complete: img.complete,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        renderedWidth: Math.round(img.getBoundingClientRect().width),
        renderedHeight: Math.round(img.getBoundingClientRect().height),
        aspectDelta: img.naturalWidth && img.naturalHeight
          && img.getBoundingClientRect().width > 0
          && img.getBoundingClientRect().height > 0
          ? Math.abs(
              img.naturalWidth / img.naturalHeight -
              (img.getBoundingClientRect().width || 1) / (img.getBoundingClientRect().height || 1)
            )
          : null
      })),
      width: document.documentElement.scrollWidth,
      contentHeight: Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight
      ),
      hasHorizontalOverflow:
        document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      canonical: document.querySelector('link[rel="canonical"]')?.href || null,
      description: document.querySelector('meta[name="description"]')?.content || null,
      jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].length
    }))()`,
  });
  const report = facts.result.value;
  const metrics = await cdp.send("Page.getLayoutMetrics");
  const content = metrics.cssContentSize;
  const viewportShot = await cdp.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: false,
  });
  await writeFile(join(outputDir, `${label}-viewport.png`), Buffer.from(viewportShot.data, "base64"));
  const fullShot = await cdp.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: true,
    clip: {
      x: 0,
      y: 0,
      width: content.width,
      height: content.height,
      scale: 1,
    },
  });
  await writeFile(join(outputDir, `${label}-full.png`), Buffer.from(fullShot.data, "base64"));
  const toggle = await cdp.send("Runtime.evaluate", {
    returnByValue: true,
    expression: `(() => {
      const button = document.querySelector('[data-lang-toggle]');
      if (!button) return { supported: false };
      button.click();
      return {
        supported: true,
        lang: document.documentElement.lang,
        title: document.title,
        h1: document.querySelector("h1")?.textContent.trim() || "",
        description: document.querySelector('meta[name="description"]')?.content || ""
      };
    })()`,
  });
  await sleep(250);
  report.toggle = toggle.result.value;
  report.consoleErrors = consoleErrors;
  report.viewport = { width, height };
  report.fullHeight = content.height;
  report.file = resolve(pagePath);
  console.log(JSON.stringify(report, null, 2));
  cdp.close();
}

try {
  await waitForJson("/json/version");
  for (const page of pages) {
    const base = page.split("/").pop().replace(/\.html$/i, "");
    await capture(page, 1440, 900, `${base}-desktop`);
    await capture(page, 390, 844, `${base}-mobile`);
  }
} finally {
  chrome.kill("SIGTERM");
  await sleep(200);
  await rm(profileDir, { recursive: true, force: true });
}
