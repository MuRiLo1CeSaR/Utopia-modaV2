import { expect, test, type Page } from '@playwright/test';

const edged = ['#solucoes', '#monte', '#processo', '.cta', '#contato'] as const;

async function loadEdges(page: Page) {
  await page.goto('/');
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

test.describe('serrilhado das seções', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

  test('marca as cinco seções e os dentes herdam o fundo', async ({ page }) => {
    await loadEdges(page);

    for (const selector of edged) {
      const section = page.locator(selector);
      await expect(section).toHaveClass(/(^|\s)zz(\s|$)/);

      const edge = await section.evaluate((element) => {
        const style = getComputedStyle(element, '::before');
        return {
          height: style.height,
          top: style.top,
          mask: style.maskImage,
          background: style.backgroundColor,
        };
      });

      expect(edge.height, selector).toBe('12px');
      expect(edge.top, selector).toBe('-11px');
      expect(edge.mask, selector).not.toBe('none');
      expect(edge.background, selector).not.toBe('rgba(0, 0, 0, 0)');
    }
  });

  test('o CTA não corta a própria serrilha', async ({ page }) => {
    await loadEdges(page);
    await expect(page.locator('.cta')).toHaveCSS('overflow', 'visible');
  });

  test('as réguas aparecem no desktop e somem no mobile', async ({ page }) => {
    await loadEdges(page);

    await expect(page.locator('#processo .ruler')).toBeVisible();
    await expect(page.locator('.hero-a .ruler-v')).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });

    await expect(page.locator('#processo .ruler')).toBeHidden();
    await expect(page.locator('.hero-a .ruler-v')).toBeHidden();
  });

  test('a serrilha não cria rolagem horizontal de 320 a 1920', async ({ page }) => {
    await loadEdges(page);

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
  });
});

test.describe('serrilha sem JavaScript', () => {
  test.use({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });

  test('continua desenhada em CSS puro', async ({ page }) => {
    await page.goto('/');

    const edge = await page.locator('#solucoes').evaluate((element) => {
      const style = getComputedStyle(element, '::before');
      return { height: style.height, mask: style.maskImage };
    });

    expect(edge.height).toBe('12px');
    expect(edge.mask).not.toBe('none');
  });
});
