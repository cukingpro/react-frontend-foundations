import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../auth/authContext';
import { getSafeRedirect } from '../auth/redirects';
import { Button } from '../components/ui/Button';

const schema = z.object({
  email: z.email('Nhập địa chỉ email hợp lệ.'),
  password: z.string().min(1, 'Nhập mật khẩu.'),
});

export function LoginPage() {
  const { state, login } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const destination = getSafeRedirect(params.get('redirectTo'));
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
  });
  if (state.status === 'loading')
    return <p role="status">Đang khôi phục phiên…</p>;
  if (state.status === 'authenticated')
    return <Navigate to={destination} replace />;
  return (
    <section>
      <h1>Đăng nhập</h1>
      {state.message && <p role="status">{state.message}</p>}
      <form
        className="course-editor"
        noValidate
        onSubmit={handleSubmit(async (credentials) => {
          try {
            await login(credentials);
            void navigate(destination, { replace: true });
          } catch {
            setError('root', { message: 'Invalid email or password' });
          }
        })}
      >
        <label>
          Email
          <input
            {...register('email')}
            type="email"
            autoComplete="username"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
          />
          {errors.email && (
            <span id="login-email-error" role="alert">
              {errors.email.message}
            </span>
          )}
        </label>
        <label>
          Mật khẩu
          <input
            {...register('password')}
            type="password"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            aria-describedby={
              errors.password ? 'login-password-error' : undefined
            }
          />
          {errors.password && (
            <span id="login-password-error" role="alert">
              {errors.password.message}
            </span>
          )}
        </label>
        {errors.root && <p role="alert">{errors.root.message}</p>}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </Button>
      </form>
    </section>
  );
}
