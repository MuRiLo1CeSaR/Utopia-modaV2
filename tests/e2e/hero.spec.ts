import { expect, test, type Page } from '@playwright/test';

const viewports = [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
];

async function loadHero(page: Page) {
  await page.goto('/');

  await page.waitForFunction(() => {
    const img = document.querySelector('.hero-a .photo img');
    return Boolean(img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0);
  });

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

for (const viewport of viewports) {
  test.describe(`hero em ${viewport.width}px`, () => {
    test.use({ viewport, deviceScaleFactor: 1, reducedMotion: 'no-preference' });

    test('bate o baseline com no máximo 0,5% de diferença', async ({ page }) => {
      const consoleErrors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') consoleErrors.push(message.text());
      });
      page.on('pageerror', (error) => consoleErrors.push(String(error)));

      await loadHero(page);

      const fonts = await page.evaluate(() => {
        const h1 = document.querySelector('.hero-a h1');
        return {
          archivo: document.fonts.check('800 100px "Archivo"'),
          openSans: document.fonts.check('400 16px "Open Sans"'),
          h1Family: h1 ? getComputedStyle(h1).fontFamily : '',
        };
      });

      expect(fonts.archivo).toBe(true);
      expect(fonts.openSans).toBe(true);
      expect(fonts.h1Family).toMatch(/archivo/i);

      // O T00 gerou o baseline com a borda serrilhada da seção seguinte escondida;
      // ela pertence à próxima seção, não ao hero.
      await page.addStyleTag({ content: '.zz::before{display:none}' });
      await page.evaluate(() => window.scrollTo(0, 0));

      await expect(page.locator('.hero-a')).toHaveScreenshot(`hero-${viewport.width}.png`, {
        maxDiffPixelRatio: 0.005,
        animations: 'disabled',
        caret: 'hide',
      });

      expect(consoleErrors).toEqual([]);
    });
  });
}

test.describe('estrutura e acessibilidade do hero', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('um único h1 com o texto do catálogo', async ({ page }) => {
    await loadHero(page);

    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(
      'Uniformes que carregam a identidade da sua empresa.',
    );
    await expect(page.getByRole('link', { name: 'Pular para o conteúdo' })).toHaveAttribute(
      'href',
      '#topo',
    );
    await expect(page.locator('main#topo')).toBeVisible();
  });

  test('não rola na horizontal de 320 a 1920', async ({ page }) => {
    await loadHero(page);

    for (const width of [320, 360, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const size = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(size.scroll, `largura ${width}`).toBeLessThanOrEqual(size.client);
    }
  });
});

test.describe('menu mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('abre, fecha no Esc e ao clicar num link', async ({ page }) => {
    await page.goto('/');

    const toggle = page.getByRole('button', { name: 'Menu' });
    const list = page.locator('#nav-list');

    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(list).toBeHidden();

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(list).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(list).toBeHidden();

    await toggle.click();
    await page.getByRole('link', { name: 'Soluções', exact: true }).click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(list).toBeHidden();
  });
});

test('não tem layout shift acumulado no carregamento', async ({ page }) => {
  await page.addInitScript(() => {
    const state = window as unknown as { __cls: number };
    state.__cls = 0;

    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { value: number; hadRecentInput: boolean };
        if (!shift.hadRecentInput) state.__cls += shift.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });

  await loadHero(page);
  await page.waitForTimeout(600);

  const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
  console.log(`CLS acumulado: ${cls}`);
  expect(cls).toBeLessThan(0.05);
});
