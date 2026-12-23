export interface LoginActionResult {
  ok: boolean;
  message?: string;
  fieldErrors?: Partial<Record<'email' | 'password', string>>;
}

export interface DemoAccount {
  role: 'admin' | 'operations' | 'viewer';
  label: string;
  email: string;
  password: string;
}
