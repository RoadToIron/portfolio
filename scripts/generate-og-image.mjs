#!/usr/bin/env node
/**
 * Renders public/og.png (1200x630), the social card used for og:image and
 * twitter:image on every page.
 *
 * Rendered in Chromium instead of next/og because Satori does not shape
 * Arabic, and the Arabic name is the main graphic on the card.
 *
 * Usage: npm run og:image
 */
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const font = (file) => readFileSync(path.join(root, "assets", "fonts", file)).toString("base64");
const screenshot = readFileSync(path.join(root, "public", "screenshots", "locate-product.webp")).toString("base64");

const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
@font-face { font-family: Alexandria; font-weight: 800; src: url(data:font/ttf;base64,${font("Alexandria-800.ttf")}); }
@font-face { font-family: Alexandria; font-weight: 700; src: url(data:font/ttf;base64,${font("Alexandria-700.ttf")}); }
@font-face { font-family: Geist; font-weight: 500; src: url(data:font/ttf;base64,${font("Geist-500.ttf")}); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #0f172a; color: #e2e8f0; font-family: Geist; display: flex; overflow: hidden; }
.left { flex: 1; padding: 56px 56px 52px 64px; display: flex; flex-direction: column; }
.ar { font-family: Alexandria; font-weight: 800; color: #64ffda; font-size: 104px; line-height: 1.3; direction: rtl; text-align: right; white-space: nowrap; }
.en { font-family: Alexandria; font-weight: 800; font-size: 78px; letter-spacing: -2.4px; line-height: 1; margin-top: 48px; }
.role { font-size: 30px; margin-top: 22px; line-height: 1.3; color: #cbd5e1; }
.foot { margin-top: auto; display: flex; align-items: center; gap: 16px; font-size: 24px; color: #94a3b8; }
.bar { width: 56px; height: 4px; background: #64ffda; }
.right { width: 470px; flex: none; background: #112240; border-left: 1px solid #1e293b; padding: 56px 40px; display: flex; flex-direction: column; justify-content: center; }
.right img { width: 100%; border: 1px solid #334155; border-radius: 6px; display: block; }
.label { font-family: Alexandria; font-weight: 800; color: #e2e8f0; font-size: 44px; letter-spacing: -1px; margin-top: 22px; }
.sub { color: #94a3b8; font-size: 22px; margin-top: 6px; }
</style></head><body>
<div class="left">
  <div class="ar" lang="ar">مهند الالفي</div>
  <div class="en">Mohanad Alfy</div>
  <div class="role">Full-stack engineer focused on frontend.<br>Cairo, Egypt.</div>
  <div class="foot"><span class="bar"></span>LOCATE, Motion Lab, resume</div>
</div>
<div class="right">
  <img src="data:image/webp;base64,${screenshot}" alt="">
  <div class="label">LOCATE</div>
  <div class="sub">Multi-brand marketplace, English and Arabic</div>
</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(root, "public", "og.png"), type: "png" });
await browser.close();
console.log("Wrote public/og.png");
