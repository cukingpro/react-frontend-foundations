import { expect, test } from '@playwright/test';
import { paths } from '../src/router/paths';

const firstCourse = {
  id: '1',
  title: 'React Fundamentals',
  description: 'Practice components',
  instructorId: 'u2',
  instructorName: 'Demo Instructor',
  price: 20,
  status: 'draft',
  startDate: '2026-11-01',
  endDate: '2026-12-01',
  createdAt: '2026-10-01T00:00:00Z',
};

test.beforeEach(async ({ page }) => {
  await page.route('**/dashboard-api/me', (route) =>
    route.fulfill({
      json: {
        user: {
          id: 'u1',
          email: 'admin@demo.com',
          name: 'Demo Admin',
          role: 'admin',
        },
      },
    }),
  );
  let courses = [
    firstCourse,
    { ...firstCourse, id: '2', title: 'TypeScript Workshop' },
  ];
  await page.route('**/dashboard-api/courses**', async (route) => {
    const [, id, operation] = new URL(route.request().url()).pathname
      .split('/')
      .slice(2);
    const method = route.request().method();
    const current = courses.find((course) => course.id === id);
    if (method === 'GET' && !id) {
      const search = new URL(route.request().url()).searchParams;
      const q = search.get('q')?.toLowerCase() ?? '';
      const status = search.get('status') ?? 'all';
      const items = courses.filter(
        (course) =>
          course.title.toLowerCase().includes(q) &&
          (status === 'all' || status === course.status),
      );
      const paginated = search.has('page') || search.has('sort');
      const page = Number(search.get('page') ?? 1);
      const pageSize = paginated ? 1 : 10;
      return route.fulfill({
        json: {
          items: items.slice((page - 1) * pageSize, page * pageSize),
          page,
          pageSize,
          totalPages: Math.max(1, Math.ceil(items.length / pageSize)),
          total: items.length,
        },
      });
    }
    if (method === 'POST' && !id) {
      const created = {
        ...firstCourse,
        ...route.request().postDataJSON(),
        id: '3',
      };
      courses = [...courses, created];
      return route.fulfill({ status: 201, json: created });
    }
    if (!current) return route.fulfill({ status: 404, json: {} });
    if (method === 'DELETE') {
      courses = courses.filter((course) => course.id !== id);
      return route.fulfill({ status: 204 });
    }
    if (method === 'PUT' || operation) {
      const updated =
        method === 'PUT'
          ? { ...current, ...route.request().postDataJSON() }
          : {
              ...current,
              status: operation === 'publish' ? 'published' : 'draft',
            };
      courses = courses.map((course) => (course.id === id ? updated : course));
      return route.fulfill({ json: updated });
    }
    return route.fulfill({ json: current });
  });
});

test('URL filters handle Back, details, and clamping', async ({ page }) => {
  await page.goto(`${paths.courses}?q=React&ref=demo`);
  await expect(
    page.getByRole('link', { name: 'React Fundamentals' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'React Fundamentals' }).click();
  await page.getByRole('link', { name: 'Về danh sách khóa học' }).click();
  await expect(page).toHaveURL(`${paths.courses}?q=React&ref=demo`);
  await page.getByLabel('Trạng thái').selectOption('draft');
  await expect(page).toHaveURL(/status=draft/);
  await page.getByRole('searchbox').fill('TypeScript');
  await expect(page).toHaveURL(/q=TypeScript/);
  await expect(page.getByRole('searchbox')).toBeFocused();
  await expect(
    page.getByRole('link', { name: 'TypeScript Workshop' }),
  ).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('searchbox')).toHaveValue('React');
  expect(new URL(page.url()).searchParams.get('ref')).toBe('demo');
  await page.goto(`${paths.courses}?sort=price&page=999`);
  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByRole('link', { name: 'Trang 2' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await page.getByRole('link', { name: 'Trang 1' }).click();
  await expect(
    page.getByRole('link', { name: 'React Fundamentals' }),
  ).toBeVisible();
});

test('nested routes and missing IDs keep the shared navigation', async ({
  page,
}) => {
  await page.goto(paths.home);
  const courses = page
    .getByRole('navigation')
    .getByRole('link', { name: 'Khóa học' });
  await courses.click();
  await expect(courses).toHaveAttribute('aria-current', 'page');
  await page.getByRole('link', { name: 'React Fundamentals' }).click();
  await expect(
    page.getByRole('heading', { name: 'React Fundamentals' }),
  ).toBeVisible();
  for (const id of ['invalid', '999']) {
    await page.goto(paths.course(id));
    await expect(page.getByRole('heading', { name: /404/ })).toBeVisible();
    await expect(courses).toBeVisible();
  }
});

test('validates and saves forms through route actions', async ({ page }) => {
  await page.goto(paths.newCourse);
  await page.getByRole('button', { name: 'Lưu khóa học' }).click();
  await expect(page.getByText('Tên cần ít nhất 3 ký tự.')).toBeVisible();
  await page.getByLabel('Tên khóa học').fill('New React course');
  await page.getByLabel('Ngày bắt đầu').fill('2026-11-01');
  await page.getByLabel('Ngày kết thúc').fill('2026-12-01');
  await page.getByRole('button', { name: 'Lưu khóa học' }).click();
  await expect(page).toHaveURL(paths.course('3'));
  await page.getByRole('link', { name: 'Chỉnh sửa' }).click();
  await page.getByLabel('Tên khóa học').fill('Edited React course');
  await page.getByRole('button', { name: 'Lưu khóa học' }).click();
  await expect(
    page.getByRole('heading', { name: 'Edited React course' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Xóa khóa học' }).click();
  await expect(page).toHaveURL(paths.courses);
  await expect(
    page.getByRole('link', { name: 'Edited React course' }),
  ).toHaveCount(0);
});

test('row publish is optimistic and does not disable other rows', async ({
  page,
}) => {
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/dashboard-api/courses/1/publish', async (route) => {
    await gate;
    await route.fallback();
  });
  await page.goto(paths.courses);
  const first = page.getByRole('row').filter({ hasText: 'React Fundamentals' });
  const second = page
    .getByRole('row')
    .filter({ hasText: 'TypeScript Workshop' });
  await first.getByRole('button', { name: 'Xuất bản', exact: true }).click();
  try {
    await expect(first.getByRole('cell', { name: 'published' })).toBeVisible();
    await expect(
      first.getByRole('button', { name: 'Hủy xuất bản' }),
    ).toBeDisabled();
    await expect(
      second.getByRole('button', { name: 'Xuất bản', exact: true }),
    ).toBeEnabled();
  } finally {
    release();
  }
  await expect(
    first.getByRole('button', { name: 'Hủy xuất bản' }),
  ).toBeEnabled();
  await second.getByRole('button', { name: 'Xóa' }).click();
  await expect(second).toHaveCount(0);
});

test('500 boundary keeps navigation and retries the loader', async ({
  page,
}) => {
  await page.route('**/dashboard-api/courses', (route) =>
    route.fulfill({ status: 500, json: {} }),
  );
  await page.goto(paths.courses);
  await expect(page.getByRole('heading', { name: /500/ })).toBeVisible();
  await expect(page.getByRole('navigation')).toBeVisible();
  await page.unroute('**/dashboard-api/courses');
  await page.getByRole('button', { name: 'Thử lại' }).click();
  await expect(
    page.getByRole('link', { name: 'React Fundamentals' }),
  ).toBeVisible();
});
