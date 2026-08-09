import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getPatientActiveQueueApi, cancelTokenApi, getTokenStatusApi } from '../services/queueService';
import { usePolling } from '../hooks/usePolling';
import TokenBadge from '../components/TokenBadge';
import Sidebar from '../components/Sidebar';
import { Calendar, Building2, RefreshCw, XCircle, Clock, MapPin, AlertCircle } from 'lucide-react';

const PatientDashboard = () => {
  const { user } = useAuth();
  const [activeQueue, setActiveQueue] = useState([]);
  const [liveTokenDetails, setLiveTokenDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const fetchQueueData = async () => {
    try {
      const data = await getPatientActiveQueueApi();
      setActiveQueue(data);

      if (data.length > 0) {
        const activeToken = data[0];
        const statusDetails = await getTokenStatusApi(activeToken._id);
        setLiveTokenDetails(statusDetails);
      } else {
        setLiveTokenDetails(null);
      }
    } catch (err) {
      console.error('[Dashboard Poll Error]:', err);
    } finally {
      setLoading(false);
    }
  };

  // Poll server every 5 seconds for real-time queue updates
  usePolling(fetchQueueData, 5000, true);

  const handleCancelToken = async (tokenId) => {
    if (!window.confirm('Are you sure you want to cancel your queue token?')) return;
    setCancelling(true);
    try {
      await cancelTokenApi(tokenId);
      await fetchQueueData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel token');
    } finally {
      setCancelling(false);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0f172a' }}>
            Welcome back, {user ? user.name : 'Patient'}
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
            Track your hospital queue tokens, upcoming appointments, and estimated waiting time
          </p>
        </div>

        {loading ? (
          <div className="card" style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
            Fetching your appointment status...
          </div>
        ) : liveTokenDetails ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', maxWidth: '800px' }}>
            {/* UPCOMING APPOINTMENT CARD (FUTURE DATE) */}
            {liveTokenDetails.isUpcoming || liveTokenDetails.date > todayStr ? (
              <div
                className="card"
                style={{
                  borderTop: '4px solid #f59e0b',
                  padding: '2rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#d97706', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Calendar size={16} /> UPCOMING APPOINTMENT — {liveTokenDetails.date}
                  </span>
                  <span className="badge badge-waiting" style={{ backgroundColor: '#fef3c7', color: '#92400e' }}>
                    🟡 Upcoming
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
                  <div>
                    <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.25rem' }}>Assigned Token</p>
                    <div style={{ fontSize: '3.5rem', fontWeight: '900', color: '#0284c7', lineHeight: 1 }}>
                      #{liveTokenDetails.tokenNumber}
                    </div>
                  </div>

                  <div>
                    <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.25rem' }}>Session & Time</p>
                    <p style={{ fontWeight: '700', color: '#0f172a', fontSize: '1.1rem' }}>
                      {liveTokenDetails.session} Session
                    </p>
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      {liveTokenDetails.session === 'Morning' ? '09:00 AM – 01:00 PM' : liveTokenDetails.session === 'Afternoon' ? '02:00 PM – 05:00 PM' : '05:00 PM – 08:00 PM'}
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '1.25rem',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '1rem',
                    marginBottom: '1.5rem',
                  }}
                >
                  <div>
                    <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Hospital</p>
                    <p style={{ fontWeight: '700', color: '#0f172a' }}>{liveTokenDetails.hospitalName}</p>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>📍 {liveTokenDetails.locality}</span>
                  </div>
                  <div>
                    <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Doctor & Dept</p>
                    <p style={{ fontWeight: '700', color: '#0f172a' }}>{liveTokenDetails.doctorName}</p>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>🩺 {liveTokenDetails.department}</span>
                  </div>
                  <div>
                    <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Room Number</p>
                    <p style={{ fontWeight: '600', color: '#0284c7' }}>{liveTokenDetails.roomNumber}</p>
                  </div>
                </div>

                <div className="alert-success" style={{ backgroundColor: '#fffbe8', border: '1px solid #fde68a', color: '#92400e', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  ℹ️ <strong>Upcoming Booking:</strong> Live queue tracking will begin when the selected session starts on <strong>{liveTokenDetails.date}</strong>.
                </div>

                <button
                  onClick={() => handleCancelToken(liveTokenDetails.tokenId)}
                  className="btn btn-danger"
                  disabled={cancelling}
                >
                  <XCircle size={18} />
                  <span>{cancelling ? 'Cancelling...' : 'Cancel Appointment'}</span>
                </button>
              </div>
            ) : (
              /* LIVE QUEUE TRACKER CARD (TODAY ACTIVE SESSION) */
              <div
                className="card"
                style={{
                  borderTop: '4px solid #0284c7',
                  padding: '2rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Building2 color="#0284c7" size={18} />
                    <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0f172a', textTransform: 'uppercase' }}>
                      {liveTokenDetails.hospitalName} ({liveTokenDetails.locality})
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <RefreshCw size={12} className="spin" /> 5s Polling
                    </span>
                    <TokenBadge status={liveTokenDetails.status} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                  <div>
                    <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.25rem' }}>Your Token Number</p>
                    <div style={{ fontSize: '3.5rem', fontWeight: '900', color: '#0284c7', lineHeight: 1 }}>
                      #{liveTokenDetails.tokenNumber}
                    </div>
                    <span style={{ fontSize: '0.75rem', color: '#0369a1', fontWeight: '600' }}>
                      {liveTokenDetails.session} Session
                    </span>
                  </div>

                  <div>
                    <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.25rem' }}>Currently Serving</p>
                    <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#0f172a', lineHeight: 1 }}>
                      {liveTokenDetails.currentTokenNumber ? `#${liveTokenDetails.currentTokenNumber}` : '—'}
                    </div>
                  </div>

                  <div>
                    <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.25rem' }}>Patients Ahead</p>
                    <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#0f172a', lineHeight: 1 }}>
                      {liveTokenDetails.patientsAhead !== null ? liveTokenDetails.patientsAhead : '—'}
                    </div>
                  </div>

                  <div>
                    <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.25rem' }}>Est. Wait Time</p>
                    <div style={{ fontSize: '2.25rem', fontWeight: '800', color: '#0284c7', lineHeight: 1 }}>
                      {liveTokenDetails.estimatedWaitTime !== null ? `${liveTokenDetails.estimatedWaitTime} min` : '—'}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '1.25rem',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '1rem',
                    marginBottom: '1.5rem',
                  }}
                >
                  <div>
                    <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Doctor</p>
                    <p style={{ fontWeight: '700', color: '#0f172a' }}>{liveTokenDetails.doctorName}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Department</p>
                    <p style={{ fontWeight: '600', color: '#0f172a' }}>{liveTokenDetails.department}</p>
                  </div>
                  <div>
                    <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Room Number</p>
                    <p style={{ fontWeight: '600', color: '#0284c7' }}>{liveTokenDetails.roomNumber}</p>
                  </div>
                </div>

                {liveTokenDetails.status === 'called' && (
                  <div className="alert-success" style={{ fontSize: '1.05rem', fontWeight: '800', marginBottom: '1.5rem', textAlign: 'center' }}>
                    🔔 YOUR TURN! Please proceed to Room {liveTokenDetails.roomNumber} immediately.
                  </div>
                )}

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <button
                    onClick={() => handleCancelToken(liveTokenDetails.tokenId)}
                    className="btn btn-danger"
                    disabled={cancelling}
                  >
                    <XCircle size={18} />
                    <span>{cancelling ? 'Cancelling...' : 'Cancel Token'}</span>
                  </button>

                  <Link to="/queue-display" className="btn btn-secondary">
                    Open Waiting Room TV Display
                  </Link>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="card" style={{ padding: '3rem 2rem', textAlign: 'center', maxWidth: '600px' }}>
            <Calendar size={48} color="#94a3b8" style={{ marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>No Active or Upcoming Token</h3>
            <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
              You do not have any active or upcoming appointments. Book a token to skip waiting room lines!
            </p>
            <Link to="/book-token" className="btn btn-primary btn-lg">
              Book a Token Now
            </Link>
          </div>
        )}
      </main>
    </div>
  );
};

export default PatientDashboard;
