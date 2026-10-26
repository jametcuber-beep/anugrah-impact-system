import { mockData } from "../data/mockData.js";
import { Organization } from "../models/index.js";
import { dbConnected } from "../config/db.js";
import type { AuthUser } from "../types.js";
import { overviewList, scopedList } from "./access.js";
import {
  createItem,
  getItem,
  listItems,
  nextCode,
  timelineForYear,
  updateItem,
  yearFromRecord,
  type ListKey,
  type RecordItem,
} from "./data.js";

export function todayLabel(d = new Date()) {
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function tokens(s: unknown) {
  return String(s || "")
    .toLowerCase()
    .replace(/anugrah/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function fuzzyMatch(a: unknown, b: unknown) {
  const ta = tokens(a);
  const tb = tokens(b);
  if (!ta || !tb) return false;
  return ta === tb || ta.includes(tb) || tb.includes(ta);
}

export function parseLooseDate(s: unknown): Date | null {
  if (!s) return null;
  const t = Date.parse(String(s));
  if (Number.isNaN(t)) return null;
  return new Date(t);
}

function num(v: unknown) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function str(v: unknown) {
  return String(v || "");
}

export function donationCounts(status: unknown) {
  return status === "Verified" || status === "Received";
}

export function expenseCounts(status: unknown) {
  return status === "Approved";
}

export async function getOrg() {
  if (dbConnected()) {
    const org = await Organization.findOne().lean();
    if (org) {
      const { _id, ...rest } = org as { _id: unknown } & Record<string, unknown>;
      return { id: String(_id), ...rest };
    }
  }
  return { ...mockData.settings.organization };
}

export async function recalculateDerived(): Promise<void> {
  const [donations, expenses, projects, programs, partners, updates, media] = await Promise.all([
    listItems("donations"),
    listItems("expenses"),
    listItems("projects"),
    listItems("programs"),
    listItems("partners"),
    listItems("updates"),
    listItems("media"),
  ]);

  for (const donation of donations) {
    if (donation.status !== "Verified") continue;
    const receipts = await listItems("receipts");
    const existing = receipts.find(
      (r) =>
        str(r.donationCode) === donation.id ||
        (str(r.partner) === str(donation.partner) &&
          num(r.amount) === num(donation.amount) &&
          str(r.donationDate) === str(donation.date))
    );
    if (!existing) {
      const year = yearFromRecord({ date: donation.date, recordYear: donation.recordYear });
      const code = await nextCode("RCP", "receipts", year);
      await createItem("receipts", {
        code,
        id: code,
        donationCode: donation.id,
        partner: donation.partner,
        amount: num(donation.amount),
        donationDate: donation.date,
        project: donation.program,
        status: "Generated",
        generated: String(donation.date || todayLabel()),
        recordYear: year,
        timeline: timelineForYear(year),
        version: 1,
        revisions: [],
      });
    }
    if (donation.receipt !== "Issued") {
      await updateItem("donations", donation.id, { receipt: "Issued" });
      donation.receipt = "Issued";
    }
  }

  for (const partner of partners) {
    const mine = donations.filter((d) => str(d.partner) === str(partner.name));
    const donated = mine.filter((d) => donationCounts(d.status)).reduce((s, d) => s + num(d.amount), 0);
    const projectNames = new Set(
      mine.filter((d) => donationCounts(d.status)).map((d) => str(d.program)).filter(Boolean)
    );
    await updateItem("partners", partner.id, {
      donated,
      projects: projectNames.size,
    });
  }

  for (const program of programs) {
    const linkedProjects = projects.filter(
      (p) => fuzzyMatch(p.category, program.name) || fuzzyMatch(p.title, program.name)
    );
    const totalDonations = donations
      .filter(
        (d) =>
          donationCounts(d.status) &&
          (fuzzyMatch(d.programSub, program.name) ||
            fuzzyMatch(d.program, program.name) ||
            linkedProjects.some((p) => str(p.title) === str(d.program)))
      )
      .reduce((s, d) => s + num(d.amount), 0);
    await updateItem("programs", program.id, {
      totalProjects: linkedProjects.length,
      activeProjects: linkedProjects.filter((p) => p.status === "In Progress").length,
      totalDonations,
    });
  }

  for (const project of projects) {
    const received = donations
      .filter((d) => donationCounts(d.status) && str(d.program) === str(project.title))
      .reduce((s, d) => s + num(d.amount), 0);
    const used = expenses
      .filter((e) => expenseCounts(e.status) && str(e.project) === str(project.title))
      .reduce((s, e) => s + num(e.amount), 0);

    const published = updates
      .filter((u) => str(u.project) === str(project.title) && u.status === "Published")
      .sort((a, b) => (parseLooseDate(b.date)?.getTime() || 0) - (parseLooseDate(a.date)?.getTime() || 0));
    const latest = published[0];
    const target = num(project.target);
    const progress = latest
      ? Math.min(100, Math.max(0, num(latest.progress)))
      : target > 0
        ? Math.min(100, Math.round((received / target) * 100))
        : 0;

    await updateItem("projects", project.id, {
      received,
      used,
      progress,
      latestUpdate: latest ? str(latest.title) : project.latestUpdate || "Planning phase",
    });
  }

  for (const update of updates) {
    const count = media.filter((m) => str(m.project) === str(update.project)).length;
    if (num(update.media) !== count) {
      await updateItem("updates", update.id, { media: count });
    }
  }
}

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(d: Date) {
  return d.toLocaleDateString("en-GB", { month: "short" });
}

export async function buildCashflow(months = 6, user?: AuthUser) {
  const [donations, expenses] = await Promise.all([
    overviewList("donations", user),
    overviewList("expenses", user),
  ]);
  const dated = [...donations, ...expenses]
    .map((row) => parseLooseDate(row.date))
    .filter((d): d is Date => Boolean(d));
  const end = dated.length
    ? new Date(Math.max(...dated.map((d) => d.getTime())))
    : new Date();
  end.setDate(1);

  const buckets: Array<{ key: string; month: string; donations: number; expenses: number }> = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(end.getFullYear(), end.getMonth() - i, 1);
    buckets.push({ key: monthKey(d), month: monthLabel(d), donations: 0, expenses: 0 });
  }

  for (const row of donations) {
    if (!donationCounts(row.status)) continue;
    const d = parseLooseDate(row.date);
    if (!d) continue;
    const bucket = buckets.find((b) => b.key === monthKey(d));
    if (bucket) bucket.donations += num(row.amount) / 1_000_000;
  }
  for (const row of expenses) {
    if (!expenseCounts(row.status)) continue;
    const d = parseLooseDate(row.date);
    if (!d) continue;
    const bucket = buckets.find((b) => b.key === monthKey(d));
    if (bucket) bucket.expenses += num(row.amount) / 1_000_000;
  }

  return buckets.map(({ month, donations: don, expenses: exp }) => ({
    month,
    donations: Math.round(don * 10) / 10,
    expenses: Math.round(exp * 10) / 10,
  }));
}

export async function buildRecentActivity(limit = 8, user?: AuthUser) {
  const [donations, expenses, updates, receipts, projects, reports] = await Promise.all([
    overviewList("donations", user),
    overviewList("expenses", user),
    overviewList("updates", user),
    overviewList("receipts", user),
    overviewList("projects", user),
    overviewList("reports", user),
  ]);

  const items: Array<{ id: string; icon: string; text: string; time: string; sort: number }> = [];

  for (const d of donations) {
    const when = parseLooseDate(d.date)?.getTime() || 0;
    items.push({
      id: `don-${d.id}`,
      icon: d.status === "Verified" ? "check" : "coins",
      text: `Donation ${d.status === "Verified" ? "verified" : str(d.status).toLowerCase()} from ${d.partner} (Rp ${num(d.amount).toLocaleString("id-ID")})`,
      time: str(d.date),
      sort: when,
    });
  }
  for (const e of expenses) {
    items.push({
      id: `exp-${e.id}`,
      icon: "wallet",
      text: `${e.status} expense ${e.id} on ${e.project} (Rp ${num(e.amount).toLocaleString("id-ID")})`,
      time: str(e.date),
      sort: parseLooseDate(e.date)?.getTime() || 0,
    });
  }
  for (const u of updates) {
    items.push({
      id: `upd-${u.id}`,
      icon: "file",
      text: `${u.status === "Published" ? "Published" : "Drafted"} update: ${u.title}`,
      time: str(u.date),
      sort: parseLooseDate(u.date)?.getTime() || 0,
    });
  }
  for (const r of receipts) {
    items.push({
      id: `rcp-${r.id}`,
      icon: "receipt",
      text: `Receipt ${r.id} ${str(r.status).toLowerCase()} to ${r.partner}`,
      time: str(r.generated || r.donationDate),
      sort: parseLooseDate(r.generated || r.donationDate)?.getTime() || 0,
    });
  }
  for (const p of projects) {
    items.push({
      id: `prj-${p.id}`,
      icon: "rocket",
      text: `Project ${p.status === "Planned" ? "planned" : "active"}: ${p.title}`,
      time: str(p.latestUpdate),
      sort: parseLooseDate(p.latestUpdate)?.getTime() || 0,
    });
  }
  for (const r of reports) {
    items.push({
      id: `rpt-${r.id}`,
      icon: "file",
      text: `Report ${str(r.status).toLowerCase()}: ${r.title}`,
      time: str(r.period),
      sort: parseLooseDate(r.period)?.getTime() || 0,
    });
  }

  return items.sort((a, b) => b.sort - a.sort).slice(0, limit).map(({ sort: _s, ...rest }) => rest);
}

export async function buildNotifications(user?: AuthUser) {
  const [donations, expenses, updates, reports, receipts] = await Promise.all([
    scopedList("donations", user),
    scopedList("expenses", user),
    scopedList("updates", user),
    scopedList("reports", user),
    scopedList("receipts", user),
  ]);

  const items: Array<{ id: string; text: string; href: string; tone: "warning" | "info" }> = [];

  for (const d of donations.filter((x) => x.status === "Pending")) {
    items.push({
      id: `don-${d.id}`,
      text: `Donation ${d.id} from ${d.partner} is pending verification`,
      href: "/donations",
      tone: "warning",
    });
  }
  for (const e of expenses.filter((x) => x.status === "Submitted")) {
    items.push({
      id: `exp-${e.id}`,
      text: `Expense ${e.id} for ${e.project} awaits approval`,
      href: "/expenses",
      tone: "warning",
    });
  }
  for (const u of updates.filter((x) => x.status === "Draft")) {
    items.push({
      id: `upd-${u.id}`,
      text: `Update “${u.title}” is still a draft`,
      href: "/updates",
      tone: "info",
    });
  }
  for (const r of reports.filter((x) => x.status === "Draft")) {
    items.push({
      id: `rpt-${r.id}`,
      text: `Report “${r.title}” is still a draft`,
      href: "/reports",
      tone: "info",
    });
  }
  for (const r of receipts.filter((x) => x.status === "Generated")) {
    items.push({
      id: `rcp-${r.id}`,
      text: `Receipt ${r.id} is generated but not marked sent`,
      href: "/receipts",
      tone: "info",
    });
  }

  return { count: items.length, items };
}

export async function searchAll(q: string, user?: AuthUser) {
  const query = q.trim().toLowerCase();
  if (query.length < 2) return { results: [] as Array<Record<string, string>> };

  const groups: Array<{ key: ListKey; href: string; title: (r: RecordItem) => string; sub: (r: RecordItem) => string }> =
    [
      { key: "programs", href: "/programs", title: (r) => str(r.name), sub: (r) => str(r.lead) },
      { key: "projects", href: "/projects", title: (r) => str(r.title), sub: (r) => str(r.location) },
      { key: "partners", href: "/partners", title: (r) => str(r.name), sub: (r) => str(r.email) },
      { key: "donations", href: "/donations", title: (r) => `${r.id} · ${r.partner}`, sub: (r) => str(r.program) },
      { key: "expenses", href: "/expenses", title: (r) => `${r.id} · ${r.vendor}`, sub: (r) => str(r.project) },
      { key: "reports", href: "/reports", title: (r) => str(r.title), sub: (r) => str(r.period) },
      { key: "users", href: "/users", title: (r) => str(r.name), sub: (r) => str(r.email) },
    ];

  const results: Array<{ type: string; id: string; title: string; subtitle: string; href: string }> = [];
  for (const group of groups) {
    const rows = await scopedList(group.key, user);
    for (const row of rows) {
      const hay = Object.values(row).join(" ").toLowerCase();
      if (!hay.includes(query)) continue;
      results.push({
        type: group.key,
        id: row.id,
        title: group.title(row),
        subtitle: group.sub(row),
        href: `${group.href}?q=${encodeURIComponent(q.trim())}`,
      });
      if (results.length >= 12) return { results };
    }
  }
  return { results };
}

export async function compileReport(id: string, user?: AuthUser) {
  const allowed = await scopedList("reports", user);
  if (user && !allowed.some((r) => r.id === id)) return null;
  const report = await getItem("reports", id);
  if (!report) return null;

  const [projects, donations, expenses, updates, media, org] = await Promise.all([
    overviewList("projects", user),
    overviewList("donations", user),
    overviewList("expenses", user),
    overviewList("updates", user),
    overviewList("media", user),
    getOrg(),
  ]);

  const allPrograms = str(report.project) === "All Programs" || str(report.project) === "—";
  const matchProject = (title: unknown) => allPrograms || str(title) === str(report.project);

  const project = projects.find((p) => str(p.title) === str(report.project)) || null;
  const relatedDonations = donations.filter((d) => matchProject(d.program));
  const relatedExpenses = expenses.filter((e) => matchProject(e.project));
  const relatedUpdates = updates.filter((u) => matchProject(u.project));
  const relatedMedia = media.filter((m) => matchProject(m.project) && m.visibility !== "Internal");

  const donated = relatedDonations.filter((d) => donationCounts(d.status)).reduce((s, d) => s + num(d.amount), 0);
  const spent = relatedExpenses.filter((e) => expenseCounts(e.status)).reduce((s, e) => s + num(e.amount), 0);

  return {
    report,
    organization: org,
    project,
    donations: relatedDonations,
    expenses: relatedExpenses,
    updates: relatedUpdates,
    media: relatedMedia,
    totals: {
      donated,
      spent,
      remaining: donated - spent,
      donationCount: relatedDonations.length,
      expenseCount: relatedExpenses.length,
    },
  };
}

export async function buildDashboard(user?: AuthUser) {
  const [
    programs,
    projects,
    partners,
    donations,
    expenses,
    updates,
    receipts,
    reports,
    cashflow,
    recentActivity,
    org,
  ] = await Promise.all([
    overviewList("programs", user),
    overviewList("projects", user),
    overviewList("partners", user),
    overviewList("donations", user),
    overviewList("expenses", user),
    overviewList("updates", user),
    overviewList("receipts", user),
    overviewList("reports", user),
    buildCashflow(6, user),
    buildRecentActivity(8, user),
    getOrg(),
  ]);

  const totalDonations = donations.filter((d) => donationCounts(d.status)).reduce((s, d) => s + num(d.amount), 0);
  const totalExpenses = expenses.filter((e) => expenseCounts(e.status)).reduce((s, e) => s + num(e.amount), 0);
  const activeProjects = projects.filter((p) => p.status === "In Progress").length;

  const statusCounts = { Completed: 0, "In Progress": 0, Planned: 0 };
  for (const p of projects) {
    const status = str(p.status);
    if (status in statusCounts) statusCounts[status as keyof typeof statusCounts]++;
  }

  const donationsByProgram = programs.map((p) => ({
    program: str(p.name).replace(/ Anugrah$/, ""),
    amount: Math.round(num(p.totalDonations) / 1_000_000),
  }));

  const projectFunding = projects.slice(0, 6).map((p) => {
    const pct = num(p.target) ? num(p.received) / num(p.target) : 0;
    let status: "active" | "funded" | "urgent" = "active";
    if (pct >= 0.95) status = "funded";
    else if (pct < 0.35) status = "urgent";
    return {
      name: str(p.title),
      raised: num(p.received),
      goal: num(p.target),
      status,
      color:
        status === "funded" ? "bg-brand-gold" : status === "urgent" ? "bg-brand-yellow" : "bg-brand-red",
    };
  });

  const recentDonationRows = donations.slice(0, 8).map((d, i) => ({
    id: d.id,
    donor: str(d.partner),
    project: str(d.programSub || d.program),
    amount: `Rp ${num(d.amount).toLocaleString("id-ID")}`,
    status:
      d.status === "Verified"
        ? ("completed" as const)
        : d.status === "Pending"
          ? ("pending" as const)
          : ("active" as const),
    date: str(d.date),
    _i: i,
  }));

  const partnerActivity = [...partners]
    .sort((a, b) => num(b.donated) - num(a.donated))
    .slice(0, 6)
    .map((p) => ({
      id: p.id,
      name: str(p.name),
      type: str(p.type),
      update: `Total donated Rp ${num(p.donated).toLocaleString("id-ID")} · ${num(p.projects)} project(s)`,
      status: p.status === "Active" ? ("active" as const) : ("pending" as const),
    }));

  const reportCards = reports.slice(0, 5).map((r) => ({
    id: r.id,
    title: str(r.title),
    description: `${r.type} · ${r.project} · ${r.period}`,
    date: r.status === "Published" ? `Ready · ${r.period}` : `Draft · ${r.period}`,
    status: r.status === "Published" ? ("completed" as const) : ("pending" as const),
  }));

  return {
    stats: {
      totalPrograms: programs.length,
      activeProjects,
      totalPartners: partners.length,
      totalDonations,
      totalExpenses,
      pendingUpdates: updates.filter((u) => u.status === "Draft").length,
      receiptsGenerated: receipts.length,
      reportsPublished: reports.filter((r) => r.status === "Published").length,
    },
    impactStats: [
      {
        label: "Total Donations",
        value: `Rp ${(totalDonations / 1_000_000).toLocaleString("id-ID")} Jt`,
        sub: "Verified & received gifts",
        trend: `${donations.length} ledger records`,
      },
      {
        label: "Active Programs",
        value: String(programs.length),
        sub: "Programs serving communities",
        trend: `${activeProjects} projects in progress`,
      },
      {
        label: "Funds used",
        value: `Rp ${(totalExpenses / 1_000_000).toLocaleString("id-ID")} Jt`,
        sub: "Approved project expenses",
        trend: `${projects.length} total projects`,
      },
      {
        label: "Partner Contributions",
        value: String(partners.length),
        sub: "Foundations, churches & individuals",
        trend: `${receipts.length} receipts issued`,
      },
    ],
    cashflow,
    monthlyGiving: cashflow.map((row) => ({ month: row.month, amount: row.donations })),
    projectStatus: [
      { name: "Completed", value: statusCounts.Completed, color: "#22c55e" },
      { name: "In Progress", value: statusCounts["In Progress"], color: "#f97316" },
      { name: "Planned", value: statusCounts.Planned, color: "#3b82f6" },
    ],
    donationsByProgram,
    projectFunding,
    recentDonations: recentDonationRows,
    partnerActivity,
    reports: reportCards,
    recentActivity,
    organization: org,
  };
}
