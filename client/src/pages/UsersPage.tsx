import { useEffect, useState } from "react";
import { Plus, Pencil, Ban, Trash2 } from "lucide-react";
import { PageHeader, TableWrap, Th, Td, StatusDot } from "../components/ui/PageHeader";
import { api } from "../lib/api";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  lastLogin: string;
  initials: string;
}

const avatarColors = ["bg-slate-800", "bg-blue-600", "bg-emerald-600", "bg-purple-600"];

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    api<{ users: User[] }>("/users").then((d) => setUsers(d.users));
  }, []);

  return (
    <div>
      <PageHeader
        label="Users"
        title="Team & Access"
        description="Manage who has access to the Anugrah admin and partner portal."
        action={<button className="btn-dark"><Plus className="h-4 w-4" /> Add User</button>}
      />

      <TableWrap>
        <table className="w-full">
          <thead className="border-b border-slate-100 bg-slate-50/50">
            <tr>
              <Th>Name</Th><Th>Email</Th><Th>Role</Th><Th>Status</Th><Th>Last Login</Th><Th>Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u, i) => (
              <tr key={u.id} className="hover:bg-slate-50/50">
                <Td>
                  <div className="flex items-center gap-3">
                    <div className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold text-white ${avatarColors[i % avatarColors.length]}`}>
                      {u.initials}
                    </div>
                    <span className="font-medium">{u.name}</span>
                  </div>
                </Td>
                <Td>{u.email}</Td>
                <Td><span className="badge-gray">{u.role}</span></Td>
                <Td><span className="badge-green"><StatusDot color="bg-emerald-500" /> {u.status}</span></Td>
                <Td>{u.lastLogin}</Td>
                <Td>
                  <div className="flex items-center gap-2">
                    <button className="text-slate-400 hover:text-slate-600"><Pencil className="h-4 w-4" /></button>
                    <button className="text-slate-400 hover:text-slate-600"><Ban className="h-4 w-4" /></button>
                    <button className="text-red-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrap>
    </div>
  );
}
