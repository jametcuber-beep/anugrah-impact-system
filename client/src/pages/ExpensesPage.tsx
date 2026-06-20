import { useEffect, useState } from "react";
import { Plus, MoreHorizontal, Eye, EyeOff, Search } from "lucide-react";
import { PageHeader, TableWrap, Th, Td, StatusDot } from "../components/ui/PageHeader";
import { api, formatRupiah } from "../lib/api";

interface Expense {
  id: string;
  project: string;
  category: string;
  amount: number;
  date: string;
  vendor: string;
  invoice: string;
  status: string;
  visibility: string;
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    api<{ expenses: Expense[] }>("/expenses").then((d) => setExpenses(d.expenses));
  }, []);

  const filtered = expenses.filter((e) =>
    e.vendor.toLowerCase().includes(search.toLowerCase()) ||
    e.project.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        label="Expenses"
        title="Project Expenses"
        description="Track approved spend, reconcile invoices, and decide what partners see."
        action={<button className="btn-dark"><Plus className="h-4 w-4" /> Record Expense</button>}
      />

      <TableWrap
        count={`${filtered.length} records`}
        filter={
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search vendor, project, category..." className="rounded-lg border border-slate-200 py-2 pl-9 pr-4 text-sm outline-none" />
            </div>
            <select className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option>All statuses</option></select>
          </div>
        }
      >
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50/50">
            <tr>
              <Th>ID</Th><Th>Project</Th><Th>Category</Th><Th>Amount</Th>
              <Th>Date</Th><Th>Vendor</Th><Th>Invoice</Th><Th>Status</Th><Th>Visibility</Th><Th>Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((e) => (
              <tr key={e.id} className="hover:bg-slate-50/50">
                <Td className="font-mono text-xs">{e.id}</Td>
                <Td>{e.project}</Td>
                <Td><span className="badge-gray">{e.category}</span></Td>
                <Td className="font-semibold">{formatRupiah(e.amount)}</Td>
                <Td>{e.date}</Td>
                <Td>{e.vendor}</Td>
                <Td className="font-mono text-xs">{e.invoice}</Td>
                <Td>
                  <span className={e.status === "Approved" ? "badge-green" : "badge-blue"}>
                    <StatusDot color={e.status === "Approved" ? "bg-emerald-500" : "bg-blue-500"} /> {e.status}
                  </span>
                </Td>
                <Td>
                  {e.visibility === "Partner" ? (
                    <span className="badge-yellow"><Eye className="h-3 w-3" /> Partner</span>
                  ) : (
                    <span className="badge-gray"><EyeOff className="h-3 w-3" /> Internal</span>
                  )}
                </Td>
                <Td><button className="text-slate-400"><MoreHorizontal className="h-4 w-4" /></button></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </div>
  );
}
