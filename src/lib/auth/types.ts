export type AdminRole = "super_admin" | "content_editor";

export interface AdminRecord {
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  active: boolean;
  updatedAt: Date;
  updatedBy: string | null;
}

export interface AuthenticatedAdmin {
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
}

export class AuthError extends Error {
  readonly status: 401 | 403 | 503;

  constructor(status: 401 | 403 | 503, message: string) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

export function hasRequiredRole(
  actual: AdminRole,
  required?: AdminRole
): boolean {
  if (!required) return true;
  if (actual === "super_admin") return true;
  return actual === required;
}
