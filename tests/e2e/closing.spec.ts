import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { processSteps } from '../../src/data/catalogo';

async function openSection(page: Page, selector: string) {
  await page.goto('/');
  await page.locator(selector).scrollIntoViewIfNeeded();
}

test.describe('processo', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

  test('mostra as quatro etapas do catálogo com Medidas em destaque', async ({ page }) => {
    await openSection(page, '#processo');

    await expect(page.locator('#processo h2')).toHaveText('Como produzimos');

    const items = page.locator('#processo ol > li');
    await expect(items).toHaveCount(processSteps.length);

    for (const [index, step] of processSteps.entries()) {
      const item = items.nth(index);
      await expect(item.locator('.k')).toHaveText(step.number);
      await expect(item.locator('h3')).toHaveText(step.title);
      await expect(item.locator('p')).toHaveText(step.description);
    }

    const highlight = page.locator('#processo li.hl');
    await expect(highlight).toHaveCount(1);
    await expect(highlight.locator('h3')).toHaveText('Medidas');
    await expect(highlight).toHaveCSS('background-color', 'rgb(39, 39, 40)');

    await expect(page.locator('#processo')).not.toContainText('4 etapas');
    await expect(page.locator('#processo .ruler')).toBeVisible();
    await expect(page.locator('#processo .ruler')).toHaveAttribute('aria-hidden', 'true');
  });

  test('no mobile a régua some e a linha do tempo fica vertical', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openSection(page, '#processo');

    await expect(page.locator('#processo .ruler')).toBeHidden();

    const border = await page
      .locator('#processo ol')
      .evaluate((element) => getComputedStyle(element).borderLeftWidth);
    expect(border).toBe('2px');
  });
});

test.describe('cta final', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

  test('leva de volta ao builder e traz o laço', async ({ page }) => {
    await openSection(page, '.cta');

    await expect(page.locator('.cta h2')).toHaveText('Vamos vestir a sua equipe?');

    const link = page.locator('.cta a.btn');
    await expect(link).toHaveText('Pedir orçamento');
    await expect(link).toHaveAttribute('href', '#monte');

    await expect(page.locator('.cta #bow img')).toBeVisible();
    await expect(page.locator('.cta')).not.toContainText('Arremate');
  });
});

test.describe('fechamento da página', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

  test('axe sem violações nas seções', async ({ page }) => {
    await page.goto('/');

    const results = await new AxeBuilder({ page })
      .include('#processo')
      .include('.cta')
      .analyze();

    expect(results.violations).toEqual([]);
  });

  test('sem erro de console e sem rolagem horizontal', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(String(error)));

    await page.goto('/');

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

test.describe('sem JavaScript', () => {
  test.use({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });

  test('mantém processo e cta visíveis', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('#processo ol > li')).toHaveCount(processSteps.length);
    await expect(page.locator('.cta #bow img')).toBeVisible();
  });
});
