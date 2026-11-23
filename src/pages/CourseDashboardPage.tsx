import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect } from 'react';
import {
  Link,
  useFetcher,
  useSearchParams,
  useLocation,
} from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Can } from '../auth/Can';
import { useCan } from '../auth/useCan';
import {
  courseListOptions,
  type DashboardCourse,
} from '../features/dashboard/coursesApi';
import { courseStatuses } from '../features/dashboard/courseStatuses';
import {
  parseFilters,
  withFilters,
  type CourseFilters,
} from '../features/dashboard/filters';
import { TableSearch } from '../features/dashboard/TableSearch';
import { PublishedDeleteHint } from '../features/dashboard/PublishedDeleteHint';
import { paths } from '../router/paths';

function CourseRow({
  course,
  listSearch,
}: {
  course: DashboardCourse;
  listSearch: string;
}) {
  const fetcher = useFetcher();
  const mayPublish = useCan('course:publish', course);
  const intent = fetcher.formData?.get('intent');
  if (intent === 'delete-row') return null;
  const status =
    intent === 'publish'
      ? 'published'
      : intent === 'unpublish'
        ? 'draft'
        : course.status;
  return (
    <tr aria-busy={fetcher.state !== 'idle'}>
      <th scope="row">
        <Link to={paths.course(course.id)} state={{ listSearch }}>
          {course.title}
        </Link>
      </th>
      <td>{course.instructorName}</td>
      <td>{status}</td>
      <td>{course.price}</td>
      <td>{course.createdAt.slice(0, 10)}</td>
      <td>
        <fetcher.Form
          method="post"
          action={paths.course(course.id)}
          className="row wrap"
        >
          {mayPublish && (
            <Button
              type="submit"
              name="intent"
              value={status === 'published' ? 'unpublish' : 'publish'}
              disabled={fetcher.state !== 'idle'}
            >
              {status === 'published' ? 'Hủy xuất bản' : 'Xuất bản'}
            </Button>
          )}
          <Can
            permission="course:delete"
            resource={{ ...course, status }}
            fallback={
              mayPublish && status === 'published' ? (
                <PublishedDeleteHint />
              ) : null
            }
          >
            <Button
              type="submit"
              name="intent"
              value="delete-row"
              disabled={fetcher.state !== 'idle'}
            >
              Xóa
            </Button>
          </Can>
        </fetcher.Form>
      </td>
    </tr>
  );
}

export function CourseDashboardPage() {
  const [params, setParams] = useSearchParams();
  const { search } = useLocation();
  const filters = parseFilters(params);
  const query = useQuery(courseListOptions(filters));
  const actualPage =
    query.data && !query.isPlaceholderData
      ? Math.min(filters.page, query.data.totalPages)
      : filters.page;
  useEffect(() => {
    if (actualPage !== filters.page) {
      setParams((current) => withFilters(current, { page: actualPage }), {
        replace: true,
      });
    }
  }, [actualPage, filters.page, setParams]);
  const setSearch = useCallback(
    (q: string) => {
      setParams((current) => withFilters(current, { q }), { replace: true });
    },
    [setParams],
  );
  if (query.error) throw query.error;
  const pending = query.isPlaceholderData || actualPage !== filters.page;
  const totalPages = query.data?.totalPages ?? 1;
  const pages = [
    ...new Set([1, actualPage - 1, actualPage, actualPage + 1, totalPages]),
  ]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);
  const listUrl = (changes: Partial<CourseFilters>) => ({
    pathname: paths.courses,
    search: withFilters(params, changes).toString(),
  });
  const sortHeader = (sort: CourseFilters['sort'], title: string) => (
    <th
      scope="col"
      aria-sort={
        filters.sort === sort
          ? filters.order === 'asc'
            ? 'ascending'
            : 'descending'
          : undefined
      }
    >
      <Link
        to={listUrl({
          sort,
          order:
            filters.sort === sort && filters.order === 'asc' ? 'desc' : 'asc',
        })}
      >
        {title}
        {filters.sort === sort && (filters.order === 'asc' ? ' ↑' : ' ↓')}
      </Link>
    </th>
  );
  return (
    <section>
      <div className="page-heading">
        <h1>Thư viện khóa học</h1>
        <Can permission="course:create">
          <Link to={paths.newCourse}>Thêm khóa học</Link>
        </Can>
      </div>
      <div className="row wrap table-filters">
        <TableSearch query={filters.q} onSearch={setSearch} />
        <label>
          Trạng thái
          <select
            value={filters.status}
            onChange={(event) => {
              const status = event.target.value;
              if (
                status === 'all' ||
                courseStatuses.some((option) => option === status)
              ) {
                setParams((current) =>
                  withFilters(current, {
                    status: status as CourseFilters['status'],
                  }),
                );
              }
            }}
          >
            <option value="all">Tất cả</option>
            {courseStatuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
      </div>
      {(pending || !query.data) && <p role="status">Đang tải khóa học…</p>}
      <div
        className="dashboard-table"
        aria-busy={pending || !query.data}
        data-pending={pending}
      >
        <table>
          <thead>
            <tr>
              {sortHeader('title', 'Tên khóa học')}
              <th scope="col">Giảng viên</th>
              <th scope="col">Trạng thái</th>
              {sortHeader('price', 'Giá')}
              {sortHeader('createdAt', 'Ngày tạo')}
              <th scope="col">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {query.data?.items.map((course) => (
              <CourseRow key={course.id} course={course} listSearch={search} />
            ))}
          </tbody>
        </table>
      </div>
      {query.data && !query.data.items.length && !pending && (
        <p>Không tìm thấy khóa học.</p>
      )}
      {totalPages > 1 && (
        <nav aria-label="Phân trang" className="row wrap">
          {pages.map((page) => (
            <Link
              key={page}
              to={listUrl({ page })}
              aria-current={page === actualPage ? 'page' : undefined}
            >
              Trang {page}
            </Link>
          ))}
        </nav>
      )}
    </section>
  );
}
