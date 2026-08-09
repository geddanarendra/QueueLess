import React, { useState, useEffect } from 'react';
import { getDoctorsApi } from '../services/doctorService';
import { getTodayQueueApi } from '../services/queueService';
import { usePolling } from '../hooks/usePolling';
import TokenBadge from '../components/TokenBadge';
import { Monitor, RefreshCw, Building2 } from 'lucide-react';

const QueueDisplay = () => {
  const [doctors, setDoctors] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState('');
  const [selectedSession, setSelectedSession] = useState('Morning');
  const [queueData, setQueueData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const data = await getDoctorsApi({ available: true });
        setDoctors(data);
        if (data.length > 0) {
          setSelectedDocId(data[0]._id);
        }
      } catch (err) {
        console.error('Failed to load doctors list', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  const fetchQueue = async () => {
    if (!selectedDocId) return;
    try {
      const data = await getTodayQueueApi(selectedDocId, null, selectedSession);
      setQueueData(data);
    } catch (err) {
      console.error('Failed to poll queue display', err);
    }
  };

  usePolling(fetchQueue, 5000, Boolean(selectedDocId));

  const currentDoctor = doctors.find((d) => d._id === selectedDocId);
  const servingToken = queueData?.queue?.find((q) => q.status === 'in-progress' || q.status === 'called');
  const waitingList = queueData?.queue?.filter((q) => q.status === 'waiting' || q.status === 'called') || [];

  return (
    <div style={{ backgroundColor: '#0f172a', minHeight: 'calc(100vh - 64px)', color: '#ffffff', padding: '2rem 1.5rem' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        {/* Header Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Monitor size={28} color="#38bdf8" />
            <div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0 }}>Hospital Live Queue Display</h1>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: 0 }}>
                Real-time waiting room board (Auto-refreshes every 5s)
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <select
              className="form-select"
              style={{ backgroundColor: '#1e293b', color: '#ffffff', borderColor: '#334155', minWidth: '220px' }}
              value={selectedDocId}
              onChange={(e) => setSelectedDocId(e.target.value)}
            >
              {doctors.map((doc) => (
                <option key={doc._id} value={doc._id}>
                  {doc.name} ({doc.hospitalId?.name || 'Hospital'})
                </option>
              ))}
            </select>

            <select
              className="form-select"
              style={{ backgroundColor: '#1e293b', color: '#ffffff', borderColor: '#334155', minWidth: '130px' }}
              value={selectedSession}
              onChange={(e) => setSelectedSession(e.target.value)}
            >
              <option value="Morning">Morning</option>
              <option value="Afternoon">Afternoon</option>
              <option value="Evening">Evening</option>
            </select>

            <span style={{ fontSize: '0.8rem', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <RefreshCw size={14} className="spin" /> Live
            </span>
          </div>
        </div>

        {currentDoctor && (
          <div>
            {/* Hospital & Doctor Metadata Banner */}
            <div
              style={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '12px',
                padding: '1.25rem 1.5rem',
                marginBottom: '1.5rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#38bdf8', fontWeight: '700' }}>
                  <Building2 size={18} /> {currentDoctor.hospitalId?.name || 'Hospital'} ({currentDoctor.hospitalId?.locality})
                </div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: '800', margin: '0.25rem 0 0 0', color: '#f8fafc' }}>
                  {currentDoctor.department} — {currentDoctor.name}
                </h2>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span style={{ backgroundColor: '#0284c7', color: '#ffffff', padding: '0.35rem 0.85rem', borderRadius: '9999px', fontSize: '0.85rem', fontWeight: '700' }}>
                  {selectedSession} Session
                </span>
                <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: '0.35rem 0 0 0' }}>
                  Room: <strong style={{ color: '#ffffff' }}>{currentDoctor.roomNumber}</strong>
                </p>
              </div>
            </div>

            <div className="grid-2">
              {/* NOW SERVING CARD */}
              <div
                style={{
                  backgroundColor: '#1e293b',
                  border: '2px solid #0284c7',
                  borderRadius: '16px',
                  padding: '2.5rem 2rem',
                  textAlign: 'center',
                  boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)',
                }}
              >
                <div style={{ fontSize: '1rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  NOW SERVING
                </div>

                <div style={{ fontSize: '6.5rem', fontWeight: '900', color: '#38bdf8', margin: '0.5rem 0', lineHeight: 1 }}>
                  {servingToken ? `#${servingToken.tokenNumber}` : '—'}
                </div>

                {servingToken ? (
                  <div>
                    <p style={{ fontSize: '1.2rem', fontWeight: '700', color: '#ffffff', marginBottom: '0.5rem' }}>
                      Patient: {servingToken.patientName}
                    </p>
                    <TokenBadge status={servingToken.status} />
                  </div>
                ) : (
                  <p style={{ color: '#94a3b8' }}>No patient currently in consultation</p>
                )}
              </div>

              {/* UPCOMING SEQUENCE LIST */}
              <div
                style={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '16px',
                  padding: '2rem',
                }}
              >
                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.25rem', color: '#f8fafc' }}>
                  Queue Sequence
                </h3>

                {waitingList.length === 0 ? (
                  <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>No patients waiting in this session queue.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {waitingList.slice(0, 6).map((item, index) => (
                      <div
                        key={item._id}
                        style={{
                          backgroundColor: '#0f172a',
                          border: index === 0 ? '1px solid #0284c7' : '1px solid #334155',
                          padding: '1rem 1.25rem',
                          borderRadius: '10px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <span style={{ fontSize: '1.5rem', fontWeight: '800', color: '#38bdf8' }}>
                            #{item.tokenNumber}
                          </span>
                          <div>
                            <p style={{ fontWeight: '600', color: '#f8fafc', margin: 0, fontSize: '0.95rem' }}>
                              {item.patientName}
                            </p>
                            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                              {index === 0 ? 'NEXT' : `WAITING (${index} ahead)`}
                            </span>
                          </div>
                        </div>

                        <TokenBadge status={item.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QueueDisplay;
