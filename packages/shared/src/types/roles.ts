import { z } from 'zod';

export const UserRoleSchema = z.enum([
  'super_admin',
  'teacher',
  'student',
  'guest'
]);

export type UserRole = z.infer<typeof UserRoleSchema>;

export const AuthUserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email().nullable(),
  displayName: z.string().min(1).max(80),
  role: UserRoleSchema,
  workspaceId: z.string().uuid().nullable(),
  avatarUrl: z.string().url().nullable()
});

export type AuthUser = z.infer<typeof AuthUserSchema>;
