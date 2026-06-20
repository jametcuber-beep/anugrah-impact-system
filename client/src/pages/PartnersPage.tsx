import { useEffect, useState } from "react";
import { Plus, MoreHorizontal, Key, Search } from "lucide-react";
import { PageHeader, TableWrap, Th, Td, StatusDot } from "../components/ui/PageHeader";
import { api, formatRupiah } from "../lib/api";

interface Partner {
  id: string;
  name: string;
  subName: string;
  type: string;
  email: string;
  phone: string;
  country: string;
  donated: number;
  projects: number;
  loginEnabled: boolean;
  status: string;
}

export default function PartnersPage() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api<{ partners: Partner[] }>("/partners").then((d) => setPartners(d.partners));
  }, []);

  const filtered = partners.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        label="Partners"
        title="Partners & Donors"
        description="Foundations, churches, companies and individuals — the people fueling Anugrah's mission."
        action={<button className="btn-dark"><Plus className="h-4 w-4" /> Add Partner</button>}
      />

      <TableWrap
        count={`${filtered.length} partners`}
        filter={
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search partners..." className="rounded-lg border border-slate-200 py-2 pl-9 pr-4 text-sm outline-none" />
            </div>
            <select className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option>All types</option></select>
          </div>
        }
      >
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50/50">
            <tr>
              <Th>Partner</Th><Th>Type</Th><Th>Contact</Th><Th>Country</Th>
              <Th>Donated</Th><Th>Projects</Th><Th>Login</Th><Th>Status</Th><Th>Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/50">
                <Td>
                  <p className="font-semibold text-slate-900">{p.name}</p>
                  <p className="text-xs text-slate-400">{p.subName}</p>
                </Td>
                <Td><span className="badge-gray">{p.type}</span></Td>
                <Td>
                  <p>{p.email}</p>
                  <p className="text-xs text-slate-400">{p.phone}</p>
                </Td>
                <Td>{p.country}</Td>
                <Td className="font-medium">{formatRupiah(p.donated)}</Td>
                <Td>{p.projects}</Td>
                <Td>
                  {p.loginEnabled ? (
                    <span className="flex items-center gap-1 text-xs text-slate-600"><Key className="h-3 w-3" /> Enabled</span>
                  ) : "—"}
                </Td>
                <Td><span className="badge-green"><StatusDot color="bg-emerald-500" /> {p.status}</span></Td>
                <Td><button className="text-slate-400"><MoreHorizontal className="h-4 w-4" /></button></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </div>
  );
}
