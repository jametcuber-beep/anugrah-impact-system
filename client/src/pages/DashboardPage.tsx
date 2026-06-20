import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FolderKanban, Rocket, Users, HandCoins, Wallet,
  FilePlus, Receipt, BookOpen, ArrowRight,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar,
} from "recharts";
import { StatCard } from "../components/ui/PageHeader";
import { api, formatRupiah } from "../lib/api";
import { CheckCircle, Rocket as RocketIcon, FileText, Receipt as ReceiptIcon } from "lucide-react";

interface DashboardData {
  stats: {
    totalPrograms: number;
    activeProjects: number;
    totalPartners: number;
    totalDonations: number;
    totalExpenses: number;
    pendingUpdates: number;
    receiptsGenerated: number;
    reportsPublished: number;
  };
  cashflow: { month: string; donations: number; expenses: number }[];
  projectStatus: { name: string; value: number; color: string }[];
  donationsByProgram: { program: string; amount: number }[];
  recentActivity: { id: string; icon: string; text: string; time: string }[];
}

const activityIcons: Record<string, React.ReactNode> = {
  rocket: <RocketIcon className="h-4 w-4 text-blue-500" />,
  check: <CheckCircle className="h-4 w-4 text-emerald-500" />,
  file: <FileText className="h-4 w-4 text-slate-500" />,
  receipt: <ReceiptIcon className="h-4 w-4 text-amber-500" />,
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    api<DashboardData>("/dashboard").then(setData).catch(console.error);
  }, []);

  if (!data) {
    return <div className="py-20 text-center text-slate-400">Loading dashboard…</div>;
  }

  const { stats, cashflow, projectStatus, donationsByProgram, recentActivity } = data;

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-navy px-8 py-10 text-white">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold">Selamat Datang · Welcome</p>
        <h2 className="mt-3 max-w-2xl font-serif text-3xl font-bold leading-snug">
          Together, we are turning <em className="text-gold not-italic">grace</em> into action across Indonesia.
        </h2>
        <p className="mt-3 max-w-xl text-sm text-slate-400">
          A consolidated view of programs, projects, donations and impact — built for the Anugrah operations team.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/donations" className="btn-primary">
            Record Donation <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/projects" className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-4 py-2 text-sm font-medium text-white hover:bg-white/10">
            View Projects
          </Link>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Programs" value={stats.totalPrograms} sub="Active across Indonesia" icon={FolderKanban} iconBg="bg-amber-50" iconColor="text-amber-600" />
        <StatCard label="Active Projects" value={stats.activeProjects} sub={`${stats.activeProjects} total projects`} icon={Rocket} iconBg="bg-blue-50" iconColor="text-blue-600" />
        <StatCard label="Total Partners" value={stats.totalPartners} sub="Foundations, churches, individuals" icon={Users} iconBg="bg-purple-50" iconColor="text-purple-600" />
        <StatCard label="Total Donations" value={formatRupiah(stats.totalDonations)} sub="Verified only" icon={HandCoins} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
        <StatCard label="Total Expenses" value={formatRupiah(stats.totalExpenses)} sub="Approved expenses only" icon={Wallet} iconBg="bg-amber-50" iconColor="text-amber-600" />
        <StatCard label="Pending Updates" value={stats.pendingUpdates} sub="Drafts awaiting publish" icon={FilePlus} iconBg="bg-red-50" iconColor="text-red-500" />
        <StatCard label="Receipts Generated" value={stats.receiptsGenerated} sub="Issued to partners" icon={Receipt} iconBg="bg-amber-50" iconColor="text-amber-600" />
        <StatCard label="Reports Published" value={stats.reportsPublished} sub="Available to partners" icon={BookOpen} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Cashflow</p>
          <h3 className="font-serif text-lg font-bold">Donations vs Expenses</h3>
          <p className="text-xs text-slate-400">Monthly, in million Rupiah</p>
          <ResponsiveContainer width="100%" height={240} className="mt-4">
            <AreaChart data={cashflow}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <Tooltip />
              <Area type="monotone" dataKey="donations" stroke="#C5A059" fill="#C5A059" fillOpacity={0.15} strokeWidth={2} />
              <Area type="monotone" dataKey="expenses" stroke="#1e293b" fill="#1e293b" fillOpacity={0.08} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Pipeline</p>
          <h3 className="font-serif text-lg font-bold">Project Status</h3>
          <ResponsiveContainer width="100%" height={180} className="mt-4">
            <PieChart>
              <Pie data={projectStatus} dataKey="value" innerRadius={50} outerRadius={75} paddingAngle={3}>
                {projectStatus.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            {projectStatus.map((s) => (
              <div key={s.name} className="flex items-center gap-1.5 text-xs text-slate-500">
                <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                {s.name}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">By Program</p>
          <h3 className="font-serif text-lg font-bold">Donations Distribution</h3>
          <ResponsiveContainer width="100%" height={220} className="mt-4">
            <BarChart data={donationsByProgram}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="program" tick={{ fontSize: 10 }} stroke="#94a3b8" />
              <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
              <Tooltip formatter={(v) => [`Rp ${v}jt`, "Amount"]} />
              <Bar dataKey="amount" fill="#C5A059" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-5">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Live</p>
          <h3 className="font-serif text-lg font-bold">Recent Activity</h3>
          <ul className="mt-4 space-y-4">
            {recentActivity.map((a) => (
              <li key={a.id} className="flex gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50">
                  {activityIcons[a.icon] || activityIcons.file}
                </div>
                <div>
                  <p className="text-sm text-slate-700">{a.text}</p>
                  <p className="text-xs text-slate-400">{a.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
