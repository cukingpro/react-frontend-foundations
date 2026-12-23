import { test, expect, type Page } from '@playwright/test';

async function loginAs(page: Page, email: string, password: string, next = '/flights') {
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).not.toHaveURL(/\/login/);
}

test.describe('Singapore Airlines flight status', () => {
  test('admin journey: URL state, create, edit, and delete with confirmation', async ({ page }) => {
    const uniqueNumber = 1000 + Math.floor(Math.random() * 8999);
    const flightNumber = `SQ ${uniqueNumber}`;

    await loginAs(page, 'admin@sqdemo.dev', 'admin123');
    await expect(page).toHaveURL(/\/flights$/);
    await expect(
      page.getByRole('heading', { name: 'Track real-time flight information' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'New flight' }).first()).toBeVisible();

    // URL state: debounced search, mode toggle, filter, refresh, and Back from detail.
    await page.getByRole('button', { name: 'Flight number' }).click();
    const searchInput = page.getByLabel('Flight number', { exact: true });
    await searchInput.fill('SQ 186');
    await expect(page).toHaveURL(/mode=flight/);
    await expect(page).toHaveURL(/q=SQ/);
    await page.getByLabel('Status', { exact: true }).selectOption('landed');
    await expect(page).toHaveURL(/status=landed/);
    await expect(page.getByRole('link', { name: 'SQ 186', exact: true }).first()).toBeVisible();

    await page.reload();
    await expect(searchInput).toHaveValue('SQ 186');
    await expect(page.getByLabel('Status', { exact: true })).toHaveValue('landed');

    await page.getByRole('link', { name: 'View flight SQ 186' }).first().click();
    await expect(page).toHaveURL(/\/flights\/flt_/);
    await expect(page.getByRole('heading', { name: 'SQ 186' })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/status=landed/);
    await expect(page.getByLabel('Flight number', { exact: true })).toHaveValue('SQ 186');
    await expect(page.getByLabel('Status', { exact: true })).toHaveValue('landed');

    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(page).toHaveURL(/\/flights$/);
    await expect(page.getByLabel('Search route or city')).toHaveValue('');

    // Create a flight.
    await page.getByRole('link', { name: 'New flight' }).first().click();
    await expect(page).toHaveURL(/\/flights\/new$/);
    await page.getByLabel(/flight number/i).fill(flightNumber);
    await page.getByLabel(/^gate$/i).fill('B07');
    await page.getByLabel(/operations notes/i).fill('E2E admin journey flight');
    await page.getByRole('button', { name: 'Create flight' }).click();

    await expect(page).toHaveURL(/\/flights\/flt_/);
    await expect(page.getByRole('heading', { name: flightNumber })).toBeVisible();
    await expect(page.getByText('E2E admin journey flight')).toBeVisible();
    await expect(page.getByText('Flight ' + flightNumber + ' was created.')).toBeVisible();

    // Edit the flight: form must be prefilled, and changes persist.
    await page.getByRole('link', { name: /edit flight/i }).first().click();
    await expect(page).toHaveURL(/\/edit$/);
    await expect(page.getByLabel(/flight number/i)).toHaveValue(flightNumber);
    await expect(page.getByLabel(/^gate$/i)).toHaveValue('B07');
    await page.getByLabel(/^gate$/i).fill('C09');
    await page.getByLabel('Status', { exact: true }).selectOption('boarding');
    await page.getByRole('button', { name: 'Save changes' }).click();

    await expect(page).toHaveURL(/\/flights\/flt_/);
    await expect(page.getByText('Gate C09')).toBeVisible();
    await expect(page.getByText('Boarding').first()).toBeVisible();
    await expect(page.getByText('Flight ' + flightNumber + ' was updated.')).toBeVisible();

    // Delete with confirmation: cancel first, then confirm.
    await page.getByRole('button', { name: `Delete flight ${flightNumber}` }).click();
    const dialog = page.getByRole('alertdialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: `Delete flight ${flightNumber}?` })).toBeVisible();
    await dialog.getByRole('button', { name: 'Keep flight' }).click();
    await expect(dialog).toBeHidden();

    await page.getByRole('button', { name: `Delete flight ${flightNumber}` }).click();
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete flight', exact: true }).click();
    await expect(page).toHaveURL(/\/flights$/);
    await expect(page.getByText('The flight was deleted.')).toBeVisible();

    // Confirm the deleted flight no longer appears in search.
    await page.getByRole('button', { name: 'Flight number' }).click();
    await page.getByLabel('Flight number', { exact: true }).fill(flightNumber);
    await expect(page.getByText('No flights match these filters')).toBeVisible();
  });

  test('viewer sees read-only UI, gets 403 on forbidden pages, and can log out', async ({ page }) => {
    await loginAs(page, 'viewer@sqdemo.dev', 'viewer123');
    await expect(page).toHaveURL(/\/flights$/);

    await expect(page.getByRole('link', { name: 'New flight' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: /edit flight/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /delete flight/i })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Export CSV' })).toHaveCount(0);

    await page.goto('/flights/new');
    await expect(page.getByText('403 · Forbidden')).toBeVisible();
    await expect(page.getByText('You do not have permission to create flights')).toBeVisible();

    await page.goto('/flights/flt_001/edit');
    await expect(page.getByText('403 · Forbidden')).toBeVisible();
    await expect(page.getByText('You do not have permission to edit flights')).toBeVisible();

    await page.goto('/flights/flt_001');
    await expect(page.getByRole('heading', { name: 'SQ 186' })).toBeVisible();
    await expect(page.getByText('Live status')).toBeVisible();
    await expect(page.getByRole('link', { name: /edit flight/i })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /delete flight/i })).toHaveCount(0);
    await expect(page.getByText('Status workflow')).toHaveCount(0);
    await expect(page.getByText(/view-only access/i).first()).toBeVisible();

    const exportResponse = await page.request.get('/api/flights/export');
    expect(exportResponse.status()).toBe(403);

    const statusResponse = await page.request.get('/api/flights/flt_001/status');
    expect(statusResponse.status()).toBe(200);

    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/login/);
    await page.goto('/flights');
    await expect(page).toHaveURL(/\/login\?next=/);
  });

  test('operations role can confirm status changes and export CSV but cannot delete', async ({ page }) => {
    await loginAs(page, 'ops@sqdemo.dev', 'ops123');
    await expect(page).toHaveURL(/\/flights$/);

    await expect(page.getByRole('link', { name: 'New flight' }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'Export CSV' })).toBeVisible();
    await expect(page.getByRole('link', { name: /edit flight/i }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /delete flight/i })).toHaveCount(0);

    await page.goto('/flights/flt_004');
    await expect(page.getByRole('heading', { name: 'SQ 176' })).toBeVisible();
    await expect(page.getByRole('button', { name: /delete flight/i })).toHaveCount(0);

    await page.getByRole('button', { name: 'Cancel flight' }).click();
    const dialog = page.getByRole('alertdialog');
    await expect(dialog.getByRole('heading', { name: 'Cancel flight SQ 176?' })).toBeVisible();
    await dialog.getByRole('button', { name: 'Keep flight' }).click();
    await expect(dialog).toBeHidden();

    await page.getByRole('button', { name: 'Cancel flight' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel flight', exact: true }).click();
    await expect(page.getByText('Flight SQ 176 is now Cancelled.')).toBeVisible();

    await page.getByRole('button', { name: 'Restore schedule' }).click();
    await expect(page.getByText('Flight SQ 176 is now Scheduled.')).toBeVisible();

    const exportResponse = await page.request.get('/api/flights/export?status=scheduled');
    expect(exportResponse.status()).toBe(200);
    expect(exportResponse.headers()['content-type']).toContain('text/csv');
    const csv = await exportResponse.text();
    expect(csv).toContain('Flight number');
    expect(csv).toContain('SQ 186');
  });

  test('not-found pages and invalid URL params behave safely', async ({ page }) => {
    await loginAs(page, 'admin@sqdemo.dev', 'admin123');

    await page.goto('/flights/flt_99999');
    await expect(page.getByText('404 · Not found')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Flight not found' })).toBeVisible();
    await page.getByRole('link', { name: 'Back to flight status' }).click();
    await expect(page).toHaveURL(/\/flights$/);

    await page.goto('/flights/flt_99999/edit');
    await expect(page.getByRole('heading', { name: 'Flight not found' })).toBeVisible();

    await page.goto('/flights?status=nonsense&page=abc&sort=invalid&pageSize=99&origin=ZZZ');
    await expect(
      page.getByRole('heading', { name: 'Track real-time flight information' }),
    ).toBeVisible();
    await expect(page.getByLabel('Status', { exact: true })).toHaveValue('all');
    await expect(page.getByLabel('From', { exact: true })).toHaveValue('');
    await expect(
      page.getByRole('navigation', { name: 'Flight list pagination' }),
    ).toContainText('Showing 1–8 of 40 flights');
  });

  test('server validation maps a duplicate flight conflict to the flight number field', async ({ page }) => {
    await loginAs(page, 'admin@sqdemo.dev', 'admin123');
    await page.goto('/flights/new');

    await page.getByLabel(/flight number/i).fill('SQ 186');
    await page.getByLabel(/^departure date$/i).fill('2026-12-23');
    await page.getByLabel(/^arrival date$/i).fill('2026-12-23');
    await page.getByLabel(/^gate$/i).fill('A12');
    await page.getByRole('button', { name: 'Create flight' }).click();

    await expect(page).toHaveURL(/\/flights\/new$/);
    await expect(
      page.getByText('This flight number is already scheduled on that date'),
    ).toBeVisible();
    await expect(page.getByLabel(/flight number/i)).toHaveValue('SQ 186');
    await expect(page.getByLabel(/flight number/i)).toHaveAttribute('aria-invalid', 'true');
  });
});
