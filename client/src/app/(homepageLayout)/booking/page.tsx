'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

const BRANDS = ['Apple', 'Samsung', 'Xiaomi', 'OPPO', 'vivo', 'OnePlus', 'Google Pixel', 'Huawei', 'Realme', 'Other'];
const ISSUES = [
  'Screen / Display Replacement',
  'Battery Replacement',
  'Charging Port Repair',
  'Speaker / Microphone',
  'Water Damage',
  'Software / OS Issue',
  'Camera Repair',
  'Button / Home Button',
  'Data Recovery',
  'Other'
];

const TIME_SLOTS = [
  '09:00-10:00',
  '10:00-11:00',
  '11:00-12:00',
  '12:00-13:00',
  '14:00-15:00',
  '15:00-16:00',
  '16:00-17:00',
  '17:00-18:00'
];

export default function BookingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [availableSlots, setAvailableSlots] = useState<string[]>(TIME_SLOTS);
  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    issue: '',
    appointment_date: '',
    timeSlot: '',
    name: '',
    email: '',
    phone: '',
    deviceIssue: ''
  });
  const [bookingResult, setBookingResult] = useState<{ id: string; brand: string; model: string } | null>(null);

  useEffect(() => {
    if (formData.appointment_date) {
      fetchSlots(formData.appointment_date);
    }
  }, [formData.appointment_date]);

  const fetchSlots = async (date: string) => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/services/slots/available?date=${date}`);
      setAvailableSlots(res.data.data);
    } catch (err) {
      setAvailableSlots(TIME_SLOTS);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL}/services/booking`, formData);
      setBookingResult({
        id: res.data.data.id,
        brand: res.data.data.brand,
        model: res.data.data.model
      });
      setStep(4); // Success step
    } catch (err: any) {
      alert(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isStep1Valid = formData.brand && formData.model && formData.issue;
  const isStep2Valid = formData.appointment_date && formData.timeSlot;
  const isStep3Valid = formData.name && formData.email && formData.phone;

  // Step 1: Device Selection
  const renderStep1 = () => (
    <div className="row g-3">
      <div className="col-12">
        <label className="form-label fw-semibold">Phone Brand *</label>
        <select name="brand" className="form-select" value={formData.brand} onChange={handleChange}>
          <option value="">Select Brand</option>
          {BRANDS.map(b => <option key={b} value={b}>{b}</option>)}
        </select>
      </div>
      <div className="col-12">
        <label className="form-label fw-semibold">Model *</label>
        <input type="text" name="model" className="form-control" placeholder="e.g. iPhone 13, Galaxy S22" value={formData.model} onChange={handleChange} />
      </div>
      <div className="col-12">
        <label className="form-label fw-semibold">Repair Issue *</label>
        <select name="issue" className="form-select" value={formData.issue} onChange={handleChange}>
          <option value="">Select Issue</option>
          {ISSUES.map(i => <option key={i} value={i}>{i}</option>)}
        </select>
      </div>
      <div className="col-12">
        <label className="form-label">Describe Issue (Optional)</label>
        <textarea name="deviceIssue" className="form-control" rows={3} placeholder="Additional details about the problem..." value={formData.deviceIssue} onChange={handleChange} />
      </div>
    </div>
  );

  // Step 2: Date & Time Selection
  const renderStep2 = () => {
    const today = new Date().toISOString().split('T')[0];
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30);
    const maxDateStr = maxDate.toISOString().split('T')[0];

    return (
      <div className="row g-3">
        <div className="col-12">
          <label className="form-label fw-semibold">Preferred Date *</label>
          <input type="date" name="appointment_date" className="form-control" min={today} max={maxDateStr} value={formData.appointment_date} onChange={handleChange} />
        </div>
        <div className="col-12">
          <label className="form-label fw-semibold">Available Time Slots *</label>
          {availableSlots.length === 0 ? (
            <div className="alert alert-warning">No slots available for this date. Please select another date.</div>
          ) : (
            <div className="d-flex flex-wrap gap-2">
              {TIME_SLOTS.map(slot => (
                <button
                  key={slot}
                  type="button"
                  className={`btn ${formData.timeSlot === slot ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setFormData({ ...formData, timeSlot: slot })}
                  disabled={!availableSlots.includes(slot)}
                  style={!availableSlots.includes(slot) ? { opacity: 0.4, cursor: 'not-allowed' } : {}}
                >
                  {slot}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Step 3: Customer Details
  const renderStep3 = () => (
    <div className="row g-3">
      <div className="col-12">
        <label className="form-label fw-semibold">Full Name *</label>
        <input type="text" name="name" className="form-control" value={formData.name} onChange={handleChange} />
      </div>
      <div className="col-12">
        <label className="form-label fw-semibold">Email *</label>
        <input type="email" name="email" className="form-control" value={formData.email} onChange={handleChange} />
      </div>
      <div className="col-12">
        <label className="form-label fw-semibold">Phone Number *</label>
        <input type="tel" name="phone" className="form-control" placeholder="+60123456789" value={formData.phone} onChange={handleChange} />
      </div>
    </div>
  );

  // Step 4: Success
  const renderSuccess = () => (
    <div className="text-center py-4">
      <div className="mb-3">
        <span style={{ fontSize: '4rem', color: '#28a745' }}>✓</span>
      </div>
      <h3 className="text-success mb-3">Booking Confirmed!</h3>
      <div className="bg-light p-4 rounded d-inline-block">
        <p className="mb-1"><strong>Booking ID:</strong> <code className="fs-5">{bookingResult?.id?.slice(0, 8).toUpperCase()}</code></p>
        <p className="mb-1"><strong>Device:</strong> {bookingResult?.brand} {bookingResult?.model}</p>
        <p className="mb-0 text-muted">Save this ID to track your repair status.</p>
      </div>
      <div className="mt-4 d-flex gap-2 justify-content-center flex-wrap">
        <button className="btn btn-primary" onClick={() => router.push('/schedule')}>Track Repair Status</button>
        <button className="btn btn-outline-secondary" onClick={() => router.push('/')}>Back to Home</button>
      </div>
    </div>
  );

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-7">
          <div className="card shadow-sm">
            <div className="card-header bg-white">
              <h2 className="mb-4 text-center" style={{ color: '#0077b6' }}>Book a Repair</h2>

              {/* Progress Stepper */}
              {step < 4 && (
                <div className="d-flex justify-content-between align-items-center mb-3">
                  {[{ num: 1, label: 'Device' }, { num: 2, label: 'Schedule' }, { num: 3, label: 'Details' }].map(s => (
                    <div key={s.num} className="text-center flex-fill">
                      <div className={`rounded-circle d-inline-flex align-items-center justify-content-center ${step >= s.num ? 'bg-primary text-white' : 'bg-light text-muted'}`}
                           style={{ width: '32px', height: '32px' }}>
                        {step > s.num ? '✓' : s.num}
                      </div>
                      <div className="small mt-1">{s.label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card-body">
              {step === 1 && renderStep1()}
              {step === 2 && renderStep2()}
              {step === 3 && renderStep3()}
              {step === 4 && renderSuccess()}
            </div>

            {step < 4 && (
              <div className="card-footer bg-white d-flex justify-content-between">
                {step > 1 ? (
                  <button className="btn btn-outline-secondary" onClick={() => setStep(step - 1)}>Back</button>
                ) : <div></div>}

                {step < 3 ? (
                  <button className="btn btn-primary" disabled={
                    (step === 1 && !isStep1Valid) ||
                    (step === 2 && !isStep2Valid)
                  } onClick={() => setStep(step + 1)}>Next</button>
                ) : (
                  <button className="btn btn-primary" disabled={!isStep3Valid || loading} onClick={handleSubmit}>
                    {loading ? 'Submitting...' : 'Confirm Booking'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}