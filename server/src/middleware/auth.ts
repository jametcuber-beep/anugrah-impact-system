import type { Request, Response, NextFunction } from "express";
import type { AuthUser, Role } from "../types.js";
import { canWriteFinance, canWritePrograms, isSuperAdmin } from "../types.js";
import { getItem } from "../services/data.js";
import { isAccountActive, readUserToken, tokenCookieName } from "../services/auth.js";

export type AuthedRequest = Request & { user?: AuthUser };

function tokenFrom(req: Request) {
  const cookie = (req as Request & { cookies?: Record<string, string> }).cookies?.[tokenCookieName()];
  if (cookie) return cookie;
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.slice(7);
  return "";
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const user = tokenFrom(req) ? readUserToken(tokenFrom(req)) : null;
  if (!user?.id) {
    return res.status(401).json({ error: "Please sign in" });
  }
  void getItem("users", user.id)
    .then((row) => {
      if (!row || !isAccountActive(row.status)) {
        return res.status(401).json({ error: "This account is inactive" });
      }
      const role = String(row.role || user.role) as Role;
      req.user = {
        id: String(row.id),
        email: String(row.email || user.email),
        name: String(row.name || user.name),
        role,
        initials: String(row.initials || user.initials),
        partnerName: String(row.partnerName || ""),
        status: String(row.status || "Active"),
      };
      next();
    })
    .catch(next);
}

export function requireRole(...roles: Role[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: "Please sign in" });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "You do not have access to this area" });
    }
    next();
  };
}

export function requireSuperAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!isSuperAdmin(req.user)) {
    return res.status(403).json({ error: "Only Super Admin can do this" });
  }
  next();
}

export function forbidPartnerWrites(req: AuthedRequest, res: Response, next: NextFunction) {
  if (req.user?.role === "Partner" && req.method !== "GET" && req.method !== "HEAD") {
    return res.status(403).json({ error: "Partner portal is read-only" });
  }
  next();
}

/** GET is open to any signed-in user (Partner lists are scoped). Writes are department-specific. */
export function requireProgramWrite(req: AuthedRequest, res: Response, next: NextFunction) {
  if (req.method === "GET" || req.method === "HEAD") return next();
  if (canWritePrograms(req.user)) return next();
  return res.status(403).json({ error: "Only programs staff can change this" });
}

export function requireFinanceWrite(req: AuthedRequest, res: Response, next: NextFunction) {
  if (req.method === "GET" || req.method === "HEAD") return next();
  if (canWriteFinance(req.user)) return next();
  return res.status(403).json({ error: "Only finance staff can change this" });
}
