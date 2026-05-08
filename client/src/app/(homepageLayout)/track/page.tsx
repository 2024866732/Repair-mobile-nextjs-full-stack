'use client';

import { useState } from 'react';
import axios from 'axios';

const STATUS_STEPS = [
  { key: 'PENDING', label: 'Booking Received', icon: '📋' },
  { key: 'CONFIRMED', label: 'Confirmed', icon: '✅' },
  { key: 'DIAGNOSING', label: 'Diagnosing', icon: '🔍' },
  { key: 'IN_PROGRESS', label: 'In Repair', icon: '🔧' },
  { key: 'WAITING_FOR_PARTS', label: 'Awaiting Parts', icon: '📦' },
  { key: 'READY_FOR_PICKUP', label: 'Ready for Pickup', icon: '🏁' },
  { key: 'COMPLETED', label: 'Completed', icon: '🎉' }
];

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#6c757d',
  CONFIRMED: '#0d6efd',
  DIAGNOSING: '#fd7e14',
  IN_PROGRESS: '#0dcaf0',
  WAITING_FOR_PARTS: '#ffc107',
  READY_FOR_PICKUP: '#198754',
  COMPLETED: '#198754',
  CANCELLED: '#dc3545'
};

interface StatusHistoryEntry {
  status: string;
  note: string;
  changedAt: string;
}

interface ServiceData {
  id: string;
  brand: string;
  model: string;
  issue: string;
  status: string;
  appointment_date: string;
  timeSlot: string;
  diagnosisNotes?: string;
  repairNotes?: string;
  estimated_completion_time?: string;
  statusHistory: StatusHistoryEntry[];
  user?: { name: string; email: string };
}

export default function TrackRepairPage() {
  const [bookingId, setBookingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [service, setService] = useState<ServiceData | null>(null);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!bookingId.trim()) {
      setError('Please enter a booking ID.');
      return;
    }
    setLoading(true);
    setError('');
    setService(null);

    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/services/booking/${bookingId}/status`);
      setService(res.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Booking not found. Check your ID and try again.');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentStepIndex = (status: string) => {
    if (status === 'CANCELLED') return -1;
    return STATUS_STEPS.findIndex(s => s.key === status);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-MY', {
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="py-5" style={{ background: '#f8f9fa', minHeight: '80vh' }}>
      <div className="container">
        <div className="text-center mb-5">
          <span style={{ color: '#0077b6', fontWeight: 700, fontSize: '0.85rem', letterSpacing: '3px', textTransform: 'uppercase' }}>HAFJET REPAIR CENTER</span>
          <h2 className="mt-1 fw-bold">Track Your Repair</h2>
          <p className="text-muted">Enter your booking ID to check the real-time status of your repair.</p>
        </div>

        {/* Search Box */}
        <div className="row justify-content-center mb-5">
          <div className="col-lg-6">
            <div className="input-group">
              <input
                type="text"
                className="form-control form-control-lg"
                placeholder="Enter Booking ID (e.g. A1B2C3D4)"
                value={bookingId}
                onChange={e => setBookingId(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
              />
              <button className="btn btn-primary btn-lg px-4" onClick={handleSearch} disabled={loading} style={{ background: '#0077b6', border: 'none' }}>
                {loading ? '...' : 'Track'}
              </button>
            </div>
            {error && <div className="alert alert-danger mt-3">{error}</div>}
          </div>
        </div>

        {/* Results */}
        {service && (
          <div className="row justify-content-center">
            <div className="col-lg-8">
              {/* Status Header */}
              <div className="card mb-4 border-0 shadow-sm">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
                    <div>
                      <h5 className="mb-1 fw-bold">{service.brand} {service.model}</h5>
                      <p className="text-muted mb-1">{service.issue}</p>
                      <small className="text-muted">Booked: {formatDate(service.appointment_date)} · {service.timeSlot}</small>
                    </div>
                    <div>
                      <span className="badge rounded-pill px-3 py-2" style={{
                        background: STATUS_COLORS[service.status] || '#6c757d',
                        color: '#fff',
                        fontSize: '0.85rem'
                      }}>
                        {service.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Repair Progress Stepper */}
              {service.status !== 'CANCELLED' && (
                <div className="card mb-4 border-0 shadow-sm">
                  <div className="card-header bg-white fw-semibold">Repair Progress</div>
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center overflow-auto pb-2">
                      {STATUS_STEPS.filter(s => s.key !== 'WAITING_FOR_PARTS' || service.status === 'WAITING_FOR_PARTS').map((s, idx) => {
                        const currentIdx = getCurrentStepIndex(service.status);
                        const done = idx < currentIdx;
                        const active = idx === currentIdx;
                        return (
                          <div key={s.key} className="text-center" style={{ minWidth: '70px', flex: 1 }}>
                            <div
                              className="rounded-circle d-inline-flex align-items-center justify-content-center mb-1"
                              style={{
                                width: '44px', height: '44px',
                                background: done ? '#198754' : active ? '#0077b6' : '#dee2e6',
                                fontSize: '1.2rem'
                              }}
                            >
                              {done ? '✓' : s.icon}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: active ? '#0077b6' : done ? '#198754' : '#adb5bd', fontWeight: active ? 700 : 400 }}>
                              {s.label}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Technician Notes */}
              {(service.diagnosisNotes || service.repairNotes || service.estimated_completion_time) && (
                <div className="card mb-4 border-0 shadow-sm">
                  <div className="card-header bg-white fw-semibold">Technician Notes</div>
                  <div className="card-body">
                    {service.diagnosisNotes && (
                      <div className="mb-2">
                        <strong>Diagnosis:</strong>
                        <p className="text-muted mb-0">{service.diagnosisNotes}</p>
                      </div>
                    )}
                    {service.repairNotes && (
                      <div className="mb-2">
                        <strong>Repair Update:</strong>
                        <p className="text-muted mb-0">{service.repairNotes}</p>
                      </div>
                    )}
                    {service.estimated_completion_time && (
                      <div>
                        <strong>Estimated Completion:</strong>
                        <p className="text-muted mb-0">{formatDate(service.estimated_completion_time)}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Status Timeline */}
              <div className="card border-0 shadow-sm">
                <div className="card-header bg-white fw-semibold">Status Timeline</div>
                <div className="card-body p-0">
                  <ul className="list-group list-group-flush">
                    {service.statusHistory.map((entry, idx) => (
                      <li key={idx} className="list-group-item">
                        <div className="d-flex justify-content-between align-items-start">
                          <div>
                            <span className="badge me-2 rounded-pill" style={{
                              background: STATUS_COLORS[entry.status] || '#6c757d',
                              color: '#fff'
                            }}>
                              {entry.status.replace(/_/g, ' ')}
                            </span>
                            {entry.note && <span className="text-muted" style={{ fontSize: '0.88rem' }}>{entry.note}</span>}
                          </div>
                          <small className="text-muted">{formatDate(entry.changedAt)}</small>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}