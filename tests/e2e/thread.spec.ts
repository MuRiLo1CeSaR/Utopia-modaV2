import { expect, test, type Page } from '@playwright/test';

async function loadPage(page: Page) {
  await page.goto('/');
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await page.waitForFunction(() => {
    const fio = document.getElementById('fio');
    return fio && fio.getAttribute('d') && fio.getAttribute('d')!.length > 10;
  });
}

test.describe('fio de costura', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });

  test('SVG existe, tem aria-hidden e pointer-events:none', async ({ page }) => {
    await loadPage(page);

    const svg = page.locator('#thread');
    await expect(svg).toBeVisible();
    await expect(svg).toHaveAttribute('aria-hidden', 'true');
    await expect(svg).toHaveCSS('pointer-events', 'none');
    await expect(svg).toHaveCSS('position', 'absolute');
  });

  test('caminho do fio desenhado e comprimento > 0', async ({ page }) => {
    await loadPage(page);

    const fio = page.locator('#fio');
    const d = await fio.getAttribute('d');
    expect(d).toBeTruthy();
    expect(d!.length).toBeGreaterThan(10);

    const length = await page.evaluate(() => {
      const el = document.getElementById('fio') as SVGPathElement | null;
      return el ? el.getTotalLength() : 0;
    });
    expect(length).toBeGreaterThan(0);
  });

  test('o fio passa pelos dois lados da página (alterna)', async ({ page }) => {
    await loadPage(page);

    const points = await page.evaluate(() => {
      const fio = document.getElementById('fio') as SVGPathElement | null;
      if (!fio) return [];
      const len = fio.getTotalLength();
      const samples = 100;
      return Array.from({ length: samples }, (_, i) => {
        const p = fio.getPointAtLength((i / (samples - 1)) * len);
        return { x: p.x, y: p.y };
      });
    });

    const leftSide = points.some((p) => p.x < 100);
    const rightSide = points.some((p) => p.x > 1340);
    expect(leftSide, 'tem pontos no lado esquerdo').toBe(true);
    expect(rightSide, 'tem pontos no lado direito').toBe(true);
  });

  test('o último ponto do caminho coincide com o centro do laço a 30% da altura', async ({ page }) => {
    await loadPage(page);

    const offset = await page.evaluate(() => {
      const fio = document.getElementById('fio') as SVGPathElement | null;
      const bow = document.getElementById('bow') as HTMLElement | null;
      if (!fio || !bow) return { dx: 999, dy: 999 };
      const len = fio.getTotalLength();
      const end = fio.getPointAtLength(len);
      const bowRect = bow.getBoundingClientRect();
      const targetX = bowRect.left + bowRect.width * 0.5;
      const targetY = bowRect.top + window.scrollY + bowRect.height * 0.3;
      return { dx: Math.abs(end.x - targetX), dy: Math.abs(end.y - targetY) };
    });

    expect(offset.dx, 'x coincide').toBeLessThanOrEqual(2);
    expect(offset.dy, 'y coincide').toBeLessThanOrEqual(2);
  });

  test('revela progressivamente no scroll (no-preference)', async ({ page }) => {
    await loadPage(page);

    // No topo: dashoffset > 0
    const atTop = await page.evaluate(() => {
      const sew = document.getElementById('sewPath') as SVGPathElement | null;
      return sew ? parseFloat(sew.style.strokeDashoffset || '0') : 0;
    });
    expect(atTop).toBeGreaterThan(0);

    // No fim da página: dashoffset = 0
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(200);

    const atBottom = await page.evaluate(() => {
      const sew = document.getElementById('sewPath') as SVGPathElement | null;
      return sew ? parseFloat(sew.style.strokeDashoffset || '0') : 0;
    });
    expect(atBottom).toBe(0);
  });

  test('em reduced motion o fio aparece inteiro e parado', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await loadPage(page);

    const offset = await page.evaluate(() => {
      const sew = document.getElementById('sewPath') as SVGPathElement | null;
      return sew ? parseFloat(sew.style.strokeDashoffset || '0') : 0;
    });
    expect(offset).toBe(0);
  });

  test('redimensiona e mantém o fim no laço', async ({ page }) => {
    await loadPage(page);

    await page.setViewportSize({ width: 1024, height: 900 });
    await page.waitForTimeout(150);

    const offset = await page.evaluate(() => {
      const fio = document.getElementById('fio') as SVGPathElement | null;
      const bow = document.getElementById('bow') as HTMLElement | null;
      if (!fio || !bow) return { dx: 999, dy: 999 };
      const len = fio.getTotalLength();
      const end = fio.getPointAtLength(len);
      const bowRect = bow.getBoundingClientRect();
      const targetX = bowRect.left + bowRect.width * 0.5;
      const targetY = bowRect.top + window.scrollY + bowRect.height * 0.3;
      return { dx: Math.abs(end.x - targetX), dy: Math.abs(end.y - targetY) };
    });

    expect(offset.dx).toBeLessThanOrEqual(2);
    expect(offset.dy).toBeLessThanOrEqual(2);
  });
});

test.describe('fio sem JavaScript', () => {
  test.use({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });

  test('o SVG não desenha o caminho e a serrilha continua', async ({ page }) => {
    await page.goto('/');

    const thread = await page.locator('#thread').evaluate((el) => {
      const style = getComputedStyle(el);
      return { height: style.height, d: el.getAttribute('d') };
    });

    // Sem JS o build() não roda: o path fica sem 'd' válido
    expect(thread.d).toBeFalsy();

    const edge = await page.locator('#solucoes').evaluate((el) => {
      const style = getComputedStyle(el, '::before');
      return { height: style.height, mask: style.maskImage };
    });
    expect(edge.height).toBe('12px');
    expect(edge.mask).not.toBe('none');
  });
});
