import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

function trackRuntimeErrors(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const serverErrors: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });
  page.on('response', (res) => {
    if (res.status() >= 500) {
      serverErrors.push(`${res.status()} ${res.url()}`);
    }
  });

  return {
    assertClean() {
      expect(consoleErrors, 'Browser console errors').toEqual([]);
      expect(pageErrors, 'Uncaught page errors').toEqual([]);
      expect(serverErrors, 'HTTP 5xx responses').toEqual([]);
    },
  };
}

test.describe('AVENLEAF Storefront & Interactive 3D Showcase', () => {
  test('renders 3D orbit, opens interactive focus view, switches Orbit/Grid, and preserves editorial integrity', async ({
    page,
    isMobile,
  }) => {
    const tracker = trackRuntimeErrors(page);
    await page.goto('/');

    await expect(page.getByRole('link', { name: /AVENLEAF/i }).first()).toBeVisible();

    const bookButtons = page.locator('button[aria-label^="Inspect "]:visible');
    await expect(bookButtons.first()).toBeVisible();
    const count = await bookButtons.count();
    expect(count).toBeGreaterThanOrEqual(8);

    // Open interactive Focus modal cleanly (keyboard focus in Orbit + real pointer click in Grid)
    if (isMobile) {
      await bookButtons.first().click();
    } else {
      await page.keyboard.press('/');
      await expect(page.locator('#hero-orbit-search')).toBeFocused();
      await page.keyboard.press('Escape');

      // Keyboard open directly from the live 3D orbit ring
      await bookButtons.first().focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toBeHidden();

      // Switch to balanced Grid shelf & click with real pointer
      const gridBtn = page.getByRole('button', { name: 'Grid', exact: true });
      await gridBtn.click();
      await expect(gridBtn).toHaveAttribute('aria-pressed', 'true');
      await bookButtons.first().click();
    }

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Open Cover' })).toBeVisible();
    await expect(dialog.getByRole('link', { name: /Inspect Full Details/i })).toBeVisible();

    await dialog.getByRole('button', { name: 'Open Cover' }).click();
    await expect(dialog.getByRole('button', { name: 'Close Cover' })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    if (!isMobile) {
      await page.getByRole('button', { name: 'Orbit', exact: true }).click();
      await expect(page.getByRole('button', { name: 'Orbit', exact: true })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    }

    tracker.assertClean();
  });

  test('navigates catalog, book detail JSON-LD, sample preview, bundles, roadmaps, blog, and legal pages', async ({
    page,
  }) => {
    const tracker = trackRuntimeErrors(page);

    for (const path of [
      '/books',
      '/categories',
      '/collections',
      '/bundles',
      '/roadmaps',
      '/blog',
      '/about',
      '/faq',
      '/contact',
      '/newsletter',
      '/legal',
      '/search?q=systems',
    ]) {
      const res = await page.goto(path);
      expect(res?.status(), `Status for ${path}`).toBeLessThan(400);
      await expect(page.locator('h1').first()).toBeVisible();
    }

    await page.goto('/books');
    const detailLink = page.locator('a[href^="/books/"]').first();
    const href = await detailLink.getAttribute('href');
    expect(href).toBeTruthy();

    if (href) {
      await page.goto(href);
      await expect(page.locator('h1').first()).toBeVisible();
      const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
      expect(jsonLd).toContain('"@type":"Book"');

      const previewLink = page.locator(`a[href="${href}/preview"]`).first();
      if ((await previewLink.count()) > 0) {
        await previewLink.click();
        await expect(page).toHaveURL(new RegExp(`${href}/preview$`));
        await expect(page.locator('h1').first()).toBeVisible();
      }
    }

    tracker.assertClean();
  });

  test('enforces authentication gates and health endpoint invariants', async ({
    page,
    request,
  }) => {
    const health = await request.get('/api/health');
    expect(health.status()).toBe(200);
    const body = (await health.json()) as { ok: boolean; salesEnabled: boolean };
    expect(body.ok).toBe(true);
    expect(body.salesEnabled).toBe(false);

    for (const check of [
      () => request.post('/api/cart', { data: {} }),
      () => request.post('/api/checkout/session', { data: { idempotencyKey: 'e2e_key_1234' } }),
      () => request.get('/api/downloads/550e8400-e29b-41d4-a716-446655440000'),
      () => request.post('/api/admin/books', { data: {} }),
    ]) {
      const res = await check();
      expect([401, 403]).toContain(res.status());
    }

    await page.goto('/library');
    await expect(page).toHaveURL(/\/login/);

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test('has zero horizontal overflow across 320px to 1920px viewports', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Desktop viewport matrix covers mobile widths directly');
    test.setTimeout(90_000);

    const widths = [320, 375, 390, 768, 1024, 1440, 1920];
    const routes = ['/', '/books', '/bundles', '/cart', '/login', '/admin/login', '/contact'];

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of routes) {
        await page.goto(route);
        const overflowPx = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflowPx, `Horizontal overflow on ${route} at ${width}px`).toBeLessThanOrEqual(1);
      }
    }
  });

  test('passes WCAG 2.2 AA automated accessibility checks with zero critical or serious issues', async ({
    page,
  }) => {
    for (const route of ['/', '/books', '/bundles', '/login', '/admin/login', '/contact']) {
      await page.goto(route);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();

      const blockers = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      );
      expect(blockers, `Axe violations on ${route}`).toEqual([]);
    }
  });
});
