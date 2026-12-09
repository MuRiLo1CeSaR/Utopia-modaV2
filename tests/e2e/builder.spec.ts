import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const WHATSAPP = 'https://wa.me/5528999597551';

async function openBuilder(page: Page) {
  await page.goto('/');
  await page.locator('#monte').scrollIntoViewIfNeeded();
}

function whatsappMessage(href: string | null): string | null {
  if (!href) return null;
  return new URL(href).searchParams.get('text');
}

test.describe('monte seu pedido', () => {
  test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });

  test('abre na combinação inicial do catálogo', async ({ page }) => {
    await openBuilder(page);

    await expect(page.locator('input[name="peca"]:checked')).toHaveValue('camisetas');
    await expect(page.locator('input[name="tecnica"]:checked')).toHaveValue('Silk screen');
    await expect(page.locator('#qtd')).toHaveValue('10');

    await expect(page.locator('[data-piece-panel]:not([hidden])')).toHaveAttribute(
      'data-piece-panel',
      'camisetas',
    );
    await expect(page.locator('#min')).toHaveText('10 unid.');
    await expect(page.locator('#status')).toHaveText(
      '10 unidades atende ao mínimo desta combinação.',
    );
    await expect(page.locator('#status')).toHaveAttribute('data-state', 'ok');
    await expect(page.locator('#wa')).toHaveAttribute('aria-disabled', 'false');
    await expect(page.locator('#wa')).toHaveAttribute('tabindex', '0');

    expect(whatsappMessage(await page.locator('#wa').getAttribute('href'))).toBe(
      'Olá! Quero orçamento de camisetas com Silk screen, 10 unidades.',
    );

    const visiblePreview = page.locator('.preview:not([hidden])');
    await expect(visiblePreview).toHaveCount(1);
    await expect(visiblePreview).toHaveAttribute(
      'data-photo',
      'produtos-extras/tecnica-silk-camisetas',
    );
  });

  test('trocar a peça troca as técnicas e escolhe a primeira com mínimo', async ({ page }) => {
    await openBuilder(page);

    await page.getByRole('radio', { name: 'Polos', exact: true }).check();
    const panel = page.locator('[data-piece-panel]:not([hidden])');
    await expect(panel).toHaveAttribute('data-piece-panel', 'polos');
    await expect(panel.locator('input[name="tecnica"]')).toHaveCount(3);
    await expect(panel.locator('input[name="tecnica"]:checked')).toHaveValue('Silk screen');

    await page.getByRole('radio', { name: 'Camisas sociais', exact: true }).check();
    await expect(panel).toHaveAttribute('data-piece-panel', 'sociais');
    await expect(panel.locator('input[name="tecnica"]')).toHaveCount(1);
    await expect(panel.locator('input[name="tecnica"]:checked')).toHaveValue('Bordado');

    await page.getByRole('radio', { name: 'Camisas promocionais', exact: true }).check();
    await expect(panel).toHaveAttribute('data-piece-panel', 'promocionais');
    await expect(panel.locator('input[name="tecnica"]:checked')).toHaveValue('DTF');
  });

  test('abaixo do mínimo o WhatsApp fica desabilitado', async ({ page }) => {
    await openBuilder(page);

    await page.getByRole('radio', { name: 'Polos', exact: true }).check();
    await page.getByRole('radio', { name: /Bordado/ }).check();
    await page.locator('#qtd').fill('3');
    await page.locator('#qtd').blur();

    await expect(page.locator('#min')).toHaveText('4 unid.');
    await expect(page.locator('#status')).toHaveText(
      'Abaixo do mínimo: faltam 1 unidade para bordado em polos.',
    );
    await expect(page.locator('#status')).toHaveAttribute('data-state', 'low');
    await expect(page.locator('#wa')).toHaveAttribute('aria-disabled', 'true');
    await expect(page.locator('#wa')).toHaveAttribute('tabindex', '-1');

    expect(whatsappMessage(await page.locator('#wa').getAttribute('href'))).toBe(
      'Olá! Quero orçamento de polos com Bordado, 3 unidades.',
    );
  });

  test('mínimo desconhecido mostra "A consultar" e mantém o WhatsApp habilitado', async ({
    page,
  }) => {
    await openBuilder(page);

    await page.getByRole('radio', { name: /Sublimação/ }).check();

    await expect(page.locator('#min')).toHaveText('A consultar');
    await expect(page.locator('#status')).toHaveText(
      'O catálogo não informa mínimo para sublimação em camisetas. A equipe confirma no orçamento.',
    );
    await expect(page.locator('#status')).toHaveAttribute('data-state', 'info');
    await expect(page.locator('#wa')).toHaveAttribute('aria-disabled', 'false');
    await expect(page.locator('#wa')).toHaveAttribute('tabindex', '0');
  });

  test('o link leva a mensagem exata para o WhatsApp principal', async ({ page }) => {
    await openBuilder(page);

    await page.getByRole('radio', { name: 'Polos', exact: true }).check();
    const href = await page.locator('#wa').getAttribute('href');
    const url = new URL(href ?? '');

    expect(url.origin).toBe('https://wa.me');
    expect(url.pathname).toBe('/5528999597551');
    expect(url.searchParams.get('text')).toBe(
      'Olá! Quero orçamento de polos com Silk screen, 10 unidades.',
    );
  });

  test('normaliza a quantidade nos limites', async ({ page }) => {
    await openBuilder(page);

    const input = page.locator('#qtd');
    await input.fill('0');
    await input.blur();
    await expect(input).toHaveValue('1');
    await expect(page.locator('#status')).toHaveAttribute('data-state', 'low');

    await input.fill('100000');
    await input.blur();
    await expect(input).toHaveValue('99999');
    await expect(page.locator('#status')).toHaveAttribute('data-state', 'ok');

    await input.fill('');
    await input.blur();
    await expect(input).toHaveValue('1');

    await input.fill('5');
    await page.getByRole('button', { name: 'Diminuir quantidade' }).click();
    await expect(input).toHaveValue('4');
    await page.getByRole('button', { name: 'Aumentar quantidade' }).click();
    await expect(input).toHaveValue('5');
  });

  test('clicar numa solução já escolhe a peça no builder', async ({ page }) => {
    await openBuilder(page);

    await page.locator('#solucoes a[data-piece="polos"]').click();

    await expect(page).toHaveURL(/#monte$/);
    await expect(page.locator('input[name="peca"]:checked')).toHaveValue('polos');
    await expect(page.locator('[data-piece-panel]:not([hidden])')).toHaveAttribute(
      'data-piece-panel',
      'polos',
    );
    await expect(page.locator('.preview:not([hidden])')).toHaveAttribute(
      'data-photo',
      'produtos-extras/tecnica-silk-polos',
    );
  });

  test('o builder inteiro funciona por teclado', async ({ page }) => {
    await openBuilder(page);

    // Tab até entrar no formulário (skip link, header e as 5 soluções vêm antes).
    for (let step = 0; step < 40; step++) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(
        () => document.activeElement?.closest('#monte') !== null,
      );
      if (inside) break;
    }

    await expect(page.getByRole('radio', { name: 'Camisetas', exact: true })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('radio', { name: 'Polos', exact: true })).toBeChecked();

    await page.keyboard.press('Tab');
    await expect(page.getByRole('radio', { name: /Silk screen/ })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('radio', { name: /Bordado/ })).toBeChecked();

    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Diminuir quantidade' })).toBeFocused();

    // 10 → 3: abaixo do mínimo de bordado em polos.
    for (let press = 0; press < 7; press++) {
      await page.keyboard.press('Enter');
    }
    await expect(page.locator('#qtd')).toHaveValue('3');
    await expect(page.locator('#status')).toHaveAttribute('data-state', 'low');
    await expect(page.locator('#wa')).toHaveAttribute('tabindex', '-1');

    // O link desabilitado sai da tabulação.
    await page.keyboard.press('Tab');
    await expect(page.locator('#qtd')).toBeFocused();

    await page.keyboard.press('Control+a');
    await page.keyboard.type('4');
    await page.keyboard.press('Tab');
    await expect(page.locator('#qtd')).toHaveValue('4');
    await expect(page.locator('#wa')).toHaveAttribute('tabindex', '0');
    await expect(page.getByRole('button', { name: 'Aumentar quantidade' })).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.locator('#wa')).toBeFocused();
  });

  test('troca a prévia da combinação', async ({ page }) => {
    await openBuilder(page);

    const preview = page.locator('.preview:not([hidden])');

    await page.getByRole('radio', { name: /^DTF/ }).check();
    await expect(preview).toHaveAttribute('data-photo', 'produtos/camisetas');

    await page.getByRole('radio', { name: /Silk screen/ }).check();
    await expect(preview).toHaveAttribute('data-photo', 'produtos-extras/tecnica-silk-camisetas');

    await page.getByRole('radio', { name: 'Polos', exact: true }).check();
    await page.getByRole('radio', { name: /Bordado/ }).check();
    await expect(preview).toHaveAttribute('data-photo', 'produtos/polos');
  });

  test('axe sem violações na seção', async ({ page }) => {
    await openBuilder(page);

    const results = await new AxeBuilder({ page }).include('#monte').analyze();
    expect(results.violations).toEqual([]);
  });

  test('sem erro de console e sem rolagem horizontal', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(String(error)));

    await openBuilder(page);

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
  test.use({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });

  test('mantém o estado inicial e os dois WhatsApps diretos', async ({ page }) => {
    await openBuilder(page);

    await expect(page.locator('#min')).toHaveText('10 unid.');
    await expect(page.locator('#status')).toHaveText(
      '10 unidades atende ao mínimo desta combinação.',
    );
    await expect(page.locator('input[name="peca"]:checked')).toHaveValue('camisetas');
    await expect(page.locator('input[name="tecnica"]:checked')).toHaveValue('Silk screen');
    await expect(page.locator('.preview:not([hidden])')).toBeVisible();

    // Sem texto pré-preenchido.
    await expect(page.locator('#wa')).toHaveAttribute('href', WHATSAPP);

    const note = page.locator('.noscript');
    await expect(note).toBeVisible();
    const links = note.locator('a');
    await expect(links).toHaveCount(2);
    await expect(links.nth(0)).toHaveAttribute('href', 'https://wa.me/5528999597551');
    await expect(links.nth(1)).toHaveAttribute('href', 'https://wa.me/5528999648493');
    await expect(links.nth(0)).toHaveText('28 99959-7551');
    await expect(links.nth(1)).toHaveText('28 99964-8493');

    for (const href of await links.evaluateAll((items) =>
      items.map((item) => item.getAttribute('href')),
    )) {
      expect(href).not.toContain('?text=');
    }
  });
});
