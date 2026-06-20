import { useEffect, useState } from "react";
import { Plus, MoreHorizontal, Eye } from "lucide-react";
import { PageHeader, TableWrap, Th, Td, StatusDot } from "../components/ui/PageHeader";
import { api } from "../lib/api";

interface Report {
  id: string;
  title: string;
  type: string;
  partner: string;
  project: string;
  period: string;
  visibility: string;
  status: string;
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);

  useEffect(() => {
    api<{ reports: Report[] }>("/reports").then((d) => setReports(d.reports));
  }, []);

  return (
    <div>
      <PageHeader
        label="Reports"
        title="Reports & Partner Briefs"
        description="Compile project performance, financials and photos into shareable reports."
        action={<button className="btn-dark"><Plus className="h-4 w-4" /> New Report</button>}
      />

      <TableWrap count={`${reports.length} reports`} filter={<select className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option>All types</option></select>}>
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50/50">
            <tr>
              <Th>Title</Th><Th>Type</Th><Th>Partner</Th><Th>Project</Th>
              <Th>Period</Th><Th>Visibility</Th><Th>Status</Th><Th>Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reports.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/50">
                <Td className="font-medium">{r.title}</Td>
                <Td>{r.type}</Td>
                <Td>{r.partner}</Td>
                <Td>{r.project}</Td>
                <Td>{r.period}</Td>
                <Td><span className="badge-yellow"><Eye className="h-3 w-3" /> {r.visibility}</span></Td>
                <Td>
                  <span className={r.status === "Published" ? "badge-green" : "badge-gray"}>
                    <StatusDot color={r.status === "Published" ? "bg-emerald-500" : "bg-slate-400"} /> {r.status}
                  </span>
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
