import { useEffect, useState } from "react";
import { Plus, MoreHorizontal, Search } from "lucide-react";
import { PageHeader, TableWrap, Th, Td, StatusDot } from "../components/ui/PageHeader";
import { api, formatRupiah } from "../lib/api";

interface Donation {
  id: string;
  partner: string;
  program: string;
  programSub: string;
  amount: number;
  date: string;
  method: string;
  reference: string;
  status: string;
  receipt: string;
}

const statusBadge: Record<string, string> = {
  Verified: "badge-green",
  Received: "badge-blue",
  Pending: "badge-orange",
};

export default function DonationsPage() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api<{ donations: Donation[] }>("/donations").then((d) => setDonations(d.donations));
  }, []);

  const filtered = donations.filter((d) =>
    d.partner.toLowerCase().includes(search.toLowerCase()) ||
    d.reference.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        label="Donations"
        title="Donations Ledger"
        description="Track every gift — verify, reconcile and generate partner receipts."
        action={<button className="btn-dark"><Plus className="h-4 w-4" /> Record Donation</button>}
      />

      <TableWrap
        count={`${filtered.length} records`}
        filter={
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by partner, reference..." className="rounded-lg border border-slate-200 py-2 pl-9 pr-4 text-sm outline-none" />
            </div>
            <select className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option>All statuses</option></select>
          </div>
        }
      >
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50/50">
            <tr>
              <Th>ID</Th><Th>Partner</Th><Th>Program / Project</Th><Th>Amount</Th>
              <Th>Date</Th><Th>Method</Th><Th>Reference</Th><Th>Status</Th><Th>Receipt</Th><Th>Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((d) => (
              <tr key={d.id} className="hover:bg-slate-50/50">
                <Td className="font-mono text-xs">{d.id}</Td>
                <Td className="font-medium">{d.partner}</Td>
                <Td>
                  <p>{d.program}</p>
                  <p className="text-xs text-slate-400">{d.programSub}</p>
                </Td>
                <Td className="font-semibold">{formatRupiah(d.amount)}</Td>
                <Td>{d.date}</Td>
                <Td>{d.method}</Td>
                <Td className="font-mono text-xs">{d.reference}</Td>
                <Td><span className={statusBadge[d.status]}><StatusDot color={d.status === "Verified" ? "bg-emerald-500" : d.status === "Received" ? "bg-blue-500" : "bg-orange-500"} /> {d.status}</span></Td>
                <Td>{d.receipt === "Issued" ? <span className="badge-green">Issued</span> : "—"}</Td>
                <Td><button className="text-slate-400"><MoreHorizontal className="h-4 w-4" /></button></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </div>
  );
}
