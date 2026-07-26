import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Car, Clock, CheckCircle, LayoutDashboard, Settings, Briefcase } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { listAvailableJobs, bookingAction } from '../services/parking';

const NAV = [
  { icon: LayoutDashboard, label: 'Dashboard', to: '/valet' },
  { icon: Briefcase, label: 'Available Jobs', to: '/valet' },
  { icon: Settings, label: 'Settings', to: '/valet' },
];

export default function ValetDashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchJobs = async () => {
    try {
      const data = await listAvailableJobs();
      setJobs(Array.isArray(data) ? data : data.data || []);
    } catch { setJobs([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchJobs(); }, []);

  const handleAction = async (id, action) => {
    setActionLoading(id + action);
    try { await bookingAction(id, action); fetchJobs(); }
    catch (e) { alert('Action failed: ' + e.message); }
    finally { setActionLoading(null); }
  };

  const accepted = jobs.filter(j => j.status === 'confirmed').length;
  const pending = jobs.filter(j => j.status === 'pending').length;

  return (
    <DashboardLayout navItems={NAV} title="Valet Command">
      <div className="mb-8">
        <h2 className="text-2xl font-black text-[var(--text-primary)]">Job Board 🔑</h2>
        <p className="text-[var(--text-muted)] mt-1">Accept jobs, inspect vehicles, and complete bookings.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <StatCard title="Total Jobs" value={jobs.length} icon={Briefcase} color="purple" delay={0} />
        <StatCard title="Open" value={pending} icon={Clock} color="cyan" delay={0.1} />
        <StatCard title="Accepted" value={accepted} icon={CheckCircle} color="green" delay={0.2} />
      </div>

      {/* Job List */}
      <div className="space-y-4">
        {loading ? (
          [1,2,3].map(i => <div key={i} className="skeleton h-44 w-full rounded-2xl" />)
        ) : jobs.length === 0 ? (
          <div className="card-premium py-16 text-center">
            <Car className="w-10 h-10 mx-auto mb-3 text-[var(--text-muted)] opacity-40" />
            <p className="font-semibold text-[var(--text-primary)]">No jobs right now</p>
            <p className="text-sm text-[var(--text-muted)]">New bookings will appear here automatically.</p>
          </div>
        ) : (
          jobs.map((job, i) => (
            <motion.div
              key={job._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className="card-premium p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="font-bold text-[var(--text-primary)]">{job.parking_spot?.address || 'Parking Spot'}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(job.startTime).toLocaleString()} → {new Date(job.endTime).toLocaleString()}
                  </p>
                  {job.car_owner && (
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      Customer: <span className="font-semibold text-[var(--text-primary)]">{job.car_owner.name}</span>
                    </p>
                  )}
                </div>
                <Badge variant={job.status === 'pending' ? 'warning' : job.status === 'confirmed' ? 'info' : 'success'}>
                  {job.status}
                </Badge>
              </div>

              {/* Inspection checklist */}
              <div className="bg-[var(--bg-card-hover)] rounded-xl p-4 mb-4">
                <p className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-3">Pre-Inspection Checklist</p>
                <div className="grid grid-cols-2 gap-2">
                  {['Front — No Damage', 'Back — No Damage', 'Left Side — Clear', 'Right Side — Clear'].map(side => (
                    <label key={side} className="flex items-center gap-2.5 text-sm cursor-pointer text-[var(--text-secondary)]">
                      <input type="checkbox" className="rounded accent-indigo-500 w-4 h-4" />
                      {side}
                    </label>
                  ))}
                </div>
                <textarea
                  placeholder="Any visible damage notes…"
                  className="mt-3 input-premium text-xs px-3 py-2 h-16 resize-none"
                />
              </div>

              <div className="flex gap-3">
                {job.status === 'pending' && (
                  <Button
                    variant="primary"
                    className="flex-1"
                    loading={actionLoading === job._id + 'accept'}
                    onClick={() => handleAction(job._id, 'accept')}
                  >
                    Accept Job
                  </Button>
                )}
                {job.status === 'confirmed' && (
                  <Button
                    variant="success"
                    icon={CheckCircle}
                    className="flex-1"
                    loading={actionLoading === job._id + 'complete'}
                    onClick={() => handleAction(job._id, 'complete')}
                  >
                    Mark Complete
                  </Button>
                )}
              </div>
            </motion.div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
}
