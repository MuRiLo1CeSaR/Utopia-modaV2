import http from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { chromium } from 'playwright';

const HOST = '127.0.0.1';
const PORT = 4173;
const ROOT = resolve('reference/v0');
const OUT = resolve('reference/baseline');

// Os prints full-page são referência visual, não baseline de teste, e o fio em JS
// do v0 não é determinístico entre execuções. Só são regravados com --full.
const WITH_FULL = process.argv.includes('--full');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

const SCREENS = [
  { name: '1440', width: 1440, height: 900 },
  { name: '1024', width: 1024, height: 768 },
  { name: '768', width: 768, height: 1024 },
  { name: '390', width: 390, height: 844 },
];

function createServer() {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', `http://${HOST}:${PORT}`);
      let pathname = decodeURIComponent(url.pathname);
      if (pathname === '/') pathname = '/index.html';

      const file = resolve(join(ROOT, normalize(pathname)));
      if (file !== ROOT && !file.startsWith(ROOT + sep)) {
        res.writeHead(403);
        res.end('forbidden');
        return;
      }

      const info = await stat(file);
      if (!info.isFile()) {
        res.writeHead(404);
        res.end('not found');
        return;
      }

      res.writeHead(200, {
        'content-type': MIME[extname(file).toLowerCase()] ?? 'application/octet-stream',
        'cache-control': 'no-store',
      });
      createReadStream(file).pipe(res);
    } catch {
      res.writeHead(404);
      res.end('not found');
    }
  });
}

async function waitForV0(page) {
  await page.waitForFunction(
    () => document.querySelectorAll('#rows .row').length === 5,
    null,
    { timeout: 30_000 },
  );
  await page.waitForFunction(
    () => document.querySelectorAll('#pecas input').length === 5,
    null,
    { timeout: 30_000 },
  );
  await page.waitForFunction(
    () => {
      const img = document.querySelector('.hero-a .photo img');
      return Boolean(img && img.complete && img.naturalWidth > 0);
    },
    null,
    { timeout: 30_000 },
  );
  await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load('800 100px "Archivo"'),
      document.fonts.load('400 16px "Open Sans"'),
      document.fonts.load('600 16px "Open Sans"'),
      document.fonts.load('700 16px "Open Sans"'),
    ]);
    await document.fonts.ready;
  });
}

await mkdir(OUT, { recursive: true });

const server = createServer();
await new Promise((resolveListen, rejectListen) => {
  server.once('error', rejectListen);
  server.listen(PORT, HOST, resolveListen);
});

const browser = await chromium.launch();

try {
  for (const screen of SCREENS) {
    const context = await browser.newContext({
      viewport: { width: screen.width, height: screen.height },
      deviceScaleFactor: 1,
      locale: 'pt-BR',
      reducedMotion: 'no-preference',
    });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(String(err)));

    await page.goto(`http://${HOST}:${PORT}/`, {
      waitUntil: 'networkidle',
      timeout: 60_000,
    });
    await waitForV0(page);

    const fonts = await page.evaluate(() => {
      const h1 = document.querySelector('.hero-a h1');
      return {
        archivo: document.fonts.check('800 100px "Archivo"'),
        openSans: document.fonts.check('400 16px "Open Sans"'),
        h1Family: h1 ? getComputedStyle(h1).fontFamily : '',
        bodyFamily: getComputedStyle(document.body).fontFamily,
      };
    });

    if (!fonts.archivo || !fonts.openSans || !/archivo/i.test(fonts.h1Family)) {
      throw new Error(`Fonte não carregou em ${screen.name}px: ${JSON.stringify(fonts)}`);
    }

    const state = await page.evaluate(() => {
      const heroA = document.querySelector('.hero-a');
      const heroB = document.querySelector('.hero-b');
      return {
        heroAVisible: Boolean(heroA && getComputedStyle(heroA).display !== 'none'),
        heroBVisible: Boolean(heroB && getComputedStyle(heroB).display !== 'none'),
        rows: document.querySelectorAll('#rows .row').length,
        pecas: document.querySelectorAll('#pecas input').length,
      };
    });

    if (!state.heroAVisible || state.heroBVisible || state.rows !== 5 || state.pecas !== 5) {
      throw new Error(`Estado inesperado do v0 em ${screen.name}px: ${JSON.stringify(state)}`);
    }

    await page.waitForTimeout(400);

    // Full-page cru, antes de esconder qualquer coisa: o print do hero altera a
    // altura do documento e o fio do v0 redesenha depois, sujando o full-page.
    if (WITH_FULL && (screen.name === '1440' || screen.name === '390')) {
      await page.screenshot({
        path: join(OUT, `full-${screen.name}.png`),
        fullPage: true,
        animations: 'disabled',
      });
    }

    // A borda serrilhada da seção seguinte invade os últimos 11 px do hero.
    // A barra "Estudo de home" é andaime de estudo e não faz parte do produto (T03);
    // a 390 ela quebra em duas linhas e coloca o hero em y fracionário (160,14),
    // mudando o anti-aliasing do texto de todo o hero. O print deve medir o hero,
    // não o andaime.
    const hideNextEdge = await page.addStyleTag({
      content: '.zz::before{display:none !important}.switch{display:none !important}',
    });
    await page.waitForTimeout(50);

    const hero = page.locator('.hero-a');
    const box = await hero.boundingBox();
    if (!box) throw new Error(`Hero sem bounding box em ${screen.name}px`);
    if (box.width < screen.width - 20) {
      throw new Error(
        `Largura inesperada do hero em ${screen.name}px: ${box.width} (viewport ${screen.width})`,
      );
    }

    await hero.screenshot({
      path: join(OUT, `hero-${screen.name}.png`),
      animations: 'disabled',
    });

    await hideNextEdge.evaluate((el) => el.remove());

    console.log(
      `ok ${screen.name}px — hero ${Math.round(box.width)}x${Math.round(box.height)}` +
        ` — Archivo=${fonts.archivo} OpenSans=${fonts.openSans}`,
    );
    if (consoleErrors.length > 0) {
      console.warn(`  console errors em ${screen.name}px:`, consoleErrors);
    }

    await context.close();
  }
} finally {
  await browser.close();
  await new Promise((resolveClose) => server.close(resolveClose));
}
