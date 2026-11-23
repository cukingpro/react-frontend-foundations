import { z } from 'zod';
import { courseStatuses } from './courseStatuses';

export const sortFields = ['createdAt', 'title', 'price'] as const;
const defaults = {
  q: '',
  status: 'all',
  sort: 'createdAt',
  order: 'desc',
  page: 1,
} as const;
const filterSchema = z.object({
  q: z.string().trim().catch(defaults.q),
  status: z.enum(['all', ...courseStatuses]).catch(defaults.status),
  sort: z.enum(sortFields).catch(defaults.sort),
  order: z.enum(['asc', 'desc']).catch(defaults.order),
  page: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.number().int().min(1))
    .catch(defaults.page),
});

export type CourseFilters = z.output<typeof filterSchema>;
const keys = Object.keys(defaults) as (keyof CourseFilters)[];

export function parseFilters(params: URLSearchParams): CourseFilters {
  return filterSchema.parse(
    Object.fromEntries(keys.map((key) => [key, params.get(key)])),
  );
}

export function serializeFilters(
  filters: CourseFilters,
  current = new URLSearchParams(),
) {
  const params = new URLSearchParams(current);
  for (const key of keys) {
    params.delete(key);
    if (filters[key] !== defaults[key]) params.set(key, String(filters[key]));
  }
  return params;
}

export function withFilters(
  params: URLSearchParams,
  changes: Partial<CourseFilters>,
) {
  return serializeFilters(
    {
      ...parseFilters(params),
      ...changes,
      page: changes.page ?? 1,
    },
    params,
  );
}
