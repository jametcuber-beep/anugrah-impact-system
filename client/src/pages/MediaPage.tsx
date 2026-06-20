import { useEffect, useState } from "react";
import { Upload, MoreHorizontal, Eye, FileText } from "lucide-react";
import { PageHeader } from "../components/ui/PageHeader";
import { api } from "../lib/api";

interface MediaItem {
  id: string;
  filename: string;
  project: string;
  date: string;
  category: string;
  visibility: string;
  type: string;
  url?: string;
}

export default function MediaPage() {
  const [media, setMedia] = useState<MediaItem[]>([]);

  useEffect(() => {
    api<{ media: MediaItem[] }>("/media").then((d) => setMedia(d.media));
  }, []);

  return (
    <div>
      <PageHeader
        label="Media Library"
        title="Photos, Videos & Proof"
        description="All media linked to projects — before/after photos, invoices, payment proofs and reports."
        action={<button className="btn-dark"><Upload className="h-4 w-4" /> Upload Media</button>}
      />

      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-2">
          <select className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option>All types</option></select>
          <select className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option>All projects</option></select>
        </div>
        <span className="text-sm text-slate-400">{media.length} files</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {media.map((m) => (
          <div key={m.id} className="card overflow-hidden">
            <div className="relative aspect-[4/3] bg-slate-100">
              {m.url ? (
                <img src={m.url} alt={m.filename} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <FileText className="h-12 w-12 text-slate-300" />
                </div>
              )}
              <span className="absolute left-2 top-2 rounded bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600">
                {m.category}
              </span>
            </div>
            <div className="p-3">
              <p className="truncate text-sm font-medium text-slate-900">{m.filename}</p>
              <p className="text-xs text-slate-400">{m.project}</p>
              <p className="text-xs text-slate-400">{m.date}</p>
              <div className="mt-2 flex items-center justify-between">
                <span className="badge-yellow"><Eye className="h-3 w-3" /> {m.visibility}</span>
                <button className="text-slate-400"><MoreHorizontal className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
