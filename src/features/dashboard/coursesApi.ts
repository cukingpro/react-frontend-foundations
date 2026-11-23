import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { z } from 'zod';
import { apiRequest } from '../../services/dashboardApi';

import { courseStatuses } from './courseStatuses';
import { serializeFilters, type CourseFilters } from './filters';

export const courseSchema = z
  .object({
    title: z.string().trim().min(3, 'Tên cần ít nhất 3 ký tự.').max(120),
    description: z.string().max(500, 'Mô tả tối đa 500 ký tự.'),
    status: z.enum(courseStatuses),
    price: z
      .string()
      .trim()
      .min(1, 'Nhập giá khóa học.')
      .pipe(z.coerce.number<string>().finite().min(0)),
    startDate: z.iso.date('Nhập ngày bắt đầu hợp lệ.'),
    endDate: z.iso.date('Nhập ngày kết thúc hợp lệ.'),
  })
  .refine((course) => course.endDate > course.startDate, {
    path: ['endDate'],
    message: 'Ngày kết thúc phải sau ngày bắt đầu.',
  });

export type CourseInput = z.output<typeof courseSchema>;
export type DashboardCourse = CourseInput & {
  id: string;
  instructorId: string;
  instructorName: string;
  createdAt: string;
};

export interface CoursePage {
  items: DashboardCourse[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const coursesEndpoint = '/courses';
const courseEndpoint = (id: string) =>
  `${coursesEndpoint}/${encodeURIComponent(id)}`;

function withSignal(query: AbortSignal, request?: AbortSignal) {
  return request ? AbortSignal.any([query, request]) : query;
}

export const courseKeys = {
  all: ['dashboard-courses'] as const,
  lists: ['dashboard-courses', 'list'] as const,
  detail: (id: string) => ['dashboard-courses', 'detail', id] as const,
};

export const courseListOptions = (
  filters: CourseFilters,
  request?: AbortSignal,
) =>
  queryOptions({
    queryKey: [...courseKeys.lists, filters],
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) => {
      const search = serializeFilters(filters).toString();
      return apiRequest<CoursePage>(
        search ? `${coursesEndpoint}?${search}` : coursesEndpoint,
        {
          signal: withSignal(signal, request),
        },
      );
    },
  });

export const courseOptions = (id: string, request?: AbortSignal) =>
  queryOptions({
    queryKey: courseKeys.detail(id),
    queryFn: ({ signal }) =>
      apiRequest<DashboardCourse>(courseEndpoint(id), {
        signal: withSignal(signal, request),
      }),
  });

export function saveCourse(
  input: CourseInput,
  signal: AbortSignal,
  id?: string,
) {
  return apiRequest<DashboardCourse>(
    id ? courseEndpoint(id) : coursesEndpoint,
    {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(input),
      signal,
    },
  );
}

export function deleteCourse(id: string, signal: AbortSignal) {
  return apiRequest<void>(courseEndpoint(id), { method: 'DELETE', signal });
}

export function setPublished(
  id: string,
  publish: boolean,
  signal: AbortSignal,
) {
  return apiRequest<DashboardCourse>(
    `${courseEndpoint(id)}/${publish ? 'publish' : 'unpublish'}`,
    { method: 'POST', signal },
  );
}
