import { useEffect, useState } from "react";
import { Plus, MoreHorizontal, Eye, EyeOff, Search } from "lucide-react";
import { PageHeader, TableWrap, Th, Td, StatusDot } from "../components/ui/PageHeader";
import { api, formatRupiah } from "../lib/api";

interface Program {
  id: string;
  name: string;
  description: string;
  lead: string;
  activeProjects: number;
  totalProjects: number;
  totalDonations: number;
  status: string;
  visibility: string;
}

export default function ProgramsPage() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api<{ programs: Program[] }>("/programs").then((d) => setPrograms(d.programs));
  }, []);

  const filtered = programs.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        label="Programs"
        title="Manage Anugrah Programs"
        description="Each program groups related projects, donations and reporting under one mission area."
        action={<button className="btn-dark"><Plus className="h-4 w-4" /> Add Program</button>}
      />

      <TableWrap
        count={`${filtered.length} programs`}
        filter={
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search programs..."
              className="rounded-lg border border-slate-200 py-2 pl-9 pr-4 text-sm outline-none focus:border-slate-300"
            />
          </div>
        }
      >
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50/50">
            <tr>
              <Th>Program Name</Th>
              <Th>Program Lead</Th>
              <Th>Active Projects</Th>
              <Th>Total Donations</Th>
              <Th>Status</Th>
              <Th>Visibility</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/50">
                <Td className="!py-4">
                  <p className="font-semibold text-slate-900">{p.name}</p>
                  <p className="mt-0.5 max-w-xs text-xs text-slate-400 line-clamp-1">{p.description}</p>
                </Td>
                <Td>{p.lead}</Td>
                <Td>{p.activeProjects} / {p.totalProjects}</Td>
                <Td className="font-medium">{formatRupiah(p.totalDonations)}</Td>
                <Td>
                  <span className="badge-green"><StatusDot color="bg-emerald-500" /> {p.status}</span>
                </Td>
                <Td>
                  {p.visibility === "Partner" ? (
                    <span className="badge-yellow"><Eye className="h-3 w-3" /> Partner</span>
                  ) : (
                    <span className="badge-gray"><EyeOff className="h-3 w-3" /> Internal</span>
                  )}
                </Td>
                <Td><button className="text-slate-400 hover:text-slate-600"><MoreHorizontal className="h-4 w-4" /></button></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </div>
  );
}
