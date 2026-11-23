import { Form, useActionData, useNavigation } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import type { DashboardCourse } from './coursesApi';
import { courseStatuses } from './courseStatuses';
import type { CourseActionResult } from './courseRoutes';

export function DashboardCourseForm({ course }: { course?: DashboardCourse }) {
  const result = useActionData() as CourseActionResult | undefined;
  const navigation = useNavigation();
  const saving = navigation.formData?.get('intent') === 'save';
  const fields = [
    { name: 'title', label: 'Tên khóa học', type: 'text' },
    { name: 'price', label: 'Giá', type: 'number' },
    { name: 'startDate', label: 'Ngày bắt đầu', type: 'date' },
    { name: 'endDate', label: 'Ngày kết thúc', type: 'date' },
  ] as const;
  const errorFor = (key: string) => result?.fieldErrors?.[key];
  return (
    <Form method="post" className="course-editor" noValidate>
      <input type="hidden" name="intent" value="save" />
      {result?.message && <p role="alert">{result.message}</p>}
      {fields.map(({ name, label, type }) => (
        <label key={name}>
          {label}
          <input
            name={name}
            type={type}
            step={type === 'number' ? 'any' : undefined}
            defaultValue={course?.[name] ?? (name === 'price' ? 0 : '')}
            aria-invalid={!!errorFor(name)}
            aria-describedby={errorFor(name) ? `${name}-error` : undefined}
          />
          {errorFor(name) && (
            <span role="alert" id={`${name}-error`}>
              {errorFor(name)}
            </span>
          )}
        </label>
      ))}
      <label>
        Trạng thái
        <select
          name="status"
          defaultValue={course?.status ?? 'draft'}
          aria-invalid={!!errorFor('status')}
          aria-describedby={errorFor('status') ? 'status-error' : undefined}
        >
          {courseStatuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
        {errorFor('status') && (
          <span role="alert" id="status-error">
            {errorFor('status')}
          </span>
        )}
      </label>
      <label>
        Mô tả
        <textarea
          name="description"
          defaultValue={course?.description}
          aria-invalid={!!errorFor('description')}
          aria-describedby={
            errorFor('description') ? 'description-error' : undefined
          }
        />
        {errorFor('description') && (
          <span role="alert" id="description-error">
            {errorFor('description')}
          </span>
        )}
      </label>
      <Button type="submit" disabled={saving}>
        {saving ? 'Saving...' : 'Lưu khóa học'}
      </Button>
    </Form>
  );
}
