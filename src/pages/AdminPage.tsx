import { useQuery } from '@tanstack/react-query';
import { adminUsersOptions } from '../features/dashboard/adminApi';

export default function AdminPage() {
  const query = useQuery(adminUsersOptions());
  if (query.error) throw query.error;
  return (
    <section>
      <h1>Quản trị</h1>
      {!query.data && <p role="status">Đang tải người dùng…</p>}
      {query.data && (
        <ul>
          {query.data.map((user) => (
            <li key={user.id}>
              {user.name} · {user.email} · {user.role}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
