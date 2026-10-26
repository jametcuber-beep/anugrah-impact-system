import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";
import jwt from "jsonwebtoken";
import { createItem, getItem, getMemoryOrg, listItems, updateItem } from "./data.js";
import { dbConnected } from "../config/db.js";
import { Organization } from "../models/index.js";
import { brandedEmail } from "./emailTemplate.js";
import { mailConfigured, sendMail } from "./mail.js";
import { persistDataUrl } from "./storage.js";
import { ROLES, type AuthUser, type Role } from "../types.js";

const SALT_ROUNDS = 10;
const COOKIE = "anugrah_token";

export function jwtSecret() {
  return process.env.JWT_SECRET || "anugrah-dev-secret-change-me";
}

function todayLabel(d = new Date()) {
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function tokenCookieName() {
  return COOKIE;
}

export async function hashPassword(plain: string) {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function verifyPassword(plain: string, hash: string) {
  return bcrypt.compare(plain, hash);
}

export function signUserToken(user: AuthUser) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      initials: user.initials,
      partnerName: user.partnerName || "",
    },
    jwtSecret(),
    { expiresIn: "7d" }
  );
}

export function readUserToken(token: string): AuthUser | null {
  try {
    const payload = jwt.verify(token, jwtSecret()) as jwt.JwtPayload;
    return {
      id: String(payload.sub || ""),
      email: String(payload.email || ""),
      name: String(payload.name || ""),
      role: (payload.role as Role) || "Admin Staff",
      initials: String(payload.initials || "NA"),
      partnerName: String(payload.partnerName || "") || undefined,
    };
  } catch {
    return null;
  }
}

function toAuthUser(row: Record<string, unknown>): AuthUser {
  return {
    id: String(row.id),
    email: String(row.email || ""),
    name: String(row.name || ""),
    role: (row.role as Role) || "Admin Staff",
    initials: String(row.initials || "NA"),
    partnerName: row.partnerName ? String(row.partnerName) : undefined,
    status: row.status ? String(row.status) : "Active",
  };
}

export function isAccountActive(status?: unknown) {
  return String(status || "Active") === "Active";
}

export async function findUserByEmail(email: string) {
  const users = await listItems("users");
  return users.find((u) => String(u.email).toLowerCase() === email.trim().toLowerCase()) || null;
}

export async function authenticate(email: string, password: string): Promise<AuthUser | null> {
  const row = await findUserByEmail(email);
  if (!row) return null;
  if (!isAccountActive(row.status) && String(row.status) !== "Invited") {
    const err = new Error("This account is inactive");
    (err as Error & { status: number }).status = 403;
    throw err;
  }
  if (String(row.status) === "Invited" || !row.passwordHash) {
    const err = new Error("Finish onboarding from the email we sent before signing in");
    (err as Error & { status: number }).status = 403;
    throw err;
  }
  const hash = String(row.passwordHash || "");
  if (!hash) return null;
  const ok = await verifyPassword(password, hash);
  if (!ok) return null;
  const user = toAuthUser(row);
  await updateItem("users", user.id, { lastLogin: todayLabel() });
  return user;
}

const DEMO_EMAILS = new Set([
  "admin@anugrah.org",
  "programs@anugrah.org",
  "finance@anugrah.org",
  "partner@abcfoundation.org",
]);

export function appBaseUrl() {
  return (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/$/, "");
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function newToken(hours: number) {
  const token = randomBytes(32).toString("hex");
  return {
    token,
    hash: hashToken(token),
    expires: new Date(Date.now() + hours * 60 * 60 * 1000).toISOString(),
  };
}

export function onboardingRequirement(role: string) {
  switch (role) {
    case "Admin Staff":
      return {
        required: true,
        label: "Staff ID",
        hint: "Upload a photo or PDF of the staff ID.",
      };
    case "Programs Staff":
      return {
        required: true,
        label: "Field assignment letter",
        hint: "Upload the letter that assigns this person to programs work.",
      };
    case "Finance Staff":
      return {
        required: true,
        label: "Finance authorization",
        hint: "Upload the letter that authorizes this person to handle donations and expenses.",
      };
    case "Partner":
      return {
        required: true,
        label: "Partnership agreement",
        hint: "Upload the signed partnership agreement for this organization.",
      };
    default:
      return {
        required: false,
        label: "Appointment letter",
        hint: "Optional. Upload an appointment letter if you have one.",
      };
  }
}

export function initialsFor(name: string) {
  return (
    name
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "NA"
  );
}

export async function needsOrganizationSetup() {
  const users = await listItems("users");
  return !users.some(
    (user) =>
      user.role === "Super Admin" &&
      String(user.status || "Active") === "Active" &&
      Boolean(user.passwordHash) &&
      !DEMO_EMAILS.has(String(user.email || "").toLowerCase())
  );
}

/** Sample logins stay in the ledger history but can no longer sign in. */
export async function retireDemoAccounts() {
  const users = await listItems("users");
  for (const row of users) {
    const email = String(row.email || "").toLowerCase();
    if (!DEMO_EMAILS.has(email)) continue;
    if (row.status === "Inactive" && !row.passwordHash) continue;
    await updateItem("users", row.id, { status: "Inactive", passwordHash: "", onboarded: false });
  }
}

function assertRole(role: string): Role {
  if (!ROLES.includes(role as Role)) throw new Error("Choose a valid role");
  return role as Role;
}

function assertPassword(password: string) {
  if (password.length < 8) throw new Error("Password must be at least 8 characters");
}

async function findByToken(token: string, purpose: "invite" | "reset") {
  const hash = hashToken(token.trim());
  const users = await listItems("users");
  const row = users.find((user) => user.inviteTokenHash === hash && user.tokenPurpose === purpose);
  if (!row) return null;
  const expires = Date.parse(String(row.inviteExpiresAt || ""));
  if (!Number.isFinite(expires) || expires < Date.now()) return null;
  return row;
}

async function saveOrganization(profile: { name: string; email: string; phone?: string; address?: string }) {
  const patch = {
    name: profile.name,
    email: profile.email,
    phone: profile.phone || "",
    address: profile.address || "",
  };
  if (dbConnected()) {
    await Organization.findOneAndUpdate({}, patch, { new: true, upsert: true });
    return;
  }
  Object.assign(getMemoryOrg(), patch);
}

export async function registerFounder(input: {
  name: string;
  email: string;
  password: string;
  organizationName: string;
  phone?: string;
  address?: string;
}) {
  if (!(await needsOrganizationSetup())) {
    const err = new Error("A Super Admin account already exists. Sign in instead.");
    (err as Error & { status: number }).status = 409;
    throw err;
  }
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const organizationName = input.organizationName.trim();
  if (!name || !email || !organizationName) throw new Error("Name, email, and organization name are required");
  assertPassword(input.password);
  if (await findUserByEmail(email)) throw new Error("An account with this email already exists");

  const created = await createItem("users", {
    name,
    email,
    role: "Super Admin",
    status: "Active",
    lastLogin: todayLabel(),
    initials: initialsFor(name),
    passwordHash: await hashPassword(input.password),
    onboarded: true,
    phone: input.phone || "",
  });
  await saveOrganization({
    name: organizationName,
    email,
    phone: input.phone,
    address: input.address,
  });
  return toAuthUser(created);
}

export async function sendAccountEmail(userId: string, purpose: "invite" | "reset") {
  const user = await getItem("users", userId);
  if (!user) throw new Error("Account not found");
  const issued = newToken(purpose === "invite" ? 24 * 7 : 2);
  await updateItem("users", userId, {
    inviteTokenHash: issued.hash,
    inviteExpiresAt: issued.expires,
    tokenPurpose: purpose,
    ...(purpose === "invite" ? { status: "Invited", onboarded: false } : {}),
  });

  const role = String(user.role || "Admin Staff");
  const requirement = onboardingRequirement(role);
  const base = appBaseUrl();
  const link =
    purpose === "invite"
      ? `${base}/welcome?token=${issued.token}`
      : `${base}/reset?token=${issued.token}`;
  const documentLine = requirement.required
    ? `You will also upload your ${requirement.label.toLowerCase()} before the account opens.`
    : "You can add an appointment letter if you have one.";

  const message =
    purpose === "invite"
      ? await brandedEmail({
          heading: "You are invited to Anugrah Impact",
          paragraphs: [
            `Hello ${user.name},`,
            `A Super Admin created your account as <strong>${role}</strong>${user.partnerName ? ` for ${user.partnerName}` : ""}.`,
            `Choose your own password on the next page. ${documentLine}`,
            "This link expires in 7 days.",
          ],
          ctaLabel: "Start onboarding",
          ctaUrl: link,
          footnote: "If you were not expecting this invitation, you can ignore this email.",
        })
      : await brandedEmail({
          heading: "Reset your Anugrah Impact password",
          paragraphs: [
            `Hello ${user.name},`,
            "Use the button below to choose a new password. This link expires in 2 hours.",
          ],
          ctaLabel: "Choose a new password",
          ctaUrl: link,
          footnote: "If you did not ask for a reset, you can ignore this email. Your current password stays the same.",
        });

  if (!mailConfigured()) {
    return { emailed: false, warning: "The account is saved, but email is not configured yet. Add Mailjet or Mailgun in .env, then resend the link." };
  }
  try {
    await sendMail(
      String(user.email),
      purpose === "invite" ? "You are invited to Anugrah Impact" : "Reset your Anugrah Impact password",
      message.html,
      undefined,
      message.images
    );
    return { emailed: true, warning: "" };
  } catch (err) {
    return { emailed: false, warning: (err as Error).message };
  }
}

export async function previewInvite(token: string) {
  const row = await findByToken(token, "invite");
  if (!row) return null;
  const requirement = onboardingRequirement(String(row.role || ""));
  return {
    name: String(row.name || ""),
    email: String(row.email || ""),
    role: String(row.role || ""),
    partnerName: String(row.partnerName || ""),
    documentRequired: requirement.required,
    documentLabel: requirement.label,
    documentHint: requirement.hint,
  };
}

export async function acceptInvite(input: {
  token: string;
  password: string;
  phone?: string;
  documentDataUrl?: string;
  documentName?: string;
}) {
  const row = await findByToken(input.token, "invite");
  if (!row) throw new Error("This onboarding link is invalid or has expired");
  assertPassword(input.password);
  const requirement = onboardingRequirement(String(row.role || ""));
  let documentUrl = "";
  if (input.documentDataUrl) {
    documentUrl = String(await persistDataUrl(input.documentDataUrl, input.documentName || "onboarding-document") || "");
  }
  if (requirement.required && !documentUrl) {
    throw new Error(`Upload your ${requirement.label} to finish onboarding`);
  }
  const updated = await updateItem("users", row.id, {
    passwordHash: await hashPassword(input.password),
    status: "Active",
    onboarded: true,
    phone: input.phone || row.phone || "",
    documentUrl,
    documentName: input.documentName || "",
    inviteTokenHash: "",
    inviteExpiresAt: "",
    tokenPurpose: "",
    lastLogin: todayLabel(),
  });
  if (!updated) throw new Error("Account not found");
  return toAuthUser(updated);
}

export async function requestPasswordReset(email: string) {
  const row = await findUserByEmail(email);
  if (!row || DEMO_EMAILS.has(String(row.email).toLowerCase())) return { ok: true };
  if (String(row.status) === "Invited" || !row.passwordHash) {
    await sendAccountEmail(row.id, "invite");
    return { ok: true };
  }
  if (!isAccountActive(row.status)) return { ok: true };
  await sendAccountEmail(row.id, "reset");
  return { ok: true };
}

export async function resetPassword(token: string, password: string) {
  const row = await findByToken(token, "reset");
  if (!row) throw new Error("This reset link is invalid or has expired");
  if (!isAccountActive(row.status)) throw new Error("This account is inactive");
  assertPassword(password);
  await updateItem("users", row.id, {
    passwordHash: await hashPassword(password),
    inviteTokenHash: "",
    inviteExpiresAt: "",
    tokenPurpose: "",
  });
  return toAuthUser({ ...row, status: row.status });
}

/** Turn the Partners “portal access” checkbox into a real invited account. */
export async function syncPartnerLogin(partner: Record<string, unknown>, enabled: boolean) {
  const email = String(partner.email || "").trim().toLowerCase();
  const name = String(partner.name || "").trim();
  if (!name) return "";
  const users = await listItems("users");
  const byOrg = users.find((user) => String(user.role) === "Partner" && String(user.partnerName) === name);
  const byEmail = email ? users.find((user) => String(user.email).toLowerCase() === email) : null;
  const existing = byOrg || byEmail;

  if (!enabled) {
    if (existing && String(existing.role) === "Partner") {
      await updateItem("users", existing.id, { status: "Inactive" });
      return "Portal sign-in is turned off. Their old sessions stop on the next request.";
    }
    return "";
  }

  if (!email) throw new Error("Add an email before enabling portal access");
  if (existing && String(existing.role) !== "Partner") {
    throw new Error("That email already belongs to a staff account. Use a different address for the portal.");
  }
  if (existing && String(existing.status) === "Active" && existing.passwordHash) {
    await updateItem("users", existing.id, { partnerName: name, email, status: "Active" });
    return "This partner can already sign in.";
  }
  if (existing && String(existing.status) === "Invited") {
    return "An onboarding email is already waiting. Resend it from Team if they did not receive it.";
  }

  let id = existing?.id || "";
  if (!existing) {
    const created = await createItem("users", {
      name: String(partner.subName || name),
      email,
      role: "Partner",
      partnerName: name,
      status: "Invited",
      onboarded: false,
      lastLogin: "—",
      initials: initialsFor(String(partner.subName || name)),
    });
    id = created.id;
  } else {
    await updateItem("users", existing.id, {
      name: String(partner.subName || existing.name || name),
      email,
      role: "Partner",
      partnerName: name,
      status: "Invited",
    });
  }
  const mail = await sendAccountEmail(id, "invite");
  if (mail.warning) return mail.warning;
  return `Onboarding email sent to ${email}. They choose their own password.`;
}
