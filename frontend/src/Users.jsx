import { useEffect, useMemo, useState } from "react";
import api from "./api";
import UserModal from "./UserModal";
import ConfirmDialog from "./ConfirmDialog";
import {
  AlertIcon,
  CheckIcon,
  LogoutIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  UserCheckIcon,
  UserPlusIcon,
  UsersIcon,
} from "./icons";

const AVATAR_COLORS = [
  "bg-indigo-500",
  "bg-emerald-500",
  "bg-rose-500",
  "bg-amber-500",
  "bg-sky-500",
  "bg-violet-500",
  "bg-teal-500",
  "bg-pink-500",
];

const avatarColor = (s) =>
  AVATAR_COLORS[
    s.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0) %
      AVATAR_COLORS.length
  ];

const initials = (name) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

const formatDate = (d) =>
  new Date(d).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function Users({ creds, onLogout, onCredsChange }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // { user: null } = add, { user } = edit
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState(null);

  const me = creds.email.toLowerCase();
  const isMe = (u) => u.email.toLowerCase() === me;

  const handleError = (err) => {
    // credentials no longer valid -> back to login
    if (err.response?.status === 401) return onLogout();
    setToast({
      type: "error",
      message: err.response?.data?.message || "Request failed",
    });
  };

  const load = async () => {
    try {
      const { data } = await api.get("/users");
      setUsers(data);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [users, search]);

  // used by UserModal; throws on failure so the modal can show the message
  const saveUser = async (payload) => {
    try {
      if (modal.user) {
        const { data } = await api.put(`/users/${modal.user._id}`, payload);
        if (isMe(modal.user)) {
          const emailChanged = data.email.toLowerCase() !== me;
          if (emailChanged || payload.password) {
            onCredsChange(data.email, payload.password || creds.password);
          }
        }
        setToast({ type: "success", message: "User updated" });
      } else {
        await api.post("/users", payload);
        setToast({ type: "success", message: "User created" });
      }
      setModal(null);
      await load();
    } catch (err) {
      if (err.response?.status === 401) onLogout();
      throw err;
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/users/${deleting._id}`);
      if (isMe(deleting)) return onLogout(); // deleted own account
      setToast({ type: "success", message: "User deleted" });
      setDeleting(null);
      await load();
    } catch (err) {
      setDeleting(null);
      handleError(err);
    }
  };

  const stats = [
    {
      label: "Total users",
      value: users.length,
      icon: UsersIcon,
      tone: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Newest member",
      value: users[0]?.name ?? "—",
      icon: UserPlusIcon,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Signed in as",
      value: creds.email,
      icon: UserCheckIcon,
      tone: "bg-violet-50 text-violet-600",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <UsersIcon className="h-5 w-5" />
            </div>
            <h1 className="text-lg font-bold text-slate-900">User Management</h1>
          </div>
          <button
            onClick={onLogout}
            className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <LogoutIcon className="h-4 w-4" />
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        {/* Stat cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, icon: Icon, tone }) => (
            <div
              key={label}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tone}`}
              >
                <Icon className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  {label}
                </p>
                <p className="truncate text-lg font-semibold text-slate-900">
                  {value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Table card */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or email"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
            </div>
            <button
              onClick={() => setModal({ user: null })}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700"
            >
              <PlusIcon className="h-4 w-4" />
              Add user
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500">
              {search ? `No users match "${search}"` : "No users yet"}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">User</th>
                    <th className="hidden px-5 py-3 font-semibold sm:table-cell">
                      Joined
                    </th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((u) => (
                    <tr key={u._id} className="transition hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${avatarColor(
                              u.name
                            )}`}
                          >
                            {initials(u.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="flex items-center gap-2 font-medium text-slate-900">
                              <span className="truncate">{u.name}</span>
                              {isMe(u) && (
                                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-600">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="truncate text-slate-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="hidden px-5 py-3 text-slate-600 sm:table-cell">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            onClick={() => setModal({ user: u })}
                            aria-label={`Edit ${u.name}`}
                            title="Edit"
                            className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeleting(u)}
                            aria-label={`Delete ${u.name}`}
                            title="Delete"
                            className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && users.length > 0 && (
            <div className="border-t border-slate-200 px-5 py-3 text-xs text-slate-500">
              Showing {filtered.length} of {users.length} users
            </div>
          )}
        </div>
      </main>

      {modal && (
        <UserModal
          user={modal.user}
          onClose={() => setModal(null)}
          onSubmit={saveUser}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          message={
            isMe(deleting)
              ? "This is your own account. It will be deleted and you will be logged out."
              : "This user will be permanently removed. This action cannot be undone."
          }
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}

      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${
            toast.type === "success" ? "bg-emerald-600" : "bg-red-600"
          }`}
        >
          {toast.type === "success" ? (
            <CheckIcon className="h-5 w-5" />
          ) : (
            <AlertIcon className="h-5 w-5" />
          )}
          {toast.message}
        </div>
      )}
    </div>
  );
}