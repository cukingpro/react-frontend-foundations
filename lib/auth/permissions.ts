export const ROLES = ['admin', 'operations', 'viewer'] as const;

export type Role = (typeof ROLES)[number];

export const PERMISSIONS = [
  'flight:read',
  'flight:create',
  'flight:update',
  'flight:delete',
  'flight:status',
  'flight:export',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: [
    'flight:read',
    'flight:create',
    'flight:update',
    'flight:delete',
    'flight:status',
    'flight:export',
  ],
  operations: [
    'flight:read',
    'flight:create',
    'flight:update',
    'flight:status',
    'flight:export',
  ],
  viewer: ['flight:read'],
};

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}

export function can(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function roleLabel(role: Role): string {
  switch (role) {
    case 'admin':
      return 'Administrator';
    case 'operations':
      return 'Operations';
    case 'viewer':
      return 'Viewer';
  }
}
