import {
  redirect,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
  type ShouldRevalidateFunction,
} from 'react-router-dom';
import { ApiError } from '../../services/dashboardApi';
import { queryClient } from '../../services/queryClient';
import { setToast } from '../../components/ui/toastStore';
import { isCourseId, paths } from '../../router/paths';
import {
  courseKeys,
  courseListOptions,
  courseOptions,
  courseSchema,
  deleteCourse,
  saveCourse,
  setPublished,
} from './coursesApi';
import { parseFilters } from './filters';

export function toRouteError(error: unknown): never {
  if (error instanceof ApiError)
    throw new Response(null, { status: error.status });
  throw error;
}

function requireId(id: string | undefined) {
  if (!isCourseId(id)) throw new Response(null, { status: 404 });
  return id;
}

export async function courseListLoader({ request }: LoaderFunctionArgs) {
  try {
    const filters = parseFilters(new URL(request.url).searchParams);
    await queryClient.ensureQueryData(
      courseListOptions(filters, request.signal),
    );
    return null;
  } catch (error) {
    toRouteError(error);
  }
}

// Once the table is mounted, let Query keep its previous rows during URL changes.
export const shouldRevalidateCourseList: ShouldRevalidateFunction = ({
  currentUrl,
  nextUrl,
  formMethod,
  defaultShouldRevalidate,
}) => {
  if (
    (!formMethod || formMethod.toUpperCase() === 'GET') &&
    currentUrl.pathname === nextUrl.pathname &&
    currentUrl.search !== nextUrl.search
  )
    return false;
  return defaultShouldRevalidate;
};

export async function courseLoader({ params, request }: LoaderFunctionArgs) {
  const id = requireId(params.courseId);
  try {
    return await queryClient.ensureQueryData(courseOptions(id, request.signal));
  } catch (error) {
    toRouteError(error);
  }
}

export interface CourseActionResult {
  fieldErrors?: Partial<Record<string, string>>;
  message?: string;
}

export async function courseAction({
  request,
  params,
}: ActionFunctionArgs): Promise<Response | CourseActionResult | null> {
  const formData = await request.formData();
  const intent = formData.get('intent');
  const signal = request.signal;
  try {
    switch (intent) {
      case 'save': {
        const id =
          params.courseId === undefined
            ? undefined
            : requireId(params.courseId);
        const result = courseSchema.safeParse(Object.fromEntries(formData));
        if (!result.success) {
          const errors = result.error.flatten().fieldErrors;
          return {
            fieldErrors: Object.fromEntries(
              Object.entries(errors).map(([key, messages]) => [
                key,
                messages[0],
              ]),
            ),
          };
        }
        const course = await saveCourse(result.data, signal, id);
        queryClient.setQueryData(courseKeys.detail(course.id), course);
        await queryClient.invalidateQueries({ queryKey: courseKeys.lists });
        return redirect(paths.course(course.id));
      }
      case 'publish':
      case 'unpublish': {
        const id = requireId(params.courseId);
        const course = await setPublished(id, intent === 'publish', signal);
        queryClient.setQueryData(courseKeys.detail(id), course);
        await queryClient.invalidateQueries({ queryKey: courseKeys.lists });
        return null;
      }
      case 'delete':
      case 'delete-row': {
        const id = requireId(params.courseId);
        await deleteCourse(id, signal);
        queryClient.removeQueries({
          queryKey: courseKeys.detail(id),
          exact: true,
        });
        await queryClient.invalidateQueries({ queryKey: courseKeys.lists });
        return intent === 'delete' ? redirect(paths.courses) : null;
      }
      default:
        throw new Response(null, { status: 400 });
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) {
      setToast(
        'Máy chủ từ chối thao tác: bạn không có quyền hoặc khóa học đang được xuất bản.',
      );
      return null;
    }
    if (error instanceof ApiError && error.status === 422)
      return { fieldErrors: error.fieldErrors, message: error.message };
    toRouteError(error);
  }
}
