import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getHospitalsApi } from '../services/hospitalService';
import { getDoctorsApi } from '../services/doctorService';
import {
  getTodayQueueApi,
  callPatientApi,
  completePatientApi,
  skipPatientApi,
  cancelTokenApi,
} from '../services/queueService';
import { usePolling } from '../hooks/usePolling';
import TokenBadge from '../components/TokenBadge';
import Sidebar from '../components/Sidebar';
import { Users, PhoneCall, CheckCircle, SkipForward, XCircle, PlusCircle, RefreshCw, Building2, Calendar, Lock } from 'lucide-react';

const ReceptionistDashboard = () => {
  const [hospitals, setHospitals] = useState([]);
  const [selectedHospId, setSelectedHospId] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const [doctors, setDoctors] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedSession, setSelectedSession] = useState('Morning');

  const [queueData, setQueueData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const todayStr = new Date().toISOString().split('T')[0];
  const isFutureDate = selectedDate > todayStr;

  // Single Source of Truth: Fetch Hospitals from DB
  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const data = await getHospitalsApi();
        setHospitals(data);
        if (data.length > 0) {
          setSelectedHospId(data[0]._id);
        }
      } catch (err) {
        console.error('Failed to load hospitals', err);
      }
    };
    fetchHospitals();
  }, []);

  // Fetch Doctors for selected hospital
  useEffect(() => {
    if (!selectedHospId) return;
    const fetchDoctors = async () => {
      try {
        const data = await getDoctorsApi({ hospitalId: selectedHospId });
        setDoctors(data);
        if (data.length > 0) {
          setSelectedDocId(data[0]._id);
        } else {
          setSelectedDocId('');
        }
      } catch (err) {
        console.error('Failed to load doctors', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, [selectedHospId]);

  // Fetch queue data for selected doctor, date & session
  const fetchQueue = async () => {
    if (!selectedDocId) return;
    try {
      const data = await getTodayQueueApi(selectedDocId, selectedDate, selectedSession);
      setQueueData(data);
    } catch (err) {
      console.error('Failed to fetch queue list', err);
    }
  };

  usePolling(fetchQueue, 5000, Boolean(selectedDocId));

  const handleAction = async (actionFn, tokenId) => {
    if (isFutureDate) {
      alert('Cannot execute live queue actions on future appointments!');
      return;
    }
    setActionLoadingId(tokenId);
    try {
      await actionFn(tokenId);
      await fetchQueue();
    } catch (err) {
      alert(err.response?.data?.message || 'Action failed');
    } finally {
      setActionLoadingId(null);
    }
  };

  const selectedHospInfo = hospitals.find((h) => h._id === selectedHospId);
  const stats = queueData?.stats || { total: 0, waiting: 0, completed: 0, skipped: 0, cancelled: 0, capacity: 30, available: 30 };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        {/* Header Title & Walk-in Token Button */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0f172a' }}>Receptionist OPD Management</h1>
            <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
              Central queue control screen. Select Hospital & Date to manage live queues or view future bookings.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <Link to="/book-token" className="btn btn-primary">
              <PlusCircle size={18} />
              <span>Issue Walk-in Token</span>
            </Link>
          </div>
        </div>

        {/* PRIMARY CONTROLS: Hospital Single Source of Truth + Date Picker */}
        <div className="card" style={{ marginBottom: '1.5rem', borderTop: '4px solid #0284c7', padding: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            <div>
              <label className="form-label" style={{ fontWeight: '700', color: '#0f172a' }}>
                🏢 Hospital (Single Source of Truth)
              </label>
              <select
                className="form-select"
                value={selectedHospId}
                onChange={(e) => setSelectedHospId(e.target.value)}
              >
                {hospitals.map((hosp) => (
                  <option key={hosp._id} value={hosp._id}>
                    {hosp.name} ({hosp.locality})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" style={{ fontWeight: '700', color: '#0f172a' }}>
                📅 Appointment Date
              </label>
              <input
                type="date"
                className="form-input"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label">Doctor</label>
              <select
                className="form-select"
                value={selectedDocId}
                onChange={(e) => setSelectedDocId(e.target.value)}
                disabled={doctors.length === 0}
              >
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} ({doc.department}) — {doc.roomNumber}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">Session</label>
              <select
                className="form-select"
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value)}
              >
                <option value="Morning">Morning (09:00 AM - 01:00 PM)</option>
                <option value="Afternoon">Afternoon (02:00 PM - 05:00 PM)</option>
                <option value="Evening">Evening (05:00 PM - 08:00 PM)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Summary Counter Cards */}
        <div className="grid-4" style={{ marginBottom: '2rem' }}>
          <div className="card" style={{ borderLeft: '4px solid #0284c7' }}>
            <p style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>
              Booked Tokens
            </p>
            <div style={{ fontSize: '2rem', fontWeight: '800', color: '#0f172a', marginTop: '0.25rem' }}>
              {stats.total} <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '500' }}>/ {stats.capacity} Max</span>
            </div>
          </div>

          <div className="card" style={{ borderLeft: '4px solid #f59e0b' }}>
            <p style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>
              Waiting Tokens
            </p>
            <div style={{ fontSize: '2rem', fontWeight: '800', color: '#d97706', marginTop: '0.25rem' }}>
              {stats.waiting}
            </div>
          </div>

          <div className="card" style={{ borderLeft: '4px solid #10b981' }}>
            <p style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>
              Completed
            </p>
            <div style={{ fontSize: '2rem', fontWeight: '800', color: '#059669', marginTop: '0.25rem' }}>
              {stats.completed}
            </div>
          </div>

          <div className="card" style={{ borderLeft: '4px solid #8b5cf6' }}>
            <p style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>
              Tokens Available
            </p>
            <div style={{ fontSize: '2rem', fontWeight: '800', color: '#7c3aed', marginTop: '0.25rem' }}>
              {stats.available}
            </div>
          </div>
        </div>

        {/* Future Date Warning Banner */}
        {isFutureDate && (
          <div className="alert-success" style={{ backgroundColor: '#fffbe8', border: '1px solid #fde68a', color: '#92400e', fontSize: '0.925rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Lock size={18} />
            <span>
              <strong>Upcoming Booking View ({selectedDate}):</strong> Viewing advance appointments. Live queue controls (Call/Complete/Skip) activate on appointment date.
            </span>
          </div>
        )}

        {/* Queue Sequence Table */}
        <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f172a' }}>
              {isFutureDate ? 'Upcoming Appointments' : 'Today\'s Live Queue'} — {selectedSession} Session
            </h3>
            <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <RefreshCw size={12} className="spin" /> 5s HTTP Polling
            </span>
          </div>

          {!queueData || queueData.queue.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
              No bookings found for {selectedSession} Session on {selectedDate}.
            </div>
          ) : (
            <div className="table-responsive" style={{ border: 'none' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Token #</th>
                    <th>Patient Name</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Booked / Called</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {queueData.queue.map((item) => (
                    <tr key={item._id}>
                      <td style={{ fontWeight: '800', color: '#0284c7', fontSize: '1.1rem' }}>
                        #{item.tokenNumber}
                      </td>
                      <td style={{ fontWeight: '600', color: '#0f172a' }}>{item.patientName}</td>
                      <td style={{ color: '#64748b' }}>{item.patientPhone || 'N/A'}</td>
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
                        {item.calledAt
                          ? new Date(item.calledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          : new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td>
                        {isFutureDate ? (
                          <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic' }}>
                            Queue starts on {selectedDate}
                          </span>
                        ) : (
                          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                            {(item.status === 'waiting' || item.status === 'called') && (
                              <button
                                onClick={() => handleAction(callPatientApi, item._id)}
                                className="btn btn-primary"
                                style={{ padding: '0.35rem 0.65rem', fontSize: '0.775rem' }}
                                disabled={actionLoadingId === item._id}
                              >
                                <PhoneCall size={14} /> Call
                              </button>
                            )}

                            {(item.status === 'called' || item.status === 'in-progress' || item.status === 'waiting') && (
                              <button
                                onClick={() => handleAction(completePatientApi, item._id)}
                                className="btn btn-success"
                                style={{ padding: '0.35rem 0.65rem', fontSize: '0.775rem' }}
                                disabled={actionLoadingId === item._id}
                              >
                                <CheckCircle size={14} /> Complete
                              </button>
                            )}

                            {(item.status === 'waiting' || item.status === 'called') && (
                              <button
                                onClick={() => handleAction(skipPatientApi, item._id)}
                                className="btn btn-secondary"
                                style={{ padding: '0.35rem 0.65rem', fontSize: '0.775rem', color: '#7c3aed' }}
                                disabled={actionLoadingId === item._id}
                              >
                                <SkipForward size={14} /> Skip
                              </button>
                            )}

                            {item.status !== 'completed' && item.status !== 'cancelled' && (
                              <button
                                onClick={() => handleAction(cancelTokenApi, item._id)}
                                className="btn btn-danger"
                                style={{ padding: '0.35rem 0.65rem', fontSize: '0.775rem' }}
                                disabled={actionLoadingId === item._id}
                              >
                                <XCircle size={14} /> Cancel
                              </button>
                            )}
                          </div>
                        )}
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

export default ReceptionistDashboard;
