import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  getTodayQueueApi,
  callPatientApi,
  startConsultationApi,
  completePatientApi,
  skipPatientApi,
} from '../services/queueService';
import { usePolling } from '../hooks/usePolling';
import TokenBadge from '../components/TokenBadge';
import Sidebar from '../components/Sidebar';
import { PhoneCall, CheckCircle, SkipForward, RefreshCw, AlertCircle, Calendar, Lock } from 'lucide-react';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const doctorInfo = user?.doctorInfo;

  const [selectedSession, setSelectedSession] = useState('Morning');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [queueData, setQueueData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const doctorId = doctorInfo?._id;
  const todayStr = new Date().toISOString().split('T')[0];
  const isFutureDate = selectedDate > todayStr;

  const fetchDoctorQueue = async () => {
    if (!doctorId) return;
    try {
      const data = await getTodayQueueApi(doctorId, selectedDate, selectedSession);
      setQueueData(data);
    } catch (err) {
      console.error('Failed to fetch doctor queue', err);
    } finally {
      setLoading(false);
    }
  };

  usePolling(fetchDoctorQueue, 5000, Boolean(doctorId));

  const activeToken = queueData?.queue?.find(
    (q) => q.status === 'in-progress' || q.status === 'called'
  );
  const nextWaitingToken = queueData?.queue?.find((q) => q.status === 'waiting');

  const handleCallNext = async () => {
    if (isFutureDate) {
      return alert('Cannot call patients for a future appointment date!');
    }
    const targetToken = activeToken ? activeToken : nextWaitingToken;
    if (!targetToken) {
      return alert('No waiting patients in this session queue');
    }
    setActionLoading(true);
    try {
      await callPatientApi(targetToken._id);
      await startConsultationApi(targetToken._id);
      await fetchDoctorQueue();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to call patient');
    } finally {
      setActionLoading(false);
    }
  };

  const handleComplete = async () => {
    if (!activeToken) return;
    setActionLoading(true);
    try {
      await completePatientApi(activeToken._id);
      await fetchDoctorQueue();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to complete consultation');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSkip = async () => {
    if (!activeToken) return;
    setActionLoading(true);
    try {
      await skipPatientApi(activeToken._id);
      await fetchDoctorQueue();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to skip patient');
    } finally {
      setActionLoading(false);
    }
  };

  if (!doctorInfo) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <main className="dashboard-main">
          <div className="card" style={{ padding: '3rem', textAlign: 'center' }}>
            <AlertCircle size={48} color="#ef4444" style={{ marginBottom: '1rem' }} />
            <h2>Doctor Profile Missing</h2>
            <p style={{ color: '#64748b' }}>
              Please ask the system administrator or receptionist to link your user account to a doctor profile.
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0f172a' }}>
              Welcome, {doctorInfo.name}
            </h1>
            <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
              {doctorInfo.specialization} — <strong style={{ color: '#0284c7' }}>{doctorInfo.roomNumber}</strong> ({queueData?.hospital?.name || 'Hospital'})
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <div>
              <label style={{ fontWeight: '600', color: '#0f172a', fontSize: '0.85rem', display: 'block' }}>Date:</label>
              <input
                type="date"
                className="form-input"
                style={{ padding: '0.35rem 0.65rem', fontSize: '0.85rem' }}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>

            <div>
              <label style={{ fontWeight: '600', color: '#0f172a', fontSize: '0.85rem', display: 'block' }}>Session:</label>
              <select
                className="form-select"
                style={{ padding: '0.35rem 0.65rem', fontSize: '0.85rem' }}
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value)}
              >
                <option value="Morning">Morning</option>
                <option value="Afternoon">Afternoon</option>
                <option value="Evening">Evening</option>
              </select>
            </div>
          </div>
        </div>

        {/* Active Consultation Card */}
        <div style={{ maxWidth: '800px', marginBottom: '2rem' }}>
          <div
            className="card"
            style={{
              borderTop: isFutureDate ? '4px solid #f59e0b' : '4px solid #10b981',
              padding: '2rem',
              backgroundColor: '#ffffff',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>
                {isFutureDate ? `UPCOMING APPOINTMENTS VIEW (${selectedDate})` : `CURRENT PATIENT IN CONSULTATION (${selectedSession} Session)`}
              </span>
              <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <RefreshCw size={12} className="spin" /> 5s Polling
              </span>
            </div>

            {isFutureDate ? (
              <div style={{ padding: '1rem 0' }}>
                <div className="alert-success" style={{ backgroundColor: '#fffbe8', border: '1px solid #fde68a', color: '#92400e', fontSize: '0.925rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Lock size={18} />
                  <span>
                    Viewing advance bookings for <strong>{selectedDate} ({selectedSession} Session)</strong>. Live consultation controls activate on appointment date.
                  </span>
                </div>
              </div>
            ) : activeToken ? (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                  <div style={{ fontSize: '3.5rem', fontWeight: '900', color: '#0284c7', lineHeight: 1 }}>
                    #{activeToken.tokenNumber}
                  </div>
                  <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                      {activeToken.patientName}
                    </h2>
                    <p style={{ color: '#64748b', margin: '0.25rem 0 0.5rem 0', fontSize: '0.9rem' }}>
                      Phone: {activeToken.patientPhone || 'N/A'}
                    </p>
                    <TokenBadge status={activeToken.status} />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={handleComplete}
                    className="btn btn-success btn-lg"
                    disabled={actionLoading}
                  >
                    <CheckCircle size={20} />
                    <span>Complete Consultation</span>
                  </button>

                  <button
                    onClick={handleSkip}
                    className="btn btn-secondary btn-lg"
                    style={{ color: '#7c3aed' }}
                    disabled={actionLoading}
                  >
                    <SkipForward size={20} />
                    <span>Skip Patient</span>
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ padding: '1.5rem 0' }}>
                <p style={{ color: '#64748b', fontSize: '1.05rem', marginBottom: '1.5rem' }}>
                  No active patient in consultation right now.
                </p>

                <button
                  onClick={handleCallNext}
                  className="btn btn-primary btn-lg"
                  disabled={actionLoading || !nextWaitingToken}
                >
                  <PhoneCall size={20} />
                  <span>
                    {nextWaitingToken
                      ? `Call Next Patient (#${nextWaitingToken.tokenNumber})`
                      : 'No Patients Waiting'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Today's Queue List Table */}
        <div className="card" style={{ maxWidth: '900px', padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f172a' }}>
              Patient Sequence — {selectedSession} Session ({selectedDate})
            </h3>
          </div>

          {!queueData || queueData.queue.length === 0 ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', color: '#94a3b8' }}>
              No patients in this session queue for {selectedDate}.
            </div>
          ) : (
            <div className="table-responsive" style={{ border: 'none' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Token #</th>
                    <th>Patient Name</th>
                    <th>Status</th>
                    <th>Booked At</th>
                  </tr>
                </thead>
                <tbody>
                  {queueData.queue.map((item) => (
                    <tr key={item._id}>
                      <td style={{ fontWeight: '800', color: '#0284c7', fontSize: '1.1rem' }}>
                        #{item.tokenNumber}
                      </td>
                      <td style={{ fontWeight: '600', color: '#0f172a' }}>{item.patientName}</td>
                      <td>
                        {isFutureDate ? (
                          <span className="badge badge-waiting" style={{ backgroundColor: '#fef3c7', color: '#92400e' }}>
                            🟡 Upcoming
                          </span>
                        ) : (
                          <TokenBadge status={item.status} />
                        )}
                      </td>
                      <td style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DoctorDashboard;
