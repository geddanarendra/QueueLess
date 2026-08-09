import React, { useState, useEffect } from 'react';
import { getPatientAppointmentsApi } from '../services/queueService';
import TokenBadge from '../components/TokenBadge';
import Sidebar from '../components/Sidebar';
import { History, Calendar, Building2, Stethoscope, Clock } from 'lucide-react';

const AppointmentHistory = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All');

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await getPatientAppointmentsApi();
        setAppointments(data);
      } catch (err) {
        console.error('Failed to fetch appointment history', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];

  const filteredAppointments = appointments.filter((item) => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Upcoming') return item.date > todayStr && item.status !== 'cancelled';
    if (activeTab === 'Today') return item.date === todayStr;
    if (activeTab === 'Completed') return item.status === 'completed';
    if (activeTab === 'Cancelled') return item.status === 'cancelled';
    if (activeTab === 'Skipped') return item.status === 'skipped';
    return true;
  });

  const getSessionTimeLabel = (session) => {
    switch (session) {
      case 'Morning':
        return '09:00 AM – 01:00 PM';
      case 'Afternoon':
        return '02:00 PM – 05:00 PM';
      case 'Evening':
        return '05:00 PM – 08:00 PM';
      default:
        return '09:00 AM – 01:00 PM';
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0f172a' }}>Appointment History</h1>
          <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
            View and manage your past, active, and upcoming hospital appointments
          </p>
        </div>

        {/* Tab Navigation Controls */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {['All', 'Upcoming', 'Today', 'Completed', 'Cancelled', 'Skipped'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem' }}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="card" style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
            Loading appointment history...
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="card" style={{ padding: '3rem', textAlign: 'center', color: '#64748b' }}>
            <Calendar size={48} color="#94a3b8" style={{ marginBottom: '1rem' }} />
            <p>No appointments found under the '{activeTab}' category.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Hospital & Locality</th>
                  <th>Doctor & Dept</th>
                  <th>Session & Time</th>
                  <th>Token #</th>
                  <th>Room</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((item) => {
                  const isUpcoming = item.date > todayStr && item.status !== 'cancelled';
                  return (
                    <tr key={item._id}>
                      <td style={{ fontWeight: '700', color: '#0f172a' }}>{item.date}</td>
                      <td>
                        <strong style={{ color: '#0f172a' }}>{item.hospitalId?.name || 'Hospital'}</strong>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>📍 {item.hospitalId?.locality}</div>
                      </td>
                      <td>
                        <span style={{ fontWeight: '600' }}>{item.doctorId?.name || 'Doctor'}</span>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>🩺 {item.departmentName || item.doctorId?.department}</div>
                      </td>
                      <td>
                        <span style={{ fontWeight: '600', color: '#0369a1' }}>{item.session} Session</span>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{getSessionTimeLabel(item.session)}</div>
                      </td>
                      <td style={{ fontWeight: '800', color: '#0284c7', fontSize: '1.1rem' }}>
                        #{item.tokenNumber}
                      </td>
                      <td style={{ fontSize: '0.85rem' }}>{item.doctorId?.roomNumber || 'Room N/A'}</td>
                      <td>
                        {isUpcoming ? (
                          <span className="badge badge-waiting" style={{ backgroundColor: '#fef3c7', color: '#92400e' }}>
                            🟡 Upcoming
                          </span>
                        ) : (
                          <TokenBadge status={item.status} />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

export default AppointmentHistory;
