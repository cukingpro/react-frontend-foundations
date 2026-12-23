import { describe, expect, it } from 'vitest';
import { can, isRole, roleLabel, type Role } from './permissions';

describe('can(role, permission)', () => {
  const roles: Role[] = ['admin', 'operations', 'viewer'];

  it('lets admin perform every action', () => {
    expect(can('admin', 'flight:read')).toBe(true);
    expect(can('admin', 'flight:create')).toBe(true);
    expect(can('admin', 'flight:update')).toBe(true);
    expect(can('admin', 'flight:delete')).toBe(true);
    expect(can('admin', 'flight:status')).toBe(true);
    expect(can('admin', 'flight:export')).toBe(true);
  });

  it('lets operations create, edit, change status and export but not delete', () => {
    expect(can('operations', 'flight:read')).toBe(true);
    expect(can('operations', 'flight:create')).toBe(true);
    expect(can('operations', 'flight:update')).toBe(true);
    expect(can('operations', 'flight:status')).toBe(true);
    expect(can('operations', 'flight:export')).toBe(true);
    expect(can('operations', 'flight:delete')).toBe(false);
  });

  it('restricts viewers to read-only access', () => {
    expect(can('viewer', 'flight:read')).toBe(true);
    expect(can('viewer', 'flight:create')).toBe(false);
    expect(can('viewer', 'flight:update')).toBe(false);
    expect(can('viewer', 'flight:delete')).toBe(false);
    expect(can('viewer', 'flight:status')).toBe(false);
    expect(can('viewer', 'flight:export')).toBe(false);
  });

  it('validates role values and labels', () => {
    for (const role of roles) expect(isRole(role)).toBe(true);
    expect(isRole('owner')).toBe(false);
    expect(isRole(null)).toBe(false);
    expect(roleLabel('admin')).toBe('Administrator');
    expect(roleLabel('operations')).toBe('Operations');
    expect(roleLabel('viewer')).toBe('Viewer');
  });
});
