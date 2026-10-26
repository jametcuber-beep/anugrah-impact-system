import { Router, type Request, type Response } from "express";
import {
  createItem,
  deleteItem,
  getItem,
  listItems,
  updateItem,
  assignRecordIdentity,
  withRevision,
  type ListKey,
  type RecordItem,
} from "../services/data.js";
import { compileReport, getOrg, recalculateDerived, todayLabel } from "../services/business.js";
import { paginate, scopedList } from "../services/access.js";
import { findUserByEmail, initialsFor, sendAccountEmail, syncPartnerLogin } from "../services/auth.js";
import { sendMail, mailConfigured } from "../services/mail.js";
import { buildTextPdf } from "../services/pdf.js";
import { persistDataUrl } from "../services/storage.js";
import { publicRecord } from "../types.js";
import type { AuthedRequest } from "../middleware/auth.js";

function sendError(res: Response, err: unknown, status = 400) {
  res.status(status).json({ error: (err as Error).message });
}

function paramId(req: Request) {
  const id = req.params.id;
  return String(Array.isArray(id) ? id[0] : id || "");
}

async function prepareBody(key: ListKey, body: Record<string, unknown>) {
  const next = { ...body };
  if (key === "media" && next.url) {
    next.url = await persistDataUrl(next.url, String(next.filename || "media"));
  }
  if (key !== "users") return next;
  delete next.passwordHash;
  delete next.password;
  delete next.inviteTokenHash;
  delete next.tokenPurpose;
  const role = String(next.role || "");
  if (role && role !== "Partner") {
    next.partnerName = "";
  }
  if (role === "Partner") {
    const partnerName = String(next.partnerName || "").trim();
    if (!partnerName) throw new Error("Choose a partner organization from the Partners register");
    const partners = await listItems("partners");
    const match = partners.find((p) => String(p.name) === partnerName);
    if (!match) throw new Error("Partner organization must match a name on the Partners register");
    next.partnerName = partnerName;
  }
  return next;
}

function crudRouter(
  key: ListKey,
  options?: {
    skipCreate?: boolean;
    afterWrite?: (saved: RecordItem, previous: RecordItem | null) => Promise<string | void>;
  }
) {
  const router = Router();

  router.get("/", async (req: AuthedRequest, res: Response) => {
    try {
      const all = await scopedList(key, req.user);
      const q = String(req.query.q || "").toLowerCase();
      const filtered = q
        ? all.filter((row) => Object.values(row).join(" ").toLowerCase().includes(q))
        : all;
      const paged = paginate(filtered, Number(req.query.page || 1), Number(req.query.limit || 50));
      return res.json({
        [key]: paged.items,
        total: paged.total,
        page: paged.page,
        limit: paged.limit,
        pages: paged.pages,
      });
    } catch (err) {
      sendError(res, err, 500);
    }
  });

  router.get("/:id", async (req: AuthedRequest, res: Response) => {
    try {
      const allowed = await scopedList(key, req.user);
      const item = allowed.find((row) => row.id === paramId(req));
      if (!item) return res.status(404).json({ error: "Not found" });
      return res.json(item);
    } catch (err) {
      sendError(res, err, 500);
    }
  });

  if (!options?.skipCreate) {
    router.post("/", async (req: AuthedRequest, res: Response) => {
      try {
        const createdBody = await assignRecordIdentity(key, await prepareBody(key, req.body || {}));
        const created = await createItem(key, createdBody);
        await recalculateDerived();
        const fresh = (await getItem(key, created.id)) || created;
        const portalNotice = options?.afterWrite ? await options.afterWrite(fresh, null) : "";
        return res.status(201).json(portalNotice ? { ...fresh, portalNotice } : fresh);
      } catch (err) {
        sendError(res, err);
      }
    });
  }

  router.put("/:id", async (req: AuthedRequest, res: Response) => {
    try {
      const id = paramId(req);
      const existing = await getItem(key, id);
      const body = await prepareBody(key, req.body || {});
      if (existing && key !== "users") withRevision(existing, body);
      const updated = await updateItem(key, id, body);
      if (!updated) return res.status(404).json({ error: "Not found" });
      await recalculateDerived();
      const fresh = (await getItem(key, paramId(req))) || updated;
      const portalNotice = options?.afterWrite ? await options.afterWrite(fresh, existing) : "";
      return res.json(portalNotice ? { ...fresh, portalNotice } : fresh);
    } catch (err) {
      sendError(res, err);
    }
  });

  router.delete("/:id", async (req: AuthedRequest, res: Response) => {
    try {
      const ok = await deleteItem(key, paramId(req));
      if (!ok) return res.status(404).json({ error: "Not found" });
      await recalculateDerived();
      return res.json({ ok: true });
    } catch (err) {
      sendError(res, err);
    }
  });

  return router;
}

export const programsRouter = crudRouter("programs");
export const projectsRouter = crudRouter("projects");
export const partnersRouter = crudRouter("partners", {
  afterWrite: async (saved, previous) => {
    const enabled = Boolean(saved.loginEnabled);
    const wasEnabled = Boolean(previous?.loginEnabled);
    if (enabled === wasEnabled) return "";
    return syncPartnerLogin(saved, enabled);
  },
});
export const updatesRouter = crudRouter("updates");
export const mediaRouter = crudRouter("media");
export const reportsRouter = crudRouter("reports");
export const usersRouter = crudRouter("users", { skipCreate: true });
usersRouter.post("/", async (req: AuthedRequest, res: Response) => {
  try {
    const body = await prepareBody("users", req.body || {});
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    if (!name || !email) return res.status(400).json({ error: "Name and email are required" });
    if (await findUserByEmail(email)) return res.status(400).json({ error: "An account with this email already exists" });
    body.name = name;
    body.email = email;
    body.status = "Invited";
    body.onboarded = false;
    body.lastLogin = "—";
    body.initials = body.initials || initialsFor(name);
    const created = await createItem("users", body);
    const mail = await sendAccountEmail(created.id, "invite");
    const fresh = publicRecord((await getItem("users", created.id)) || created);
    return res.status(201).json({ ...fresh, emailWarning: mail.warning });
  } catch (err) {
    sendError(res, err);
  }
});
usersRouter.post("/:id/resend-invite", async (req: AuthedRequest, res: Response) => {
  try {
    const user = await getItem("users", paramId(req));
    if (!user) return res.status(404).json({ error: "Not found" });
    const mail = await sendAccountEmail(paramId(req), "invite");
    if (!mail.emailed) return res.status(400).json({ error: mail.warning });
    res.json({ ok: true });
  } catch (err) {
    sendError(res, err);
  }
});

export const donationsRouter = crudRouter("donations", { skipCreate: true });
donationsRouter.post("/", async (req: Request, res: Response) => {
  try {
    const body = await assignRecordIdentity("donations", { ...(req.body || {}) });
    body.id = body.code;
    if (!body.date) body.date = todayLabel();
    if (!body.status) body.status = "Pending";
    if (!body.receipt) body.receipt = "—";
    if (!body.method) body.method = "Bank Transfer";
    const created = await createItem("donations", body);
    await recalculateDerived();
    return res.status(201).json((await getItem("donations", created.id)) || created);
  } catch (err) {
    sendError(res, err);
  }
});

export const expensesRouter = crudRouter("expenses", { skipCreate: true });
expensesRouter.post("/", async (req: Request, res: Response) => {
  try {
    const body = await assignRecordIdentity("expenses", { ...(req.body || {}) });
    body.id = body.code;
    if (!body.date) body.date = todayLabel();
    if (!body.status) body.status = "Submitted";
    if (!body.visibility) body.visibility = "Internal";
    const created = await createItem("expenses", body);
    await recalculateDerived();
    return res.status(201).json((await getItem("expenses", created.id)) || created);
  } catch (err) {
    sendError(res, err);
  }
});

export const receiptsRouter = crudRouter("receipts", { skipCreate: true });
receiptsRouter.post("/", async (req: Request, res: Response) => {
  try {
    const body = await assignRecordIdentity("receipts", { ...(req.body || {}) });
    body.id = body.code;
    if (!body.generated) body.generated = todayLabel();
    if (!body.status) body.status = "Generated";
    const created = await createItem("receipts", body);
    await recalculateDerived();
    return res.status(201).json((await getItem("receipts", created.id)) || created);
  } catch (err) {
    sendError(res, err);
  }
});

reportsRouter.get("/:id/compile", async (req: AuthedRequest, res: Response) => {
  try {
    const compiled = await compileReport(paramId(req), req.user);
    if (!compiled) return res.status(404).json({ error: "Not found" });
    return res.json(compiled);
  } catch (err) {
    sendError(res, err, 500);
  }
});

function receiptPdf(receipt: Record<string, unknown>, org: Record<string, unknown>) {
  const amount = Number(receipt.amount || 0).toLocaleString("id-ID");
  return buildTextPdf([
    String(org.name || "Anugrah Ministries"),
    String(org.address || ""),
    String(org.email || ""),
    "",
    "Donation receipt",
    `Receipt: ${receipt.id}`,
    `Partner: ${receipt.partner || ""}`,
    `Amount: Rp ${amount}`,
    `Donation date: ${receipt.donationDate || ""}`,
    `Project: ${receipt.project || ""}`,
    `Status: ${receipt.status || ""}`,
    `Generated: ${receipt.generated || ""}`,
    "",
    String(org.receiptFooter || ""),
  ]);
}

receiptsRouter.get("/:id/pdf", async (req: AuthedRequest, res: Response) => {
  try {
    const allowed = await scopedList("receipts", req.user);
    const id = paramId(req);
    const receipt = allowed.find((row) => row.id === id);
    if (!receipt) return res.status(404).json({ error: "Not found" });
    const org = await getOrg();
    const pdf = receiptPdf(receipt, org);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${id}.pdf"`);
    res.send(pdf);
  } catch (err) {
    sendError(res, err, 500);
  }
});

receiptsRouter.post("/:id/email", async (req: AuthedRequest, res: Response) => {
  try {
    const allowed = await scopedList("receipts", req.user);
    const id = paramId(req);
    const receipt = allowed.find((row) => row.id === id);
    if (!receipt) return res.status(404).json({ error: "Not found" });
    const partners = await listItems("partners");
    const partner = partners.find((p) => String(p.name) === String(receipt.partner));
    const to = String(req.body?.to || partner?.email || "");
    if (!to) return res.status(400).json({ error: "No email address for this partner" });
    const org = await getOrg();
    const amount = Number(receipt.amount || 0).toLocaleString("id-ID");
    const pdf = receiptPdf(receipt, org);
    await sendMail(
      to,
      `Donation receipt ${receipt.id}`,
      `<p>Dear ${receipt.partner},</p><p>Thank you for your gift of Rp ${amount} toward ${receipt.project} on ${receipt.donationDate}.</p><p>Receipt number: <strong>${receipt.id}</strong>. The PDF is attached.</p>`,
      { filename: `${receipt.id}.pdf`, content: pdf, contentType: "application/pdf" }
    );
    await updateItem("receipts", id, { status: "Sent" });
    res.json({ ok: true, to, emailed: mailConfigured() });
  } catch (err) {
    sendError(res, err);
  }
});
