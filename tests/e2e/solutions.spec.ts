import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const pieceIds = ['camisetas', 'polos', 'promocionais', 'sociais', 'operacionais'] as const;

async function loadSolutions(page: Page) {
  await page.goto('/');
  await page.locator('#solucoes .row').first().scrollIntoViewIfNeeded();
  await page.waitForFunction(() => {
    const img = document.querySelector('#solucoes .row img');
    return img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0;
  });
}

test.describe('lista de soluções', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

  test('lista as cinco peças na ordem do catálogo', async ({ page }) => {
    await loadSolutions(page);

    const rows = page.locator('#solucoes .row');
    await expect(rows).toHaveCount(5);
    await expect(rows.locator('h3')).toHaveText([
      'Camisetas',
      'Polos',
      'Camisas promocionais',
      'Camisas sociais',
      'Uniformes operacionais',
    ]);
    await expect(rows.locator('.num')).toHaveText(['01', '02', '03', '04', '05']);

    for (const [index, id] of pieceIds.entries()) {
      const link = rows.nth(index).locator('a');
      await expect(link).toHaveAttribute('href', '#monte');
      await expect(link).toHaveAttribute('data-piece', id);
    }
  });

  test('as imagens têm AVIF, WebP, srcset e dimensões', async ({ page }) => {
    await loadSolutions(page);

    const pictures = await page.evaluate(() => {
      return [...document.querySelectorAll('#solucoes picture')].map((picture) => {
        const avif = picture.querySelector('source[type="image/avif"]');
        const webp = picture.querySelector('source[type="image/webp"]');
        const img = picture.querySelector('img');
        return {
          avif: avif?.getAttribute('srcset') ?? '',
          webp: webp?.getAttribute('srcset') ?? '',
          width: img?.getAttribute('width') ?? '',
          height: img?.getAttribute('height') ?? '',
          alt: img?.getAttribute('alt') ?? '',
        };
      });
    });

    expect(pictures).toHaveLength(5);

    for (const picture of pictures) {
      expect(picture.avif).toContain('200w');
      expect(picture.webp).toContain('200w');
      expect(picture.avif).toMatch(/\d{3,}w/);
      expect(picture.width).toMatch(/^\d+$/);
      expect(picture.height).toMatch(/^\d+$/);
      expect(picture.alt.length).toBeGreaterThan(0);
    }
  });

  test('teclado revela a foto de cada linha', async ({ page }) => {
    await loadSolutions(page);

    // Tab a partir do topo até entrar na lista (skip link, logo, nav e CTA vêm antes).
    for (let step = 0; step < 40; step++) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(
        () => document.activeElement?.closest('#solucoes') !== null,
      );
      if (inside) break;
    }

    const links = page.locator('#solucoes .row a');
    for (let index = 0; index < pieceIds.length; index++) {
      const link = links.nth(index);
      await expect(link).toBeFocused();

      const figure = link.locator('figure');
      await expect(figure).toHaveCSS('position', 'absolute');
      await expect(figure).toHaveCSS('clip-path', 'inset(0px)');

      await expect(link.locator('.arrow')).toHaveCSS('opacity', '0');

      if (index < pieceIds.length - 1) await page.keyboard.press('Tab');
    }
  });

  test('axe sem violações na seção', async ({ page }) => {
    await loadSolutions(page);

    const results = await new AxeBuilder({ page }).include('#solucoes').analyze();
    expect(results.violations).toEqual([]);
  });

  test('sem erro de console e sem rolagem horizontal', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(String(error)));

    await loadSolutions(page);

    for (const width of [320, 360, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(
        () =>
          new Promise<void>((resolve) => {
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
          }),
      );
      const size = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(size.scroll, `largura ${width}`).toBeLessThanOrEqual(size.client);
    }

    expect(errors).toEqual([]);
  });
});

test.describe('tela de toque, sem hover', () => {
  test.use({
    viewport: { width: 1024, height: 768 },
    hasTouch: true,
    isMobile: true,
  });

  test('mostra a foto sem precisar de hover', async ({ page }) => {
    await loadSolutions(page);

    const hover = await page.evaluate(() => matchMedia('(hover: hover)').matches);
    expect(hover).toBe(false);

    const figure = page.locator('#solucoes .row figure').first();
    await expect(figure).toHaveCSS('position', 'static');
    await expect(figure).toHaveCSS('clip-path', 'none');
    await expect(figure.locator('img')).toBeVisible();
    await expect(figure.locator('img')).toHaveAttribute('loading', 'lazy');
    await expect(page.locator('#solucoes .row .arrow').first()).toBeHidden();
  });
});

test.describe('sem JavaScript', () => {
  test.use({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });

  test('as fotos aparecem estáticas, sem depender da revelação', async ({ page }) => {
    await loadSolutions(page);

    const figure = page.locator('#solucoes .row figure').first();
    await expect(figure).toHaveCSS('position', 'static');
    await expect(figure).toHaveCSS('clip-path', 'none');
    await expect(figure.locator('img')).toBeVisible();
    await expect(page.locator('#solucoes .row .arrow').first()).toBeHidden();
  });
});
