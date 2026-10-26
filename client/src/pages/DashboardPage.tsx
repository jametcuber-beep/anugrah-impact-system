import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  HandCoins,
  FolderKanban,
  Heart,
  Users,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import StatCard from "../components/ui/StatCard";
import ProgressCard from "../components/ui/ProgressCard";
import DonationTable from "../components/ui/DonationTable";
import PartnerActivityCard from "../components/ui/PartnerActivityCard";
import ReportCard from "../components/ui/ReportCard";
import ChartCard from "../components/ui/ChartCard";
import Button from "../components/ui/Button";
import { api } from "../lib/api";
import { useAuth } from "../lib/AuthContext";

const statIcons = [HandCoins, FolderKanban, Heart, Users];
const statAccents: Array<"red" | "orange" | "gold" | "yellow"> = ["red", "orange", "gold", "yellow"];

interface DashboardData {
  impactStats: Array<{ label: string; value: string; sub: string; trend: string }>;
  monthlyGiving: Array<{ month: string; amount: number }>;
  cashflow: Array<{ month: string; donations: number; expenses: number }>;
  projectFunding: Array<{
    name: string;
    raised: number;
    goal: number;
    status: "active" | "funded" | "urgent";
    color: string;
  }>;
  recentDonations: Array<{
    id: string;
    donor: string;
    project: string;
    amount: string;
    status: "completed" | "active" | "pending";
    date: string;
  }>;
  partnerActivity: Array<{
    id: string;
    name: string;
    type: string;
    update: string;
    status: "active" | "completed" | "pending" | "urgent";
  }>;
  reports: Array<{
    id: string;
    title: string;
    description: string;
    date: string;
    status: "completed" | "pending";
  }>;
  recentActivity: Array<{ id: string; icon: string; text: string; time: string }>;
  organization?: { dashboardShowExpenses?: boolean };
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { canWriteFinance, can, user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<DashboardData>("/dashboard")
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <div className="rounded-card-lg border border-red-200 bg-red-50 p-8 text-center text-red-700">
        Could not load dashboard: {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-brown-muted">
        Loading ministry impact data…
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-card-lg border border-border-beige/40 bg-charcoal px-8 py-10 text-white shadow-warm-lg">
        <div className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 rounded-full bg-brand-red/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 right-24 h-40 w-40 rounded-full bg-brand-orange/15 blur-3xl" />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">
            {user?.role === "Partner" ? "Partner Portal" : "Ministry Impact Dashboard"}
          </p>
          <h2 className="mt-3 max-w-2xl text-3xl font-bold leading-snug tracking-tight">
            Track how every contribution supports{" "}
            <span className="bg-gradient-to-r from-brand-gold via-brand-orange to-brand-red bg-clip-text text-transparent">
              real ministry work
            </span>
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream-beige/70">
            {user?.role === "Partner"
              ? `A transparent view of gifts and projects linked to ${user.partnerName || "your partnership"}.`
              : "A warm, transparent view of donations, project funding, partner activity, and the impact your community is creating together."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {canWriteFinance ? (
              <Link to="/donations">
                <Button variant="primary">
                  Record Donation <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : user?.role === "Partner" ? (
              <Link to="/donations">
                <Button variant="primary">
                  View my donations <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : null}
            {can("Super Admin", "Admin Staff", "Programs Staff", "Partner") && (
              <Link to="/projects">
                <Button variant="secondary">View Projects</Button>
              </Link>
            )}
            {user?.role === "Finance Staff" && (
              <Link to="/expenses">
                <Button variant="secondary">View Expenses</Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="section-label">Key Metrics</p>
            <h3 className="text-xl font-bold text-charcoal">Impact at a glance</h3>
          </div>
          <div className="hidden items-center gap-1.5 text-sm font-medium text-brand-orange sm:flex">
            <TrendingUp className="h-4 w-4" />
            Growing with grace
          </div>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {data.impactStats.map((stat, i) => (
            <StatCard
              key={stat.label}
              {...stat}
              icon={statIcons[i]}
              accent={statAccents[i]}
            />
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <section className="card p-6 xl:col-span-3">
          <p className="section-label">Funding</p>
          <h3 className="text-lg font-bold text-charcoal">Project funding progress</h3>
          <p className="mt-1 text-sm text-brown-muted">
            See which projects are fully funded and which need your support
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {data.projectFunding.map((project) => (
              <ProgressCard key={project.name} {...project} />
            ))}
          </div>
        </section>

        <ChartCard
          label="Giving"
          title="Monthly cashflow"
          description="Verified donations vs approved expenses, in million Rupiah"
          className="xl:col-span-2"
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.cashflow?.length ? data.cashflow : data.monthlyGiving} barSize={18}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1C984" strokeOpacity={0.4} vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#725B45" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#725B45" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #F1C984",
                  background: "#FFFDF8",
                  fontSize: "13px",
                }}
              />
              <Legend />
              <Bar dataKey="donations" name="Donations" fill="#ED1D24" radius={[8, 8, 0, 0]} />
              {data.organization?.dashboardShowExpenses !== false && (
                <Bar dataKey="expenses" name="Expenses" fill="#F47A20" radius={[8, 8, 0, 0]} />
              )}
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <section className="card overflow-hidden">
        <div className="border-b border-border-beige/50 px-6 py-5">
          <p className="section-label">Transparency</p>
          <h3 className="text-lg font-bold text-charcoal">Recent donations</h3>
          <p className="mt-1 text-sm text-brown-muted">Donation records with clear status and project allocation</p>
        </div>
        <DonationTable donations={data.recentDonations} />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <p className="section-label">Community</p>
          <h3 className="text-lg font-bold text-charcoal">Partner activity overview</h3>
          <p className="mt-1 mb-5 text-sm text-brown-muted">Recent partner updates and contributions</p>
          <PartnerActivityCard partners={data.partnerActivity} />
        </section>

        <section className="card p-6">
          <p className="section-label">Accountability</p>
          <h3 className="text-lg font-bold text-charcoal">Reports ready to share</h3>
          <p className="mt-1 mb-5 text-sm text-brown-muted">Donation transparency reports for stakeholders</p>
          <ReportCard reports={data.reports} onOpen={(id) => navigate(`/reports?q=${id}`)} />
        </section>
      </div>

      {data.recentActivity?.length > 0 && (
        <section className="card p-6">
          <p className="section-label">Activity</p>
          <h3 className="text-lg font-bold text-charcoal">What just happened</h3>
          <p className="mt-1 mb-5 text-sm text-brown-muted">Live from donations, expenses, updates, and receipts</p>
          <ul className="space-y-3">
            {data.recentActivity.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-4 border-b border-border-beige/40 pb-3 last:border-0 last:pb-0">
                <p className="text-sm text-charcoal">{item.text}</p>
                <p className="shrink-0 text-xs text-brown-muted">{item.time}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
