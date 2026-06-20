import { useEffect, useState } from "react";
import { MoreHorizontal, Search } from "lucide-react";
import { PageHeader, TableWrap, Th, Td, StatusDot } from "../components/ui/PageHeader";
import { api, formatRupiah } from "../lib/api";

interface Receipt {
  id: string;
  partner: string;
  amount: number;
  donationDate: string;
  project: string;
  status: string;
  generated: string;
}

export default function ReceiptsPage() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api<{ receipts: Receipt[] }>("/receipts").then((d) => setReceipts(d.receipts));
  }, []);

  const filtered = receipts.filter((r) =>
    r.partner.toLowerCase().includes(search.toLowerCase()) ||
    r.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        label="Receipts"
        title="Donation Receipts"
        description="Branded receipts auto-numbered from settings, ready to send or download."
      />

      <TableWrap
        count={`${filtered.length} receipts`}
        filter={
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by number or partner..." className="rounded-lg border border-slate-200 py-2 pl-9 pr-4 text-sm outline-none" />
          </div>
        }
      >
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50/50">
            <tr>
              <Th>Number</Th><Th>Partner</Th><Th>Amount</Th><Th>Donation Date</Th>
              <Th>Project</Th><Th>Status</Th><Th>Generated</Th><Th>Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/50">
                <Td className="font-mono text-xs font-medium">{r.id}</Td>
                <Td>{r.partner}</Td>
                <Td className="font-semibold">{formatRupiah(r.amount)}</Td>
                <Td>{r.donationDate}</Td>
                <Td>{r.project}</Td>
                <Td>
                  <span className={r.status === "Sent" ? "badge-green" : "badge-blue"}>
                    <StatusDot color={r.status === "Sent" ? "bg-emerald-500" : "bg-blue-500"} /> {r.status}
                  </span>
                </Td>
                <Td>{r.generated}</Td>
                <Td><button className="text-slate-400"><MoreHorizontal className="h-4 w-4" /></button></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </div>
  );
}
