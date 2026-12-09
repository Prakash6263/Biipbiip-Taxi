import { useEffect, useState } from 'react';
import { Car, Plus, Pencil, Trash2, X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

const emptyForm = {
  title: '',
  baseFare: '',
  perKmCharge: '',
  perMinuteCharge: '',
  minimumFare: '',
  seats: '',
  image: null,
};

const RideTypes = () => {
  const { state, currentUser, syncRideTypes, createRideType, updateRideType, deleteRideType } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentUser?.token) {
      syncRideTypes(currentUser.token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.token]);

  const rideTypes = state.rideTypes || [];

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title || '',
      baseFare: item.baseFare ?? '',
      perKmCharge: item.perKmCharge ?? '',
      perMinuteCharge: item.perMinuteCharge ?? '',
      minimumFare: item.minimumFare ?? '',
      seats: item.seats ?? '',
      image: null,
    });
    setError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      baseFare: Number(form.baseFare),
      perKmCharge: Number(form.perKmCharge),
      perMinuteCharge: Number(form.perMinuteCharge),
      minimumFare: Number(form.minimumFare),
      seats: Number(form.seats),
      ...(form.image ? { image: form.image } : {}),
    };

    const res = editingId
      ? await updateRideType(editingId, payload)
      : await createRideType(payload);

    setSaving(false);
    if (!res.ok) {
      setError(res.message || 'Operation failed.');
      return;
    }

    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this ride type?')) return;
    const res = await deleteRideType(id);
    if (!res.ok) {
      alert(res.message || 'Failed to delete ride type.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="page-header mb-0">
          <p className="breadcrumb-label">SUPER ADMIN</p>
          <h2>Ride Types &amp; Pricing</h2>
          <p>Manage taxi ride categories, base fares, per-km rates, and seat capacities.</p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:opacity-90 border-0"
          style={{ backgroundColor: '#00D6CC', boxShadow: '0 4px 12px rgba(0, 214, 204, 0.25)' }}
        >
          <Plus size={18} /> Add Ride Type
        </button>
      </div>

      {showForm && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
            <h3 className="text-lg font-bold text-slate-900">
              {editingId ? 'Edit Ride Type' : 'Create Ride Type'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={18} />
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Economy, Comfort"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#00D6CC] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">Base Fare *</label>
              <input
                type="number"
                step="0.01"
                required
                value={form.baseFare}
                onChange={(e) => setForm({ ...form, baseFare: e.target.value })}
                placeholder="e.g. 6"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#00D6CC] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">Per Km Charge *</label>
              <input
                type="number"
                step="0.01"
                required
                value={form.perKmCharge}
                onChange={(e) => setForm({ ...form, perKmCharge: e.target.value })}
                placeholder="e.g. 2.5"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#00D6CC] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">Per Minute Charge *</label>
              <input
                type="number"
                step="0.01"
                required
                value={form.perMinuteCharge}
                onChange={(e) => setForm({ ...form, perMinuteCharge: e.target.value })}
                placeholder="e.g. 1.2"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#00D6CC] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">Minimum Fare *</label>
              <input
                type="number"
                step="0.01"
                required
                value={form.minimumFare}
                onChange={(e) => setForm({ ...form, minimumFare: e.target.value })}
                placeholder="e.g. 10"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#00D6CC] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">Seats *</label>
              <input
                type="number"
                min="1"
                required
                value={form.seats}
                onChange={(e) => setForm({ ...form, seats: e.target.value })}
                placeholder="e.g. 4"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#00D6CC] focus:bg-white"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Icon / Image {editingId ? '(optional)' : ''}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setForm({ ...form, image: e.target.files?.[0] || null })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs outline-none"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl px-6 py-2.5 text-xs font-bold text-white transition hover:opacity-90 disabled:opacity-60 border-0"
                style={{ backgroundColor: '#00D6CC' }}
              >
                {saving ? 'Saving...' : editingId ? 'Update Ride Type' : 'Create Ride Type'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card card-table p-2">
        <div className="card-body table-responsive">
          <table className="table table-bordered table-striped mb-0">
            <thead>
              <tr>
                <th className="font-bold text-slate-400">Ride Type</th>
                <th className="font-bold text-slate-400">Base Fare</th>
                <th className="font-bold text-slate-400">Per Km</th>
                <th className="font-bold text-slate-400">Per Min</th>
                <th className="font-bold text-slate-400">Min Fare</th>
                <th className="font-bold text-slate-400">Seats</th>
                <th className="font-bold text-slate-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rideTypes.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-sm text-slate-400">
                    No ride types found. Click "Add Ride Type" to create one.
                  </td>
                </tr>
              ) : (
                rideTypes.map((rt) => (
                  <tr key={rt._id} className="hover:bg-slate-50/40 transition-colors">
                    <td>
                      <div className="flex items-center gap-3">
                        {rt.image ? (
                          <img
                            src={rt.image}
                            alt={rt.title}
                            className="h-10 w-10 rounded-xl object-cover border border-slate-200 bg-slate-50"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-xl flex items-center justify-center bg-[#031E3C] text-white">
                            <Car size={18} />
                          </div>
                        )}
                        <span className="font-bold text-slate-900 text-sm">{rt.title}</span>
                      </div>
                    </td>
                    <td className="font-semibold text-slate-700">${rt.baseFare}</td>
                    <td className="text-slate-700">${rt.perKmCharge}/km</td>
                    <td className="text-slate-700">${rt.perMinuteCharge}/min</td>
                    <td className="font-semibold text-slate-900">${rt.minimumFare}</td>
                    <td className="text-slate-700">{rt.seats}</td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(rt)}
                          className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 border border-slate-200"
                        >
                          <Pencil size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(rt._id)}
                          className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-500 hover:text-white border border-rose-200 transition"
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RideTypes;

