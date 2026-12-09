import { useEffect, useMemo, useState } from 'react';
import { Package, Search, Eye, XCircle, X } from 'lucide-react';
import { useApp } from '../../../../context/AppContext';
import { formatDate } from '../../../../utils/storage';

const STATUS_FILTERS = [
  'ALL',
  'SEARCHING_RIDER',
  'RIDER_ASSIGNED',
  'RIDER_ARRIVED_PICKUP',
  'PICKED_UP',
  'IN_TRANSIT',
  'RIDER_ARRIVED_DROP',
  'DELIVERED',
  'CANCELLED',
];

const getStatusClass = (status) => {
  switch (status) {
    case 'DELIVERED':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    case 'CANCELLED':
      return 'bg-rose-50 text-rose-700 border border-rose-200';
    case 'SEARCHING_RIDER':
      return 'bg-amber-50 text-amber-700 border border-amber-200';
    default:
      return 'bg-sky-50 text-sky-700 border border-sky-200';
  }
};

const ParcelBookings = () => {
  const {
    state,
    currentUser,
    syncParcelBookings,
    syncParcelStats,
    getParcelDetail,
    cancelParcelBooking,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selectedParcel, setSelectedParcel] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    if (currentUser?.token) {
      syncParcelStats(currentUser.token);
      syncParcelBookings(currentUser.token, statusFilter === 'ALL' ? '' : statusFilter);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.token, statusFilter]);

  const stats = state.parcelStats || {};
  const bookings = state.parcelBookings || [];

  const filteredBookings = useMemo(() => {
    if (!search.trim()) return bookings;
    const q = search.toLowerCase();
    return bookings.filter(
      (b) =>
        (b.bookingId || '').toLowerCase().includes(q) ||
        (b.customerName || '').toLowerCase().includes(q) ||
        (b.senderName || '').toLowerCase().includes(q) ||
        (b.receiverName || '').toLowerCase().includes(q) ||
        (b.driverName || '').toLowerCase().includes(q) ||
        (b.pickup || '').toLowerCase().includes(q) ||
        (b.dropPoint || '').toLowerCase().includes(q)
    );
  }, [bookings, search]);

  const handleViewDetail = async (id) => {
    const row = bookings.find((b) => b.id === id) || {};
    setLoadingDetail(true);
    const res = await getParcelDetail(id);
    setLoadingDetail(false);
    if (res.ok && res.parcel) {
      setSelectedParcel({
        ...row,
        ...res.parcel,
        pickup: res.parcel.pickupAddress || res.parcel.pickup || row.pickup || '—',
        dropPoint: res.parcel.dropAddress || res.parcel.dropPoint || row.dropPoint || '—',
        fare: res.parcel.estimatedFare ?? res.parcel.fare ?? row.fare ?? 0,
      });
    } else if (row.id) {
      setSelectedParcel(row);
    } else {
      alert(res.message || 'Could not load parcel detail');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this parcel booking?')) return;
    const res = await cancelParcelBooking(id);
    if (!res.ok) {
      alert(res.message || 'Failed to cancel parcel');
    }
  };

  return (
    <div className="space-y-6">
      <div className="page-header mb-0">
        <p className="breadcrumb-label">SUPER ADMIN / USER</p>
        <h2>Parcel Bookings</h2>
        <p>Monitor parcel deliveries, live stats, pickup/drop routes, and cancel active bookings if needed.</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Parcels</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.totalParcels ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Searching</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">{stats.searchingParcels ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Active</p>
          <p className="mt-1 text-2xl font-bold text-sky-600">{stats.activeParcels ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Delivered</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{stats.deliveredParcels ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Parcel Revenue</p>
          <p className="mt-1 text-2xl font-bold text-[#00D6CC]">₹{Number(stats.parcelRevenue ?? 0).toFixed(2)}</p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-3">
        <div className="relative max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking ID, sender, receiver, driver..."
            className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#00D6CC]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider transition ${
                statusFilter === st
                  ? 'text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
              }`}
              style={statusFilter === st ? { backgroundColor: '#00D6CC' } : {}}
            >
              {st.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card card-table p-2">
        <div className="card-body table-responsive">
          <table className="table table-bordered table-striped mb-0">
            <thead>
              <tr>
                <th className="font-bold text-slate-400">Booking ID</th>
                <th className="font-bold text-slate-400">Sender &amp; Receiver</th>
                <th className="font-bold text-slate-400">Driver / Vehicle</th>
                <th className="font-bold text-slate-400">Route</th>
                <th className="font-bold text-slate-400">Parcel</th>
                <th className="font-bold text-slate-400">Fare &amp; Payment</th>
                <th className="font-bold text-slate-400">Status</th>
                <th className="font-bold text-slate-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-10 text-center text-sm text-slate-400">
                    No parcel bookings found.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => {
                  const canCancel = b.status !== 'DELIVERED' && b.status !== 'CANCELLED';
                  return (
                    <tr key={b.id} className="hover:bg-slate-50/40 transition-colors">
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-lg bg-[#031E3C] text-[#00D6CC] flex items-center justify-center shrink-0">
                            <Package size={15} />
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 text-xs">{b.bookingId}</div>
                            <div className="text-[11px] text-slate-400">{formatDate(b.createdAt)}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="text-xs font-bold text-slate-900">From: {b.senderName || b.customerName}</div>
                        <div className="text-[11px] text-slate-500">{b.senderPhone || b.phone}</div>
                        <div className="text-xs font-semibold text-slate-700 mt-1">To: {b.receiverName}</div>
                        <div className="text-[11px] text-slate-400">{b.receiverPhone}</div>
                      </td>
                      <td>
                        <div className="text-xs font-bold text-slate-800">{b.driverName || '—'}</div>
                        <div className="text-[11px] text-slate-500">
                          {b.vehicleName && b.vehicleName !== '-' ? `${b.vehicleName} (${b.vehicleNo || ''})` : '—'}
                        </div>
                      </td>
                      <td className="max-w-[240px]">
                        <div className="text-[11px] text-slate-700 truncate" title={b.pickup}>
                          <b>Pickup:</b> {b.pickup}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate mt-0.5" title={b.dropPoint}>
                          <b>Drop:</b> {b.dropPoint}
                        </div>
                      </td>
                      <td>
                        <div className="text-xs font-semibold text-slate-800">{b.category}</div>
                        <div className="text-[11px] text-slate-500">{b.weight} kg · {b.distance} km</div>
                      </td>
                      <td>
                        <div className="font-bold text-slate-900 text-xs">₹{b.fare}</div>
                        <div className="text-[11px] text-slate-500">{b.paymentMethod} ({b.paymentStatus})</div>
                      </td>
                      <td>
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${getStatusClass(b.status)}`}>
                          {(b.status || '').replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleViewDetail(b.id)}
                            disabled={loadingDetail}
                            className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 border border-slate-200"
                          >
                            <Eye size={13} /> View
                          </button>
                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => handleCancel(b.id)}
                              className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-500 hover:text-white border border-rose-200 transition"
                            >
                              <XCircle size={13} /> Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Parcel Detail Modal */}
      {selectedParcel && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
          onClick={() => setSelectedParcel(null)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl bg-white shadow-2xl overflow-hidden border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between bg-[#031E3C] px-6 py-4 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#00D6CC]/15 text-[#00D6CC]">
                  <Package size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-base font-bold tracking-wide text-white" style={{ color: '#ffffff' }}>{selectedParcel.bookingId}</span>
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${getStatusClass(selectedParcel.status)}`}>
                      {(selectedParcel.status || '').replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    Created {formatDate(selectedParcel.createdAt)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedParcel(null)}
                className="rounded-full p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
              {/* Route Card */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Delivery Route</span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-700 border border-slate-200">
                    {selectedParcel.distance ?? 0} km{selectedParcel.estimatedTime ? ` · ~${selectedParcel.estimatedTime} min` : ''}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0 ring-4 ring-emerald-500/15" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pickup Address</p>
                    <p className="font-semibold text-slate-800 mt-0.5 leading-relaxed">{selectedParcel.pickup}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="mt-1 h-2.5 w-2.5 rounded-full bg-rose-500 shrink-0 ring-4 ring-rose-500/15" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Drop Address</p>
                    <p className="font-semibold text-slate-800 mt-0.5 leading-relaxed">{selectedParcel.dropPoint}</p>
                  </div>
                </div>
              </div>

              {/* Sender & Receiver */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Sender</p>
                  <p className="font-bold text-slate-900 text-sm mt-1">{selectedParcel.senderName || selectedParcel.customerName || '—'}</p>
                  <p className="text-slate-600 mt-0.5">{selectedParcel.senderPhone || selectedParcel.phone || '—'}</p>
                  {selectedParcel.senderNote ? (
                    <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-600">
                      <b>Note:</b> {selectedParcel.senderNote}
                    </p>
                  ) : null}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Receiver</p>
                  <p className="font-bold text-slate-900 text-sm mt-1">{selectedParcel.receiverName || '—'}</p>
                  <p className="text-slate-600 mt-0.5">{selectedParcel.receiverPhone || '—'}</p>
                  {selectedParcel.receiverNote ? (
                    <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-600">
                      <b>Note:</b> {selectedParcel.receiverNote}
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Parcel, Driver & Fare */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Package &amp; Driver</p>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Category</span>
                    <span className="font-bold text-slate-900">{selectedParcel.category || '—'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Weight</span>
                    <span className="font-bold text-slate-900">{selectedParcel.weight ?? 0} kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Driver</span>
                    <span className="font-bold text-slate-900">{selectedParcel.driverName || '—'}</span>
                  </div>
                  {selectedParcel.vehicleName && selectedParcel.vehicleName !== '-' && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Vehicle</span>
                      <span className="font-semibold text-slate-800">{selectedParcel.vehicleName} ({selectedParcel.vehicleNo})</span>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Fare &amp; Payment</p>
                  {selectedParcel.baseFare !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Base Fare</span>
                      <span className="font-semibold text-slate-800">₹{selectedParcel.baseFare}</span>
                    </div>
                  )}
                  {selectedParcel.distanceCharge !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Distance Charge</span>
                      <span className="font-semibold text-slate-800">₹{selectedParcel.distanceCharge}</span>
                    </div>
                  )}
                  {selectedParcel.weightCharge !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Weight Charge</span>
                      <span className="font-semibold text-slate-800">₹{selectedParcel.weightCharge}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-100 pt-2">
                    <span className="font-bold text-slate-900">Total Fare</span>
                    <span className="font-bold text-[#00D6CC] text-sm">₹{selectedParcel.fare}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Payment</span>
                    <span className="font-semibold text-slate-800">
                      {selectedParcel.paymentMethod} · {selectedParcel.paymentStatus}
                    </span>
                  </div>
                </div>
              </div>

              {/* Cancellation Info */}
              {selectedParcel.status === 'CANCELLED' && (selectedParcel.cancelReason || selectedParcel.cancelledBy) && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">
                  <p className="font-bold uppercase text-[10px] tracking-wider">
                    Cancelled {selectedParcel.cancelledBy ? `by ${selectedParcel.cancelledBy}` : ''}
                  </p>
                  {selectedParcel.cancelReason && <p className="mt-0.5 font-medium">{selectedParcel.cancelReason}</p>}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ParcelBookings;

