import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright-core';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'docs', 'screenshots');
const port = Number(process.env.SCREENSHOT_PORT ?? 4317);
const baseUrl = `http://localhost:${port}`;

const sections = [
  { key: 'profile', ready: '个人资料' },
  { key: 'preferences', ready: '偏好' },
  { key: 'notifications', ready: '通知偏好' },
  { key: 'shortcuts', ready: '快捷键' },
  { key: 'security', ready: '安全' },
];

function findBrowser() {
  const candidates = [
    process.env.SCREENSHOT_BROWSER,
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ].filter(Boolean);
  const found = candidates.find((candidate) => existsSync(candidate));
  if (!found) throw new Error('No Chromium-based browser found; set SCREENSHOT_BROWSER to an executable path.');
  return found;
}

async function waitForServer(child) {
  let buffer = '';
  return new Promise((resolvePromise, rejectPromise) => {
    const timer = setTimeout(() => rejectPromise(new Error(`preview server did not start: ${buffer}`)), 30000);
    child.stdout.on('data', (chunk) => {
      buffer += chunk.toString();
      if (buffer.includes('Local:') || buffer.includes(baseUrl)) {
        clearTimeout(timer);
        resolvePromise();
      }
    });
    child.stderr.on('data', (chunk) => {
      buffer += chunk.toString();
    });
    child.on('exit', (code) => {
      clearTimeout(timer);
      rejectPromise(new Error(`preview server exited with ${code}: ${buffer}`));
    });
  });
}

async function main() {
  mkdirSync(outDir, { recursive: true });
  const server = spawn(process.execPath, [join(root, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--port', String(port), '--strictPort'], {
    cwd: root,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  try {
    await waitForServer(server);
    const browser = await chromium.launch({ executablePath: findBrowser(), args: ['--no-sandbox'] });
    const context = await browser.newContext({ viewport: { width: 1360, height: 940 }, deviceScaleFactor: 1, locale: 'zh-CN' });
    const page = await context.newPage();
    for (const section of sections) {
      await page.goto(`${baseUrl}/settings/${section.key}`, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: section.ready, exact: true }).waitFor();
      await page.waitForFunction(() => Boolean(navigator.serviceWorker?.controller) || performance.now() > 800);
      await delay(700);
      const file = join(outDir, `${section.key}.png`);
      await page.screenshot({ path: file, fullPage: true });
      console.log(`saved ${file}`);
    }
    await browser.close();
  } finally {
    server.kill();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
