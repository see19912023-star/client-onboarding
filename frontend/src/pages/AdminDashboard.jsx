import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Users, TrendingUp, CheckCircle2, Clock, Search, ChevronRight, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import AdminLayout from '../components/dashboard/AdminLayout';
import { StatusBadge, Spinner, EmptyState } from '../components/ui';

function StatCard({ icon: Icon, label, value, color, loading }) {
  const colors = {
    violet:  'bg-violet-50 text-violet-600',
    amber:   'bg-amber-50 text-amber-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    ink:     'bg-ink-100 text-ink-500',
  };
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${colors[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs font-semibold text-ink-400 uppercase tracking-wide">{label}</p>
        {loading
          ? <div className="w-10 h-6 bg-ink-100 rounded animate-pulse mt-1" />
          : <p className="font-display text-2xl font-bold text-ink-900">{value ?? '—'}</p>}
      </div>
    </div>
  );
}

function FilterPill({ label, active, onClick }) {
  return (
    <button onClick={onClick} className={`px-3.5 py-1.5 rounded-full text-sm font-medium border transition-all ${
      active ? 'bg-ink-900 text-white border-ink-900' : 'bg-white text-ink-500 border-ink-200 hover:border-ink-400'}`}>
      {label}
    </button>
  );
}

const STATUS_FILTERS = ['All', 'New', 'In Progress', 'Completed'];
const PER_PAGE = 15;

export default function AdminDashboard() {
  const [stats,   setStats]   = useState(null);
  const [clients, setClients] = useState([]);
  const [total,   setTotal]   = useState(0);
  const [search,  setSearch]  = useState('');
  const [status,  setStatus]  = useState('');
  const [page,    setPage]    = useState(1);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    api.get('/clients/stats')
      .then(r => setStats(r.data.stats))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setStatsLoading(false));
  }, []);

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page, limit: PER_PAGE,
        ...(search && { search }),
        ...(status && status !== 'All' && { status }),
      });
      const r = await api.get(`/clients?${params}`);
      setClients(r.data.clients);
      setTotal(r.data.total);
    } catch { toast.error('Failed to load clients'); }
    finally { setLoading(false); }
  }, [search, status, page]);

  useEffect(() => { fetchClients(); }, [fetchClients]);
  useEffect(() => { setPage(1); }, [search, status]);

  const totalPages = Math.ceil(total / PER_PAGE);

  return (
    <AdminLayout>
      <div className="p-8 space-y-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-ink-950">Dashboard</h1>
            <p className="text-sm text-ink-400 mt-1">Manage and track all client onboarding submissions.</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={fetchClients} className="btn-secondary" title="Refresh">
              <RefreshCw className="w-4 h-4" />
            </button>
            <Link to="/" target="_blank" className="btn-primary">+ Share Form</Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Users}        label="Total Clients"  value={stats?.submitted_count}   color="ink"     loading={statsLoading} />
          <StatCard icon={TrendingUp}   label="New"            value={stats?.new_count}          color="violet"  loading={statsLoading} />
          <StatCard icon={Clock}        label="In Progress"    value={stats?.in_progress_count}  color="amber"   loading={statsLoading} />
          <StatCard icon={CheckCircle2} label="Completed"      value={stats?.completed_count}    color="emerald" loading={statsLoading} />
        </div>

        {/* Client table */}
        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-ink-100 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-300" />
              <input type="text" placeholder="Search name, email, company…" value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-ink-200 bg-ink-50/50 focus:bg-white focus:border-violet focus:outline-none focus:ring-2 focus:ring-violet/20 transition-all" />
            </div>
            <div className="flex gap-2 flex-wrap">
              {STATUS_FILTERS.map(s => (
                <FilterPill key={s} label={s} active={status === s || (s === 'All' && !status)} onClick={() => setStatus(s === 'All' ? '' : s)} />
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-100 bg-ink-50/50">
                  {['Client', 'Company', 'Services', 'Budget', 'Status', 'Submitted', ''].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-ink-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="py-16 text-center"><Spinner size="lg" /></td></tr>
                ) : clients.length === 0 ? (
                  <tr><td colSpan={7}>
                    <EmptyState icon={Users} title="No clients found"
                      description={search ? 'Try adjusting your search.' : 'No submissions yet. Share your form link to get started.'} />
                  </td></tr>
                ) : clients.map(c => (
                  <tr key={c.id} className="border-b border-ink-50 hover:bg-violet-50/30 transition-colors group">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                          {c.first_name?.[0]}{c.last_name?.[0]}
                        </div>
                        <div>
                          <p className="font-medium text-ink-900">{c.first_name} {c.last_name}</p>
                          <p className="text-xs text-ink-400">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-ink-700">{c.company}</td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1">
                        {(c.services || []).slice(0, 2).map(s => <span key={s} className="px-2 py-0.5 bg-ink-100 text-ink-600 text-xs rounded-full">{s}</span>)}
                        {c.services?.length > 2 && <span className="px-2 py-0.5 bg-ink-100 text-ink-400 text-xs rounded-full">+{c.services.length - 2}</span>}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-ink-600 whitespace-nowrap">{c.budget_range}</td>
                    <td className="px-5 py-4"><StatusBadge status={c.status} /></td>
                    <td className="px-5 py-4 text-ink-400 text-xs whitespace-nowrap">
                      {c.submitted_at
                        ? new Date(c.submitted_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                        : <span className="italic">Draft</span>}
                    </td>
                    <td className="px-5 py-4">
                      <Link to={`/admin/clients/${c.id}`} className="inline-flex items-center gap-1 text-xs font-medium text-violet hover:text-violet-700 opacity-0 group-hover:opacity-100 transition-opacity">
                        View <ChevronRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-ink-100 flex items-center justify-between">
              <p className="text-sm text-ink-400">Showing {((page-1)*PER_PAGE)+1}–{Math.min(page*PER_PAGE, total)} of {total}</p>
              <div className="flex gap-2">
                <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1} className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40">Previous</button>
                <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages} className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
