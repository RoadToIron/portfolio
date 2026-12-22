#!/usr/bin/env node
/**
 * Regenerates public/resume.pdf from the live /resume route.
 *
 * Usage:
 *   1. Start the site:   npm run dev -- -p 3100     (or: npm run build && npm run start -- -p 3100)
 *   2. Run:              npm run resume:pdf
 *
 * Env:
 *   BASE_URL     Site origin (default http://localhost:3100)
 *   CHROME_PATH  Optional explicit Chrome/Chromium executable. Without it the
 *                script tries installed Google Chrome, then Playwright's Chromium.
 *
 * The script prints the resume to A4 with print media, checks that the sheet
 * still fits on one page, and fails if the PDF has more than one page.
 */
import { chromium } from "playwright";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE_URL = (process.env.BASE_URL || "http://localhost:3100").replace(/\/$/, "");
const OUT = path.join(root, "public", "resume.pdf");

// A4 with the @page margins in app/globals.css (12mm top/bottom, 13mm sides):
// content box = 184mm x 273mm = 695.4px x 1031.8px at 96dpi.
const PAGE_CONTENT_WIDTH = 695;
const PAGE_CONTENT_HEIGHT = 1032;

async function launch() {
  if (process.env.CHROME_PATH) {
    return chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
  }
  try {
    return await chromium.launch({ channel: "chrome", headless: true });
  } catch {
    return chromium.launch({ headless: true });
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const browser = await launch();
try {
  const context = await browser.newContext({
    viewport: { width: PAGE_CONTENT_WIDTH, height: PAGE_CONTENT_HEIGHT },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const response = await page.goto(`${BASE_URL}/resume`, { waitUntil: "networkidle" });
  if (!response || !response.ok()) {
    throw new Error(`Could not load ${BASE_URL}/resume (status ${response ? response.status() : "none"}). Is the site running?`);
  }
  await sleep(800);

  await page.emulateMedia({ media: "print" });
  await sleep(400);

  const metrics = await page.evaluate(() => {
    const sheet = document.querySelector(".resume-sheet");
    if (!sheet) return null;
    const rect = sheet.getBoundingClientRect();
    return {
      height: Math.round(rect.height),
      width: Math.round(rect.width),
      noPrintVisible: Array.from(document.querySelectorAll(".no-print")).some(
        (el) => getComputedStyle(el).display !== "none"
      ),
    };
  });
  if (!metrics) throw new Error(".resume-sheet was not found on /resume");
  console.log(`resume sheet: ${metrics.width}px x ${metrics.height}px (page box ${PAGE_CONTENT_WIDTH}px x ${PAGE_CONTENT_HEIGHT}px)`);
  if (metrics.noPrintVisible) throw new Error(".no-print elements are still visible in print media");
  if (metrics.height > PAGE_CONTENT_HEIGHT) {
    throw new Error(`Resume sheet is ${metrics.height - PAGE_CONTENT_HEIGHT}px taller than one A4 page. Trim content before exporting.`);
  }

  mkdirSync(path.dirname(OUT), { recursive: true });
  await page.pdf({
    path: OUT,
    format: "A4",
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: false,
  });

  const pdf = readFileSync(OUT);
  const pages = (pdf.toString("latin1").match(/\/Count\s+(\d+)/) || [])[1] || "unknown";
  console.log(`wrote ${path.relative(root, OUT)} (${pdf.length} bytes, pages: ${pages})`);
  if (pages !== "1") throw new Error(`Expected a one-page PDF, got ${pages} pages`);
} finally {
  await browser.close();
}
