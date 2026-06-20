import { useEffect, useState } from "react";
import { Plus, MoreHorizontal, Eye, EyeOff, Image } from "lucide-react";
import { PageHeader, TableWrap, Th, Td, StatusDot } from "../components/ui/PageHeader";
import { api } from "../lib/api";

interface Update {
  id: string;
  title: string;
  project: string;
  date: string;
  progress: number;
  status: string;
  visibility: string;
  media: number;
}

export default function UpdatesPage() {
  const [updates, setUpdates] = useState<Update[]>([]);

  useEffect(() => {
    api<{ updates: Update[] }>("/updates").then((d) => setUpdates(d.updates));
  }, []);

  return (
    <div>
      <PageHeader
        label="Project Updates"
        title="Updates & Field Reports"
        description="Communicate progress to your team and partners — with proof, photos, and percent complete."
        action={<button className="btn-dark"><Plus className="h-4 w-4" /> New Update</button>}
      />

      <TableWrap count={`${updates.length} updates`} filter={<select className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option>All statuses</option></select>}>
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50/50">
            <tr>
              <Th>Title</Th><Th>Project</Th><Th>Date</Th><Th>Progress</Th>
              <Th>Status</Th><Th>Visibility</Th><Th>Media</Th><Th>Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {updates.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50/50">
                <Td className="max-w-xs font-medium">{u.title}</Td>
                <Td>{u.project}</Td>
                <Td>{u.date}</Td>
                <Td>{u.progress}%</Td>
                <Td>
                  <span className={u.status === "Published" ? "badge-green" : "badge-gray"}>
                    <StatusDot color={u.status === "Published" ? "bg-emerald-500" : "bg-slate-400"} /> {u.status}
                  </span>
                </Td>
                <Td>
                  {u.visibility === "Partner" ? (
                    <span className="badge-yellow"><Eye className="h-3 w-3" /> Partner</span>
                  ) : (
                    <span className="badge-gray"><EyeOff className="h-3 w-3" /> Internal</span>
                  )}
                </Td>
                <Td><span className="flex items-center gap-1 text-slate-500"><Image className="h-4 w-4" /> {u.media}</span></Td>
                <Td><button className="text-slate-400"><MoreHorizontal className="h-4 w-4" /></button></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </div>
  );
}
