import { useState, useMemo, useEffect } from 'react';
import EmptyState from '../../../../components/EmptyState';
import { useApp } from '../../../../context/AppContext';
import { formatDate } from '../../../../utils/storage';
import { Search, User, Mail, Phone, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

const UsersAll = () => {
  const { state, currentUser, syncAllUsers } = useApp();
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    if (currentUser && currentUser.token) {
      syncAllUsers(currentUser.token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.token]);

  // Reset page to 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const normalUsers = useMemo(() => {
    const users = state.users || [];
    return users.filter(
      (u) => {
        const roles = u.roles || [];
        return !roles.includes('SUPERADMIN') && !roles.includes('SUPER_ADMIN');
      }
    );
  }, [state.users]);

  const filteredUsers = useMemo(() => {
    return normalUsers.filter(
      (u) =>
        u.name?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase()) ||
        u.phoneNumber?.toLowerCase().includes(search.toLowerCase())
    );
  }, [normalUsers, search]);

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredUsers.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredUsers, currentPage, itemsPerPage]);

  return (
    <div className="space-y-6">
      <div className="page-header">
        <p className="breadcrumb-label">Management</p>
        <h2>All Users</h2>
        <p>Manage passenger accounts registered on the platform.</p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" />
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#00D6CC] transition"
            onFocus={(e) => e.target.style.borderColor = '#00D6CC'}
            onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
          />
        </div>
      </div>

      {filteredUsers.length ? (
        <div className="card card-table p-2">
          <div className="card-body table-responsive">
            <table className="table table-bordered table-striped mb-0">
              <thead>
                <tr>
                  <th className="font-bold text-slate-400">User</th>
                  <th className="font-bold text-slate-400">Phone</th>
                  <th className="font-bold text-slate-400">Email</th>
                  <th className="font-bold text-slate-400 text-center">Role</th>
                  <th className="font-bold text-slate-400 text-center">Status</th>
                  <th className="font-bold text-slate-400">Registered</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/40 transition-colors">
                    {/* USER column */}
                    <td>
                      <div className="flex items-center gap-3">
                        {u.avatar ? (
                          <img
                            src={u.avatar}
                            alt={u.name}
                            className="h-9 w-9 rounded-xl object-cover border border-slate-100"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "https://st2.depositphotos.com/1006318/5909/v/450/depositphotos_59094701-stock-illustration-businessman-profile-icon.jpg";
                            }}
                          />
                        ) : (
                          <div
                            className="h-9 w-9 rounded-xl flex items-center justify-center font-bold text-sm uppercase text-white"
                            style={{ backgroundColor: '#031E3C' }}
                          >
                            {u.name.slice(0, 2)}
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{u.name}</div>
                          <div className="text-xs text-slate-400 mt-0.5 font-mono">ID: {u.id}</div>
                        </div>
                      </div>
                    </td>

                    {/* PHONE column */}
                    <td className="text-slate-700 font-semibold text-xs leading-5">
                      <div className="flex items-center gap-1.5">
                        <Phone size={12} className="text-slate-400" />
                        {u.phoneNumber}
                      </div>
                    </td>

                    {/* EMAIL column */}
                    <td className="text-slate-600 text-xs">
                      <div className="flex items-center gap-1.5">
                        <Mail size={12} className="text-slate-400" />
                        {u.email}
                      </div>
                    </td>

                    {/* ROLE column */}
                    <td className="text-center">
                      {(u.roles || []).map((r, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center justify-center rounded-full border px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider mx-0.5"
                          style={{ color: '#031E3C', borderColor: 'rgba(3, 30, 60, 0.2)', backgroundColor: 'rgba(3, 30, 60, 0.04)' }}
                        >
                          {r}
                        </span>
                      ))}
                    </td>

                    {/* STATUS column */}
                    <td className="text-center align-middle">
                      {u.isActive ? (
                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold ring-1 ring-emerald-200 text-emerald-700">
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-slate-50 px-2.5 py-1 text-xs font-semibold ring-1 ring-slate-200 text-slate-600">
                          Inactive
                        </span>
                      )}
                    </td>

                    {/* REGISTERED column */}
                    <td className="text-slate-500 font-semibold text-xs leading-5">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={12} className="text-slate-400" />
                        {formatDate(u.createdAt)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table Pagination Footer */}
          {filteredUsers.length > 0 && (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-t border-slate-100 py-4 px-6 bg-slate-50/20 text-xs font-medium text-slate-500">
              <span>
                Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredUsers.length)} to{' '}
                {Math.min(currentPage * itemsPerPage, filteredUsers.length)} of {filteredUsers.length} entries
              </span>
              <div className="flex items-center gap-1.5 self-end">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:text-slate-300 disabled:hover:bg-white transition"
                >
                  <ChevronLeft size={14} />
                </button>
                {Array.from({ length: totalPages || 1 }).map((_, index) => {
                  const pageNum = index + 1;
                  const isActive = currentPage === pageNum;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`h-7 w-7 rounded-lg flex items-center justify-center font-bold text-xs transition ${
                        isActive
                          ? 'text-white shadow-sm'
                          : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
                      }`}
                      style={isActive ? { backgroundColor: '#00D6CC', borderColor: '#00D6CC' } : {}}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages || 1))}
                  disabled={currentPage === (totalPages || 1)}
                  className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:text-slate-300 disabled:hover:bg-white transition"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <EmptyState title="No users found" message="No registered passenger accounts match the search criteria." />
      )}
    </div>
  );
};

export default UsersAll;
