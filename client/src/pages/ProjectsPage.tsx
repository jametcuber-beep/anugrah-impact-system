import { useEffect, useState } from "react";
import { Plus, MapPin, Eye, EyeOff } from "lucide-react";
import { PageHeader } from "../components/ui/PageHeader";
import { api, formatRupiah } from "../lib/api";

interface Project {
  id: string;
  category: string;
  title: string;
  location: string;
  status: string;
  progress: number;
  target: number;
  received: number;
  used: number;
  visibility: string;
  latestUpdate: string;
}

const statusClass: Record<string, string> = {
  "In Progress": "badge-orange",
  Planned: "badge-blue",
  Completed: "badge-green",
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [view, setView] = useState<"cards" | "table">("cards");

  useEffect(() => {
    api<{ projects: Project[] }>("/projects").then((d) => setProjects(d.projects));
  }, []);

  return (
    <div>
      <PageHeader
        label="Projects"
        title="Field Projects & Funding"
        description="Track each on-the-ground initiative — its funding, progress and visibility to partners."
        action={
          <div className="flex items-center gap-3">
            <div className="flex rounded-lg border border-slate-200 p-0.5 text-sm">
              {(["cards", "table"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`rounded-md px-3 py-1.5 capitalize ${view === v ? "bg-slate-900 text-white" : "text-slate-500"}`}
                >
                  {v}
                </button>
              ))}
            </div>
            <button className="btn-dark"><Plus className="h-4 w-4" /> Add Project</button>
          </div>
        }
      />

      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-2">
          <select className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option>All programs</option></select>
          <select className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option>All status</option></select>
        </div>
        <span className="text-sm text-slate-400">{projects.length} projects</span>
      </div>

      {view === "cards" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <div key={p.id} className="card p-5">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{p.category}</span>
                <span className={statusClass[p.status] || "badge-gray"}>{p.status}</span>
              </div>
              <h3 className="mt-2 text-lg font-bold text-slate-900">{p.title}</h3>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                <MapPin className="h-3 w-3" /> {p.location}
              </p>
              <div className="mt-4">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Progress</span>
                  <span className="font-semibold">{p.progress}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-gold" style={{ width: `${p.progress}%` }} />
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-[10px] uppercase text-slate-400">Target</p>
                  <p className="text-xs font-semibold">{formatRupiah(p.target)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-slate-400">Received</p>
                  <p className="text-xs font-semibold text-emerald-600">{formatRupiah(p.received)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-slate-400">Used</p>
                  <p className="text-xs font-semibold text-orange-500">{formatRupiah(p.used)}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                {p.visibility === "Partner" ? (
                  <span className="badge-yellow"><Eye className="h-3 w-3" /> Partner</span>
                ) : (
                  <span className="badge-gray"><EyeOff className="h-3 w-3" /> Internal</span>
                )}
                <p className="max-w-[160px] truncate text-xs text-slate-400">{p.latestUpdate}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b bg-slate-50/50">
              <tr>
                {["Title", "Location", "Status", "Progress", "Target", "Received"].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3 font-medium">{p.title}</td>
                  <td className="px-5 py-3">{p.location}</td>
                  <td className="px-5 py-3"><span className={statusClass[p.status]}>{p.status}</span></td>
                  <td className="px-5 py-3">{p.progress}%</td>
                  <td className="px-5 py-3">{formatRupiah(p.target)}</td>
                  <td className="px-5 py-3 text-emerald-600">{formatRupiah(p.received)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
