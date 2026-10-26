import { Router, type Request, type Response } from "express";
import {
  acceptInvite,
  authenticate,
  hashPassword,
  needsOrganizationSetup,
  previewInvite,
  registerFounder,
  requestPasswordReset,
  resetPassword,
  signUserToken,
  tokenCookieName,
} from "../services/auth.js";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";
import { updateItem } from "../services/data.js";

const router = Router();

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
}

function sendSession(res: Response, user: NonNullable<Awaited<ReturnType<typeof authenticate>>>) {
  const token = signUserToken(user);
  res.cookie(tokenCookieName(), token, cookieOptions());
  return res.json({ user, token });
}

router.get("/setup-status", async (_req, res) => {
  res.json({ needsSetup: await needsOrganizationSetup() });
});

router.post("/setup", async (req: Request, res: Response) => {
  try {
    const user = await registerFounder({
      name: String(req.body?.name || ""),
      email: String(req.body?.email || ""),
      password: String(req.body?.password || ""),
      organizationName: String(req.body?.organizationName || ""),
      phone: String(req.body?.phone || ""),
      address: String(req.body?.address || ""),
    });
    return sendSession(res, user);
  } catch (err) {
    const status = (err as Error & { status?: number }).status || 400;
    res.status(status).json({ error: (err as Error).message });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const email = String(req.body?.email || "");
    const password = String(req.body?.password || "");
    const user = await authenticate(email, password);
    if (!user) return res.status(401).json({ error: "Invalid email or password" });
    return sendSession(res, user);
  } catch (err) {
    const status = (err as Error & { status?: number }).status;
    if (status === 403) return res.status(403).json({ error: (err as Error).message });
    res.status(500).json({ error: (err as Error).message });
  }
});

router.post("/logout", (_req, res) => {
  res.clearCookie(tokenCookieName(), { path: "/" });
  res.json({ ok: true });
});

router.get("/me", requireAuth, (req: AuthedRequest, res) => {
  res.json({ user: req.user });
});

router.post("/forgot", async (req, res) => {
  try {
    await requestPasswordReset(String(req.body?.email || ""));
    res.json({
      ok: true,
      message: "If this email has an account, we sent a link to continue.",
    });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

router.post("/reset", async (req, res) => {
  try {
    const user = await resetPassword(String(req.body?.token || ""), String(req.body?.password || ""));
    return sendSession(res, user);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

router.get("/invite", async (req, res) => {
  const preview = await previewInvite(String(req.query.token || ""));
  if (!preview) return res.status(400).json({ error: "This onboarding link is invalid or has expired" });
  res.json(preview);
});

router.post("/invite", async (req, res) => {
  try {
    const user = await acceptInvite({
      token: String(req.body?.token || ""),
      password: String(req.body?.password || ""),
      phone: String(req.body?.phone || ""),
      documentDataUrl: String(req.body?.documentDataUrl || ""),
      documentName: String(req.body?.documentName || ""),
    });
    return sendSession(res, user);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

router.post("/password", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const current = String(req.body?.currentPassword || "");
    const next = String(req.body?.newPassword || "");
    if (next.length < 8) return res.status(400).json({ error: "New password must be at least 8 characters" });
    const email = req.user?.email || "";
    const ok = await authenticate(email, current);
    if (!ok) return res.status(401).json({ error: "Current password is incorrect" });
    await updateItem("users", req.user!.id, { passwordHash: await hashPassword(next) });
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

export default router;
