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

  test('student sees Forbidden without a URL change, and another instructor’s draft is 404', async ({
    page,
    context,
  }) => {
    await page.goto(paths.login);
    await signIn(page, 'student@demo.com');
    await expect(
      page.getByRole('heading', { name: 'Thư viện khóa học' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Quản trị' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Thêm khóa học' })).toHaveCount(
      0,
    );
    for (const path of [paths.newCourse, paths.admin, paths.editCourse('1')]) {
      await page.goto(path);
      await expect(page).toHaveURL(path);
      await expect(page.getByRole('heading', { name: /403/ })).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Đăng xuất' }),
      ).toBeVisible();
    }
    await page.getByRole('button', { name: 'Đăng xuất' }).click();
    const teacher = await context.newPage();
    await teacher.goto(paths.login);
    await signIn(teacher, 'teacher2@demo.com');
    await expect(teacher).toHaveURL(paths.courses);
    await teacher.goto(paths.course('2'));
    await expect(teacher.getByRole('heading', { name: /404/ })).toBeVisible();
    await expect(teacher).toHaveURL(paths.course('2'));
  });

  test('admin sees the published-delete explanation and the backend rejects deletion', async ({
    page,
  }) => {
    await page.goto(paths.login);
    await signIn(page);
    await expect(page).toHaveURL(paths.courses);
    await page.getByRole('link', { name: 'Quản trị' }).click();
    await expect(page.getByText(/student@demo.com/)).toBeVisible();
    await page.goto(paths.course('1'));
    await expect(
      page.getByRole('button', { name: 'Xóa', exact: true }),
    ).toHaveAttribute('aria-disabled', 'true');
    await expect(page.getByText('Hủy xuất bản trước khi xóa.')).toBeVisible();
    const response = await page.request.delete(
      `${mockApi}${paths.course('1')}`,
    );
    expect(response.status()).toBe(403);
    expect(await response.json()).toMatchObject({
      error: { code: 'COURSE_PUBLISHED' },
    });
  });

  test('server rejects a student course action even when the client check passes', async ({
    page,
  }) => {
    await page.goto(paths.login);
    await signIn(page, 'student@demo.com');
    await expect(page).toHaveURL(paths.courses);
    // Override only the browser's first permission snapshot, not the API session.
    await page.route(
      `**${mockApi}/me`,
      (route) =>
        route.fulfill({
          json: {
            user: {
              id: 'u4',
              email: 'student@demo.com',
              name: 'Sam Student',
              role: 'instructor',
            },
          },
        }),
      { times: 1 },
    );
    await page.reload();
    await page.getByRole('link', { name: 'Thêm khóa học' }).click();
    await page.getByLabel('Tên khóa học').fill('Authorization check');
    await page.getByLabel('Ngày bắt đầu').fill('2026-11-01');
    await page.getByLabel('Ngày kết thúc').fill('2026-12-01');
    const mutation = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === `${mockApi}${paths.courses}` &&
        response.request().method() === 'POST',
    );
    const updatedUser = page.waitForResponse((response) =>
      response.url().endsWith(`${mockApi}/me`),
    );
    await page.getByRole('button', { name: 'Lưu khóa học' }).click();
    const forbidden = await mutation;
    expect(forbidden.status()).toBe(403);
    expect(await forbidden.json()).toMatchObject({
      error: { code: 'FORBIDDEN' },
    });
    expect(await (await updatedUser).json()).toMatchObject({
      user: { role: 'student' },
    });
    await expect(page.getByText(/Máy chủ từ chối thao tác/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Đăng xuất' })).toBeVisible();
    await expect(page).toHaveURL(paths.newCourse);
  });
});
