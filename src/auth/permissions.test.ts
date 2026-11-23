import { describe, expect, it } from 'vitest';
import { can, type Permission } from './permissions';

const admin = { id: 'u1', role: 'admin' } as const;
const instructor = { id: 'u2', role: 'instructor' } as const;
const student = { id: 'u4', role: 'student' } as const;
const ownDraft = { instructorId: 'u2', status: 'draft' } as const;
const otherDraft = { instructorId: 'u3', status: 'draft' } as const;
const ownPublished = { ...ownDraft, status: 'published' } as const;

describe('can', () => {
  it('requires a user and grants user management only to admins', () => {
    expect(can(null, 'course:create')).toBe(false);
    expect(can(admin, 'user:manage')).toBe(true);
    expect(can(instructor, 'user:manage')).toBe(false);
    expect(can(student, 'user:manage')).toBe(false);
  });

  it('lets instructors create and mutate only courses they own', () => {
    expect(can(instructor, 'course:create')).toBe(true);
    const mutations = [
      'course:update',
      'course:delete',
      'course:publish',
    ] as const;
    for (const permission of mutations) {
      expect(can(instructor, permission, ownDraft)).toBe(true);
      expect(can(instructor, permission, otherDraft)).toBe(false);
      expect(can(instructor, permission)).toBe(false);
      expect(can(admin, permission, otherDraft)).toBe(true);
    }
  });

  it('does not let anyone delete a published course', () => {
    expect(can(admin, 'course:delete', ownPublished)).toBe(false);
    expect(can(instructor, 'course:delete', ownPublished)).toBe(false);
    expect(can(instructor, 'course:publish', ownPublished)).toBe(true);
  });

  it('gives students no mutation grants, even for a resource they own', () => {
    const permissions: Permission[] = [
      'course:create',
      'course:update',
      'course:delete',
      'course:publish',
    ];
    for (const permission of permissions) {
      expect(
        can(student, permission, { ...ownDraft, instructorId: student.id }),
      ).toBe(false);
    }
  });
});
