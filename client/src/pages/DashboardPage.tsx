import { Link } from "react-router-dom";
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
  ResponsiveContainer,
} from "recharts";
import StatCard from "../components/ui/StatCard";
import ProgressCard from "../components/ui/ProgressCard";
import DonationTable from "../components/ui/DonationTable";
import PartnerActivityCard from "../components/ui/PartnerActivityCard";
import ReportCard from "../components/ui/ReportCard";
import ChartCard from "../components/ui/ChartCard";
import Button from "../components/ui/Button";
import {
  impactStats,
  projectFunding,
  recentDonations,
  partnerActivity,
  reports,
  monthlyGiving,
} from "../lib/mockDashboard";

const statIcons = [HandCoins, FolderKanban, Heart, Users];
const statAccents: Array<"red" | "orange" | "gold" | "yellow"> = ["red", "orange", "gold", "yellow"];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-card-lg border border-border-beige/40 bg-charcoal px-8 py-10 text-white shadow-warm-lg">
        <div className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 rounded-full bg-brand-red/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 right-24 h-40 w-40 rounded-full bg-brand-orange/15 blur-3xl" />
        <div className="relative">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">
            Ministry Impact Dashboard
          </p>
          <h2 className="mt-3 max-w-2xl text-3xl font-bold leading-snug tracking-tight">
            Track how every contribution supports{" "}
            <span className="bg-gradient-to-r from-brand-gold via-brand-orange to-brand-red bg-clip-text text-transparent">
              real ministry work
            </span>
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream-beige/70">
            A warm, transparent view of donations, project funding, partner activity, and the
            impact your community is creating together.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/donations">
              <Button variant="primary">
                Record Donation <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/projects">
              <Button variant="secondary">View Projects</Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Impact stat cards */}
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
          {impactStats.map((stat, i) => (
            <StatCard
              key={stat.label}
              {...stat}
              icon={statIcons[i]}
              accent={statAccents[i]}
            />
          ))}
        </div>
      </section>

      {/* Project funding + monthly giving chart */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <section className="card p-6 xl:col-span-3">
          <p className="section-label">Funding</p>
          <h3 className="text-lg font-bold text-charcoal">Project funding progress</h3>
          <p className="mt-1 text-sm text-brown-muted">
            See which projects are fully funded and which need your support
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {projectFunding.map((project) => (
              <ProgressCard key={project.name} {...project} />
            ))}
          </div>
        </section>

        <ChartCard
          label="Giving"
          title="Monthly giving"
          description="Donations received, in million Rupiah"
          className="xl:col-span-2"
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlyGiving} barSize={28}>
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
                formatter={(v) => [`Rp ${v}jt`, "Donations"]}
              />
              <Bar dataKey="amount" fill="url(#barGradient)" radius={[8, 8, 0, 0]} />
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ED1D24" />
                  <stop offset="100%" stopColor="#F47A20" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Recent donations */}
      <section className="card overflow-hidden">
        <div className="border-b border-border-beige/50 px-6 py-5">
          <p className="section-label">Transparency</p>
          <h3 className="text-lg font-bold text-charcoal">Recent donations</h3>
          <p className="mt-1 text-sm text-brown-muted">Donation records with clear status and project allocation</p>
        </div>
        <DonationTable donations={recentDonations} />
      </section>

      {/* Partner activity + Reports */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <p className="section-label">Community</p>
          <h3 className="text-lg font-bold text-charcoal">Partner activity overview</h3>
          <p className="mt-1 mb-5 text-sm text-brown-muted">Recent partner updates and contributions</p>
          <PartnerActivityCard partners={partnerActivity} />
        </section>

        <section className="card p-6">
          <p className="section-label">Accountability</p>
          <h3 className="text-lg font-bold text-charcoal">Reports ready to share</h3>
          <p className="mt-1 mb-5 text-sm text-brown-muted">Donation transparency reports for stakeholders</p>
          <ReportCard reports={reports} />
        </section>
      </div>
    </div>
  );
}
