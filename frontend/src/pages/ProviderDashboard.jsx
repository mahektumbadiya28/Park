import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Plus, CheckCircle, XCircle, LayoutDashboard, BarChart2, Settings } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatCard from '../components/ui/StatCard';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { listMySpots, createSpot } from '../services/parking';

const NAV = [
  { icon: LayoutDashboard, label: 'Dashboard', to: '/provider' },
  { icon: MapPin, label: 'My Spots', to: '/provider' },
  { icon: BarChart2, label: 'Analytics', to: '/provider' },
  { icon: Settings, label: 'Settings', to: '/provider' },
];

export default function ProviderDashboard() {
  const [spots, setSpots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ address: '', pricePerHour: '', totalSlots: 1, latitude: '', longitude: '' });

  const fetchSpots = async () => {
    try {
      const data = await listMySpots();
      setSpots(Array.isArray(data) ? data : data.data || []);
    } catch { setSpots([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchSpots(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createSpot({ ...form, pricePerHour: Number(form.pricePerHour), totalSlots: Number(form.totalSlots) });
      setShowForm(false);
      setForm({ address: '', pricePerHour: '', totalSlots: 1, latitude: '', longitude: '' });
      fetchSpots();
    } catch (err) { alert('Error: ' + err.message); }
    finally { setSubmitting(false); }
  };

  const approved = spots.filter(s => s.isApproved).length;
  const earnings = spots.reduce((t, s) => t + (s.pricePerHour * 8 || 0), 0); // estimate

  return (
    <DashboardLayout navItems={NAV} title="Provider Hub">
      <div className="mb-8 flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-black text-[var(--text-primary)]">Space Management 🏠</h2>
          <p className="text-[var(--text-muted)] mt-1">List spaces, track earnings, manage availability.</p>
        </div>
        <Button icon={Plus} onClick={() => setShowForm(v => !v)}>
          {showForm ? 'Cancel' : 'Add New Spot'}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard title="Total Spots" value={spots.length} icon={MapPin} color="purple" delay={0} />
        <StatCard title="Approved" value={approved} icon={CheckCircle} color="green" delay={0.1} />
        <StatCard title="Est. Monthly" value={earnings} prefix="₹" icon={BarChart2} color="cyan" delay={0.2} />
      </div>

      {/* Add Spot Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="card-premium p-6 mb-6"
          >
            <h3 className="font-bold text-[var(--text-primary)] mb-5 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-indigo-500" /> New Parking Spot
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input label="Full Address" icon={MapPin} value={form.address} onChange={e => setForm(f => ({...f, address: e.target.value}))} required />
              <div className="grid grid-cols-2 gap-4">
                <input required type="number" value={form.pricePerHour} onChange={e => setForm(f => ({...f, pricePerHour: e.target.value}))} placeholder="Price per hour (₹)" className="input-premium text-sm px-4" />
                <input type="number" value={form.totalSlots} onChange={e => setForm(f => ({...f, totalSlots: e.target.value}))} placeholder="Total slots" min="1" className="input-premium text-sm px-4" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input value={form.latitude} onChange={e => setForm(f => ({...f, latitude: e.target.value}))} placeholder="Latitude (optional)" className="input-premium text-sm px-4" />
                <input value={form.longitude} onChange={e => setForm(f => ({...f, longitude: e.target.value}))} placeholder="Longitude (optional)" className="input-premium text-sm px-4" />
              </div>
              <div className="flex gap-3">
                <Button type="submit" loading={submitting} className="flex-1">{submitting ? 'Submitting…' : 'Submit for Approval'}</Button>
                <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spots List */}
      <div className="card-premium overflow-hidden">
        <div className="px-6 py-5 border-b border-[var(--border-color)] flex items-center justify-between">
          <h3 className="font-bold text-[var(--text-primary)]">My Spots</h3>
          <Badge variant="purple">{spots.length} listed</Badge>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">{[1,2,3].map(i => <div key={i} className="skeleton h-16 w-full" />)}</div>
        ) : spots.length === 0 ? (
          <div className="py-16 text-center">
            <MapPin className="w-10 h-10 mx-auto mb-3 text-[var(--text-muted)] opacity-40" />
            <p className="font-semibold text-[var(--text-primary)]">No spots listed yet</p>
            <p className="text-sm text-[var(--text-muted)] mb-4">Click "Add New Spot" to start earning!</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-color)]">
            {spots.map(spot => (
              <div key={spot._id} className="flex items-center justify-between px-6 py-4 hover:bg-[var(--bg-card-hover)] transition-colors">
                <div>
                  <p className="font-semibold text-sm text-[var(--text-primary)]">{spot.address}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">₹{spot.pricePerHour}/hr · {spot.totalSlots} slot(s)</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={spot.isApproved ? 'success' : 'warning'}>{spot.isApproved ? 'Approved' : 'Pending'}</Badge>
                  {spot.isAvailable ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-red-400" />}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
