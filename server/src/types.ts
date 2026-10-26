export const ROLES = ["Super Admin", "Admin Staff", "Programs Staff", "Finance Staff", "Partner"] as const;
export type Role = (typeof ROLES)[number];

export const PROGRAM_WRITE_ROLES: Role[] = ["Super Admin", "Admin Staff", "Programs Staff"];
export const FINANCE_WRITE_ROLES: Role[] = ["Super Admin", "Admin Staff", "Finance Staff"];
export const STAFF_ROLES: Role[] = ["Super Admin", "Admin Staff", "Programs Staff", "Finance Staff"];

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  initials: string;
  partnerName?: string;
  status?: string;
};

export function isPartner(user?: AuthUser | null) {
  return user?.role === "Partner";
}

export function isSuperAdmin(user?: AuthUser | null) {
  return user?.role === "Super Admin";
}

export function isStaff(user?: AuthUser | null) {
  return Boolean(user && user.role !== "Partner");
}

export function canWritePrograms(user?: AuthUser | null) {
  return Boolean(user && PROGRAM_WRITE_ROLES.includes(user.role));
}

export function canWriteFinance(user?: AuthUser | null) {
  return Boolean(user && FINANCE_WRITE_ROLES.includes(user.role));
}

const PRIVATE_USER_FIELDS = [
  "passwordHash",
  "password",
  "inviteTokenHash",
  "inviteExpiresAt",
  "tokenPurpose",
] as const;

export function publicRecord<T extends Record<string, unknown>>(row: T) {
  const rest = { ...row };
  for (const field of PRIVATE_USER_FIELDS) delete rest[field];
  return rest;
}
