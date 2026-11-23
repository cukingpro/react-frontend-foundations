import { expect, test, type Page } from '@playwright/test';
import { paths } from '../src/router/paths';

const mockApi = '/dashboard-api';
const password = 'Password123!';

async function signIn(page: Page, email = 'admin@demo.com') {
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Mật khẩu').fill(password);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
}

test.describe('real mock API sessions', () => {
  test.skip(
    process.env.E2E_REAL_API !== '1',
    'Set E2E_REAL_API=1 with the assignment backend running.',
  );

  test('login preserves the target, restores on reload, and syncs logout to another tab', async ({
    page,
    context,
  }) => {
    const destination = `${paths.courses}?status=published`;
    await page.goto(destination);
    await expect(page).toHaveURL(/redirectTo=/);
    await signIn(page);
    await expect(page).toHaveURL(destination);
    await page.reload();
    await expect(
      page.getByRole('heading', { name: 'Thư viện khóa học' }),
    ).toBeVisible();
    const secondTab = await context.newPage();
    await secondTab.goto(destination);
    await expect(
      secondTab.getByRole('button', { name: 'Đăng xuất' }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Đăng xuất' }).click();
    await expect(page).toHaveURL(paths.login);
    await expect(
      secondTab.getByRole('heading', { name: 'Đăng nhập' }),
    ).toBeVisible();
  });

  test('refreshes expired access once then redirects a revoked session safely', async ({
    page,
  }) => {
    await page.goto(
      `${paths.login}?redirectTo=${encodeURIComponent('//evil.com')}`,
    );
    await signIn(page);
    await expect(page).toHaveURL(paths.courses);
    await expect(
      page.getByRole('heading', { name: 'Thư viện khóa học' }),
    ).toBeVisible();
    expect(
      (await page.request.post(`${mockApi}/debug/expire-access`)).ok(),
    ).toBeTruthy();
    const refreshed = page.waitForResponse((response) =>
      response.url().endsWith('/auth/refresh'),
    );
    await page.getByLabel('Trạng thái').selectOption('published');
    expect((await refreshed).status()).toBe(200);
    await expect(page.getByText('Đang tải khóa học…')).toBeHidden();
    expect(
      (await page.request.post(`${mockApi}/debug/revoke-session`)).ok(),
    ).toBeTruthy();
    await page.getByLabel('Trạng thái').selectOption('draft');
    await expect(page.getByText('Your session has expired')).toBeVisible();
    expect(new URL(page.url()).searchParams.get('redirectTo')).toBe(
      `${paths.courses}?status=draft`,
    );
  });
});
