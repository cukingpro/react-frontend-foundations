import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { router } from './router/router';
import { queryClient } from './services/queryClient';
import { AuthProvider } from './auth/AuthProvider';

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider
          router={router}
          fallbackElement={<p role="status">Đang tải trang…</p>}
        />
      </AuthProvider>
    </QueryClientProvider>
  );
}
