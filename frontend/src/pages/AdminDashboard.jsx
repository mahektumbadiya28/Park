import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, MapPin, BarChart3, TrendingUp, ShieldAlert, LayoutDashboard, Settings } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import API from '../services/api';

const NAV = [
  { icon: LayoutDashboard, label: 'Overview', to: '/admin' },
  { icon: Users, label: 'Users', to: '/admin' },
  { icon: MapPin, label: 'Spots', to: '/admin' },
  { icon: BarChart3, label: 'Analytics', to: '/admin' },
  { icon: Settings, label: 'Settings', to: '/admin' },
];

const roleVariant = { car_owner: 'info', space_provider: 'purple', valet_driver: 'warning', admin: 'danger' };

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [search, setSearch] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [s, u] = await Promise.all([API.get('/admin/stats'), API.get('/admin/users')]);
        setStats(s.data.data);
        setUsers(u.data.data || []);
      } catch {
        setStats({ totalUsers: 0, totalSpots: 0, totalBookings: 0, totalRevenue: 0, pendingSpots: 0 });
      } finally { setLoading(false); }
    })();
  }, []);

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const TABS = ['overview', 'users', 'approvals'];

  return (
    <DashboardLayout navItems={NAV} title="Admin Console">
      <div className="mb-8">
        <h2 className="text-2xl font-black text-[var(--text-primary)]">Command Center ⚡</h2>
        <p className="text-[var(--text-muted)] mt-1">Monitor platform health, manage users, and approve spots.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[var(--bg-card-hover)] p-1 rounded-xl mb-8 w-fit">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${
              activeTab === tab
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <>
          {stats?.pendingSpots > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/25 text-amber-500 p-4 rounded-xl text-sm font-semibold mb-6"
            >
              <ShieldAlert className="w-5 h-5" />
              {stats.pendingSpots} parking spot(s) awaiting your approval. Switch to the "Approvals" tab.
            </motion.div>
          )}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {loading ? (
              [1,2,3,4].map(i => <div key={i} className="skeleton h-28 rounded-2xl" />)
            ) : stats && [
              { title: 'Total Users', value: stats.totalUsers, icon: Users, color: 'indigo' },
              { title: 'Total Spots', value: stats.totalSpots, icon: MapPin, color: 'purple' },
              { title: 'Total Bookings', value: stats.totalBookings, icon: BarChart3, color: 'cyan' },
              { title: 'Revenue (₹)', value: stats.totalRevenue, icon: TrendingUp, color: 'green' },
            ].map((s, i) => (
              <StatCard key={s.title} {...s} delay={i * 0.1} />
            ))}
          </div>
        </>
      )}

      {activeTab === 'users' && (
        <div>
          <div className="mb-4">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search users by name or email…"
              className="input-premium text-sm px-4 max-w-sm"
            />
          </div>
          <div className="card-premium overflow-hidden">
            {loading ? (
              <div className="p-6 space-y-3">{[1,2,3].map(i => <div key={i} className="skeleton h-14 w-full" />)}</div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-color)] text-left">
                    <th className="p-4 font-semibold text-[var(--text-muted)] text-xs uppercase tracking-wider">User</th>
                    <th className="p-4 font-semibold text-[var(--text-muted)] text-xs uppercase tracking-wider hidden sm:table-cell">Email</th>
                    <th className="p-4 font-semibold text-[var(--text-muted)] text-xs uppercase tracking-wider">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(u => (
                    <tr key={u._id} className="border-b border-[var(--border-color)] last:border-0 hover:bg-[var(--bg-card-hover)] transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {u.name?.[0]?.toUpperCase() || 'U'}
                          </div>
                          <span className="font-semibold text-[var(--text-primary)]">{u.name}</span>
                        </div>
                      </td>
                      <td className="p-4 text-[var(--text-muted)] hidden sm:table-cell">{u.email}</td>
                      <td className="p-4">
                        <Badge variant={roleVariant[u.role] || 'default'}>{u.role}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeTab === 'approvals' && (
        <div className="card-premium py-16 text-center">
          <ShieldAlert className="w-10 h-10 mx-auto mb-3 text-[var(--text-muted)] opacity-40" />
          <p className="font-semibold text-[var(--text-primary)]">Approval System</p>
          <p className="text-sm text-[var(--text-muted)]">Spot approval controls will be displayed here.</p>
        </div>
      )}
    </DashboardLayout>
  );
}
