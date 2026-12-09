import { expect, test } from '@playwright/test';

test('página base: pt-BR, skip link e fontes self-hosted', async ({ page, baseURL }) => {
  const baseOrigin = new URL(baseURL ?? 'http://127.0.0.1:4321').origin;
  const external: string[] = [];
  const consoleErrors: string[] = [];

  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      if (url.origin !== baseOrigin) external.push(request.url());
    }
  });
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => consoleErrors.push(String(error)));

  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.getByRole('link', { name: 'Pular para o conteúdo' })).toHaveAttribute(
    'href',
    '#topo',
  );
  await expect(page.locator('main#topo')).toBeVisible();

  const fonts = await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load('800 16px "Archivo"'),
      document.fonts.load('400 16px "Open Sans"'),
      document.fonts.load('600 16px "Open Sans"'),
      document.fonts.load('700 16px "Open Sans"'),
    ]);
    await document.fonts.ready;

    return {
      archivo: document.fonts.check('800 16px "Archivo"'),
      openSans: document.fonts.check('400 16px "Open Sans"'),
    };
  });

  expect(fonts.archivo).toBe(true);
  expect(fonts.openSans).toBe(true);
  expect(external).toEqual([]);
  expect(consoleErrors).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
});
