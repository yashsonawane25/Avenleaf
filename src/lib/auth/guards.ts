import { redirect } from 'next/navigation';
import type { AuthenticatorAssuranceLevels, User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import type { Database } from '@/types/database';

export type AppRole = Database['public']['Enums']['app_role'];
export type AppPermission = Database['public']['Enums']['app_permission'];

export class AuthError extends Error {
  public readonly statusCode: number;

  public constructor(message: string, statusCode: number) {
    super(message);
    this.name = 'AuthError';
    this.statusCode = statusCode;
  }
}

export interface StaffSession {
  user: User;
  roles: AppRole[];
  permissions: AppPermission[];
  currentAal: AuthenticatorAssuranceLevels | null;
  hasVerifiedTotp: boolean;
}

export async function getOptionalUser(): Promise<User | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) return null;
  return data.user;
}

export async function requireAuthenticatedUser(nextPath?: string): Promise<User> {
  const user = await getOptionalUser();
  if (!user) {
    if (nextPath) {
      redirect(`/login?next=${encodeURIComponent(nextPath)}`);
    }
    throw new AuthError('Authentication required', 401);
  }
  return user;
}

export async function requireVerifiedCustomer(nextPath?: string): Promise<User> {
  const user = await requireAuthenticatedUser(nextPath);
  if (!user.email_confirmed_at) {
    if (nextPath) {
      redirect('/verify-email');
    }
    throw new AuthError('Verified email address required', 403);
  }
  return user;
}

export async function getUserRolesAndPermissions(userId: string): Promise<{
  roles: AppRole[];
  permissions: AppPermission[];
}> {
  const supabase = await createClient();
  const { data: roleRows } = await supabase.from('user_roles').select('role').eq('user_id', userId);

  const roles = (roleRows ?? []).map((row) => row.role);
  if (roles.length === 0) {
    return { roles: [], permissions: [] };
  }

  const { data: permRows } = await supabase
    .from('role_permissions')
    .select('permission')
    .in('role', roles);

  const permissions = Array.from(new Set((permRows ?? []).map((row) => row.permission)));
  return { roles, permissions };
}

export async function getStaffSessionContext(): Promise<StaffSession | null> {
  const user = await getOptionalUser();
  if (!user?.email_confirmed_at) return null;

  const { roles, permissions } = await getUserRolesAndPermissions(user.id);
  const isStaff = roles.includes('admin') || roles.includes('editor');
  if (!isStaff) return null;

  const supabase = await createClient();
  const [{ data: aalData }, { data: factorsData }] = await Promise.all([
    supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
    supabase.auth.mfa.listFactors(),
  ]);

  const hasVerifiedTotp = (factorsData?.totp.length ?? 0) > 0;

  return {
    user,
    roles,
    permissions,
    currentAal: aalData?.currentLevel ?? null,
    hasVerifiedTotp,
  };
}

export async function requireStaffPage(
  requiredPermission?: AppPermission,
  options: { allowBeforeMfaSetup?: boolean } = {},
): Promise<StaffSession> {
  const session = await getStaffSessionContext();
  if (!session) {
    redirect('/admin/login');
  }

  if (requiredPermission && !session.permissions.includes(requiredPermission)) {
    redirect('/unauthorized');
  }

  if (!options.allowBeforeMfaSetup && session.currentAal !== 'aal2') {
    redirect('/admin/security?stepUp=1');
  }

  return session;
}

export async function requireStaffApi(requiredPermission?: AppPermission): Promise<StaffSession> {
  const session = await getStaffSessionContext();
  if (!session) {
    throw new AuthError('Staff authentication required', 401);
  }
  if (session.currentAal !== 'aal2') {
    throw new AuthError('Two-factor authentication (aal2) required', 403);
  }
  if (requiredPermission && !session.permissions.includes(requiredPermission)) {
    throw new AuthError(`Missing permission: ${requiredPermission}`, 403);
  }
  return session;
}
