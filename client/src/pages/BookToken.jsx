import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getHospitalsApi } from '../services/hospitalService';
import { getDoctorsApi } from '../services/doctorService';
import { bookTokenApi } from '../services/queueService';
import { useAuth } from '../hooks/useAuth';
import {
  MapPin,
  Building2,
  Stethoscope,
  UserCheck,
  Calendar,
  Clock,
  CheckCircle2,
  Search,
  ArrowRight,
  ArrowLeft,
  ShieldAlert,
  Sun,
  Sunset,
  Moon,
  Sparkles,
} from 'lucide-react';

const LOCALITIES = [
  'Anandapuram',
  'Madhurawada',
  'PM Palem',
  'Gajuwaka',
  'MVP Colony',
  'Dwaraka Nagar',
  'NAD',
  'Seethammadhara',
  'Visakhapatnam',
];

const BookToken = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Booking Mode State: 'nearby' or 'search'
  const [bookingMode, setBookingMode] = useState('nearby');
  const [step, setStep] = useState(1);

  // Discovery Data States
  const [hospitals, setHospitals] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Selections
  const [selectedLocality, setSelectedLocality] = useState('Anandapuram');
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSession, setSelectedSession] = useState('Morning');

  // Search Mode Query
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  // Staff Walk-in fields
  const [walkinName, setWalkinName] = useState('');
  const [walkinPhone, setWalkinPhone] = useState('');

  // Confirmation result
  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);

  // Fetch Hospitals when locality changes in 'nearby' mode
  useEffect(() => {
    if (bookingMode === 'nearby') {
      fetchHospitalsForLocality(selectedLocality);
    }
  }, [selectedLocality, bookingMode]);

  const fetchHospitalsForLocality = async (loc) => {
    setLoading(true);
    try {
      const data = await getHospitalsApi({ locality: loc });
      setHospitals(data);
      if (data.length > 0) {
        setSelectedHospital(data[0]);
      } else {
        setSelectedHospital(null);
      }
    } catch (err) {
      setError('Failed to fetch hospitals for selected locality');
    } finally {
      setLoading(false);
    }
  };

  // Fetch doctors when hospital & department are selected
  useEffect(() => {
    if (selectedHospital && selectedDepartment && bookingMode === 'nearby') {
      fetchDoctorsForDepartment(selectedHospital._id, selectedDepartment);
    }
  }, [selectedHospital, selectedDepartment, bookingMode]);

  const fetchDoctorsForDepartment = async (hospId, dept) => {
    setLoading(true);
    try {
      const data = await getDoctorsApi({ hospitalId: hospId, department: dept, available: true });
      setDoctors(data);
    } catch (err) {
      setError('Failed to fetch doctors list');
    } finally {
      setLoading(false);
    }
  };

  // Preferred Doctor Search API effect
  useEffect(() => {
    if (bookingMode === 'search') {
      searchDoctors(searchQuery);
    }
  }, [searchQuery, bookingMode]);

  const searchDoctors = async (q) => {
    setLoading(true);
    try {
      const data = await getDoctorsApi({ search: q, available: true });
      setSearchResults(data);
    } catch (err) {
      setError('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleHospitalSelect = (hosp) => {
    setSelectedHospital(hosp);
    if (hosp.departments && hosp.departments.length > 0) {
      setSelectedDepartment(hosp.departments[0]);
    } else {
      setSelectedDepartment('');
    }
    setStep(3);
  };

  const handleDoctorSelect = (doc) => {
    setSelectedDoctor(doc);
    if (bookingMode === 'search') {
      setSelectedHospital(doc.hospitalId);
      setSelectedDepartment(doc.department);
      setStep(5); // Jump straight to date & session selection in search mode!
    } else {
      setStep(5);
    }
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedDoctor || !selectedHospital) {
      return setError('Please complete all selection steps');
    }

    setSubmitting(true);
    try {
      const isStaff = user && (user.role === 'receptionist' || user.role === 'admin');
      const payload = {
        doctorId: selectedDoctor._id,
        hospitalId: selectedHospital._id || selectedDoctor.hospitalId?._id,
        date: selectedDate,
        session: selectedSession,
        patientName: isStaff ? walkinName : user ? user.name : 'Walk-in Patient',
        patientPhone: isStaff ? walkinPhone : user ? user.phone : '',
      };

      const result = await bookTokenApi(payload);
      setBookingResult(result);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book token. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetBookingForm = () => {
    setBookingResult(null);
    setStep(1);
    setSelectedDoctor(null);
    setSearchQuery('');
  };

  return (
    <div style={{ maxWidth: '850px', margin: '2rem auto', padding: '0 1rem' }}>
      {bookingResult ? (
        /* CONFIRMATION SCREEN */
        <div className="card" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              backgroundColor: '#dcfce7',
              color: '#166534',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.5rem auto',
            }}
          >
            <CheckCircle2 size={36} />
          </div>

          <h2 style={{ fontSize: '1.8rem', fontWeight: '800', color: '#0f172a', marginBottom: '0.25rem' }}>
            Token Generated Successfully!
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '2rem' }}>
            Your queue token is confirmed for <strong>{bookingResult.session} Session</strong> on {selectedDate}.
          </p>

          <div
            style={{
              backgroundColor: '#f8fafc',
              border: '2px dashed #0284c7',
              borderRadius: '16px',
              padding: '2rem',
              marginBottom: '2rem',
            }}
          >
            <p style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700', letterSpacing: '0.05em' }}>
              YOUR ASSIGNED TOKEN NUMBER
            </p>
            <div style={{ fontSize: '4.5rem', fontWeight: '900', color: '#0284c7', lineHeight: 1, margin: '0.5rem 0' }}>
              #{bookingResult.token.tokenNumber}
            </div>
            <div style={{ display: 'inline-block', backgroundColor: '#e0f2fe', color: '#0369a1', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.85rem', fontWeight: '600', marginBottom: '1.25rem' }}>
              {bookingResult.session} Session (09:00 AM - 01:00 PM)
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginTop: '1.25rem', textAlign: 'left', borderTop: '1px solid #e2e8f0', paddingTop: '1.25rem' }}>
              <div>
                <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Hospital</p>
                <p style={{ fontWeight: '700', color: '#0f172a' }}>{bookingResult.hospitalName}</p>
              </div>
              <div>
                <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Doctor</p>
                <p style={{ fontWeight: '700', color: '#0f172a' }}>{bookingResult.doctorName}</p>
              </div>
              <div>
                <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Room & Location</p>
                <p style={{ fontWeight: '600', color: '#0284c7' }}>{bookingResult.roomNumber}</p>
              </div>
              <div>
                <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Patients Ahead</p>
                <p style={{ fontWeight: '700', color: '#0f172a' }}>{bookingResult.patientsAhead}</p>
              </div>
              <div>
                <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Est. Waiting Time</p>
                <p style={{ fontWeight: '800', color: '#0284c7' }}>{bookingResult.estimatedWaitTime} minutes</p>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {user && user.role === 'patient' ? (
              <Link to="/patient/dashboard" className="btn btn-primary btn-lg">
                Go to My Dashboard
              </Link>
            ) : (
              <button onClick={resetBookingForm} className="btn btn-primary btn-lg">
                Book Another Token
              </button>
            )}
            <Link to="/queue-display" className="btn btn-secondary btn-lg">
              View Waiting Room Display
            </Link>
          </div>
        </div>
      ) : (
        /* MAIN BOOKING STEP WORKFLOW */
        <div className="card" style={{ padding: '2.5rem 2rem' }}>
          {/* Top Title & Mode Selector */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '1.8rem', fontWeight: '800', color: '#0f172a' }}>
              Book Your Queue Token
            </h1>
            <p style={{ color: '#64748b', fontSize: '0.95rem', marginTop: '0.25rem' }}>
              Find hospitals by locality or search for your preferred doctor directly
            </p>

            {/* Mode Switcher Toggle */}
            <div
              style={{
                display: 'inline-flex',
                backgroundColor: '#f1f5f9',
                padding: '0.35rem',
                borderRadius: '12px',
                marginTop: '1.25rem',
                border: '1px solid #e2e8f0',
              }}
            >
              <button
                onClick={() => {
                  setBookingMode('nearby');
                  setStep(1);
                }}
                className={`btn ${bookingMode === 'nearby' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ borderRadius: '8px', fontSize: '0.875rem', border: 'none' }}
              >
                <MapPin size={16} /> 📍 Find Nearby Hospital / Doctor
              </button>
              <button
                onClick={() => {
                  setBookingMode('search');
                  setStep(1);
                }}
                className={`btn ${bookingMode === 'search' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ borderRadius: '8px', fontSize: '0.875rem', border: 'none' }}
              >
                <Search size={16} /> 🔍 Search Preferred Doctor
              </button>
            </div>
          </div>

          {error && (
            <div className="alert-error" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldAlert size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* MODE 1: FIND NEARBY STEP WORKFLOW */}
          {bookingMode === 'nearby' && (
            <div>
              {/* Progress Bar Indicator */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '2rem',
                  paddingBottom: '1rem',
                  borderBottom: '1px solid #e2e8f0',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  color: '#64748b',
                }}
              >
                <span style={{ color: step >= 1 ? '#0284c7' : '#94a3b8' }}>1. Locality</span>
                <span>→</span>
                <span style={{ color: step >= 2 ? '#0284c7' : '#94a3b8' }}>2. Hospital</span>
                <span>→</span>
                <span style={{ color: step >= 3 ? '#0284c7' : '#94a3b8' }}>3. Department</span>
                <span>→</span>
                <span style={{ color: step >= 4 ? '#0284c7' : '#94a3b8' }}>4. Doctor</span>
                <span>→</span>
                <span style={{ color: step >= 5 ? '#0284c7' : '#94a3b8' }}>5. Session</span>
              </div>

              {/* STEP 1: LOCALITY SELECTION */}
              {step === 1 && (
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <MapPin color="#0284c7" size={20} /> Step 1: Choose Your Locality
                  </h3>
                  <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                    Select your preferred area in Visakhapatnam to discover nearby hospitals and clinics:
                  </p>

                  <div className="grid-2" style={{ gap: '0.75rem', marginBottom: '1.75rem' }}>
                    {LOCALITIES.map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => setSelectedLocality(loc)}
                        style={{
                          padding: '1rem',
                          textAlign: 'left',
                          borderRadius: '8px',
                          border: selectedLocality === loc ? '2px solid #0284c7' : '1px solid #e2e8f0',
                          backgroundColor: selectedLocality === loc ? '#f0f9ff' : '#ffffff',
                          cursor: 'pointer',
                          fontWeight: selectedLocality === loc ? '700' : '500',
                          color: selectedLocality === loc ? '#0284c7' : '#0f172a',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span>📍 {loc}</span>
                        {selectedLocality === loc && <CheckCircle2 size={18} color="#0284c7" />}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setStep(2)}
                    className="btn btn-primary btn-lg"
                    style={{ width: '100%' }}
                  >
                    <span>View Hospitals in {selectedLocality}</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              )}

              {/* STEP 2: HOSPITAL SELECTION */}
              {step === 2 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Building2 color="#0284c7" size={20} /> Step 2: Select Hospital in {selectedLocality}
                    </h3>
                    <button onClick={() => setStep(1)} className="btn btn-secondary" style={{ fontSize: '0.8rem' }}>
                      <ArrowLeft size={14} /> Change Locality
                    </button>
                  </div>

                  {loading ? (
                    <p style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Loading hospitals...</p>
                  ) : hospitals.length === 0 ? (
                    <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>
                      No demo hospitals found in {selectedLocality}. Try another locality.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                      {hospitals.map((hosp) => (
                        <div
                          key={hosp._id}
                          className="card"
                          style={{
                            border: selectedHospital?._id === hosp._id ? '2px solid #0284c7' : '1px solid #e2e8f0',
                            backgroundColor: selectedHospital?._id === hosp._id ? '#f0f9ff' : '#ffffff',
                            padding: '1.25rem',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                              <h4 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#0f172a' }}>
                                {hosp.name}
                              </h4>
                              <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0.25rem 0' }}>
                                📍 {hosp.address}
                              </p>
                              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                                {hosp.departments.map((dept) => (
                                  <span
                                    key={dept}
                                    style={{
                                      fontSize: '0.75rem',
                                      backgroundColor: '#e2e8f0',
                                      color: '#334155',
                                      padding: '0.15rem 0.5rem',
                                      borderRadius: '4px',
                                    }}
                                  >
                                    {dept}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <button
                              onClick={() => handleHospitalSelect(hosp)}
                              className="btn btn-primary"
                              style={{ padding: '0.5rem 1rem' }}
                            >
                              Select Hospital
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 3: DEPARTMENT SELECTION */}
              {step === 3 && selectedHospital && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Stethoscope color="#0284c7" size={20} /> Step 3: Select Department at {selectedHospital.name}
                    </h3>
                    <button onClick={() => setStep(2)} className="btn btn-secondary" style={{ fontSize: '0.8rem' }}>
                      <ArrowLeft size={14} /> Back to Hospitals
                    </button>
                  </div>

                  <div className="grid-2" style={{ gap: '0.75rem', marginBottom: '1.5rem' }}>
                    {selectedHospital.departments.map((dept) => (
                      <button
                        key={dept}
                        type="button"
                        onClick={() => {
                          setSelectedDepartment(dept);
                          setStep(4);
                        }}
                        style={{
                          padding: '1rem',
                          textAlign: 'left',
                          borderRadius: '8px',
                          border: selectedDepartment === dept ? '2px solid #0284c7' : '1px solid #e2e8f0',
                          backgroundColor: selectedDepartment === dept ? '#f0f9ff' : '#ffffff',
                          cursor: 'pointer',
                          fontWeight: '600',
                          color: '#0f172a',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span>🩺 {dept}</span>
                        <ArrowRight size={16} color="#0284c7" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 4: DOCTOR SELECTION */}
              {step === 4 && (
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <UserCheck color="#0284c7" size={20} /> Step 4: Select Doctor ({selectedDepartment})
                    </h3>
                    <button onClick={() => setStep(3)} className="btn btn-secondary" style={{ fontSize: '0.8rem' }}>
                      <ArrowLeft size={14} /> Back to Departments
                    </button>
                  </div>

                  {loading ? (
                    <p style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Loading doctors...</p>
                  ) : doctors.length === 0 ? (
                    <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>
                      No available doctors found for {selectedDepartment} at this hospital.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                      {doctors.map((doc) => (
                        <div key={doc._id} className="card" style={{ padding: '1.25rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                            <div>
                              <h4 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0f172a' }}>
                                {doc.name}
                              </h4>
                              <p style={{ color: '#0284c7', fontWeight: '600', fontSize: '0.9rem' }}>
                                {doc.specialization} — {doc.experience} Years Experience
                              </p>
                              <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.25rem' }}>
                                Room: <strong>{doc.roomNumber}</strong> | Avg Time: <strong>{doc.averageConsultationTime} mins</strong>
                              </p>
                              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem', fontSize: '0.825rem' }}>
                                <span style={{ backgroundColor: '#fef3c7', color: '#92400e', padding: '0.2rem 0.5rem', borderRadius: '4px', fontWeight: '600' }}>
                                  Queue Length: {doc.currentQueueLength || 0} patients
                                </span>
                                <span style={{ backgroundColor: '#e0f2fe', color: '#0369a1', padding: '0.2rem 0.5rem', borderRadius: '4px', fontWeight: '600' }}>
                                  Est. Wait: {doc.estimatedWaitTimeMinutes || 0} mins
                                </span>
                              </div>
                            </div>

                            <button
                              onClick={() => handleDoctorSelect(doc)}
                              className="btn btn-primary"
                              style={{ padding: '0.6rem 1.25rem' }}
                            >
                              Select Doctor
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* MODE 2: SEARCH PREFERRED DOCTOR */}
          {bookingMode === 'search' && step === 1 && (
            <div>
              <div style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" style={{ fontSize: '1.05rem', fontWeight: '700' }}>
                  Search Doctor by Name, Specialty, Hospital, or Locality
                </label>
                <div style={{ position: 'relative' }}>
                  <Search
                    size={20}
                    style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: '44px', fontSize: '1rem', padding: '0.8rem 1rem 0.8rem 44px' }}
                    placeholder="Search e.g. 'Dr. Suresh', 'Cardiologist', 'Apollo', 'Anandapuram'..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {loading ? (
                <p style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Searching doctors...</p>
              ) : searchResults.length === 0 ? (
                <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>
                  No doctors matched your search query. Try typing another doctor name or specialization.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                  {searchResults.map((doc) => (
                    <div key={doc._id} className="card" style={{ padding: '1.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                        <div>
                          <h4 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#0f172a' }}>
                            {doc.name}
                          </h4>
                          <p style={{ color: '#0284c7', fontWeight: '600', fontSize: '0.9rem' }}>
                            {doc.specialization} — {doc.experience} Years Exp
                          </p>
                          <p style={{ fontSize: '0.85rem', color: '#475569', marginTop: '0.25rem' }}>
                            🏥 <strong>{doc.hospitalId?.name || 'Hospital'}</strong> ({doc.hospitalId?.locality})
                          </p>
                          <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
                            Room: {doc.roomNumber} | Avg Time: {doc.averageConsultationTime} min
                          </p>
                        </div>

                        <button
                          onClick={() => handleDoctorSelect(doc)}
                          className="btn btn-primary"
                          style={{ padding: '0.6rem 1.25rem' }}
                        >
                          Select Doctor
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STEP 5: DATE & SESSION SELECTION (COMMON FOR BOTH MODES) */}
          {step === 5 && selectedDoctor && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Calendar color="#0284c7" size={20} /> Step 5: Select Date & Session for {selectedDoctor.name}
                </h3>
                <button
                  onClick={() => setStep(bookingMode === 'search' ? 1 : 4)}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.8rem' }}
                >
                  <ArrowLeft size={14} /> Back
                </button>
              </div>

              {/* Staff Walk-In Input */}
              {user && (user.role === 'receptionist' || user.role === 'admin') && (
                <div style={{ backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', padding: '1.25rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
                  <p style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0369a1', marginBottom: '0.75rem' }}>
                    Walk-In Patient Details (Reception Desk)
                  </p>
                  <div className="form-group">
                    <label className="form-label">Patient Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Enter patient full name"
                      value={walkinName}
                      onChange={(e) => setWalkinName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Patient Phone</label>
                    <input
                      type="tel"
                      className="form-input"
                      placeholder="Patient phone number"
                      value={walkinPhone}
                      onChange={(e) => setWalkinPhone(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <form onSubmit={handleBookSubmit}>
                {/* Date Picker */}
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label className="form-label">Select Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={selectedDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    required
                  />
                </div>

                {/* Session Selection */}
                <div className="form-group" style={{ marginBottom: '2rem' }}>
                  <label className="form-label">Select Consultation Session</label>
                  <div className="grid-3" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    <div
                      onClick={() => setSelectedSession('Morning')}
                      style={{
                        padding: '1.25rem',
                        borderRadius: '12px',
                        border: selectedSession === 'Morning' ? '2px solid #0284c7' : '1px solid #e2e8f0',
                        backgroundColor: selectedSession === 'Morning' ? '#f0f9ff' : '#ffffff',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.25rem' }}>
                        <Sun size={18} color="#f59e0b" /> Morning
                      </div>
                      <p style={{ fontSize: '0.8rem', color: '#64748b' }}>09:00 AM – 01:00 PM</p>
                      <span style={{ fontSize: '0.75rem', color: '#166534', fontWeight: '600', marginTop: '0.5rem', display: 'inline-block' }}>
                        Available Tokens: 12
                      </span>
                    </div>

                    <div
                      onClick={() => setSelectedSession('Afternoon')}
                      style={{
                        padding: '1.25rem',
                        borderRadius: '12px',
                        border: selectedSession === 'Afternoon' ? '2px solid #0284c7' : '1px solid #e2e8f0',
                        backgroundColor: selectedSession === 'Afternoon' ? '#f0f9ff' : '#ffffff',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.25rem' }}>
                        <Sunset size={18} color="#d97706" /> Afternoon
                      </div>
                      <p style={{ fontSize: '0.8rem', color: '#64748b' }}>02:00 PM – 05:00 PM</p>
                      <span style={{ fontSize: '0.75rem', color: '#166534', fontWeight: '600', marginTop: '0.5rem', display: 'inline-block' }}>
                        Available Tokens: 8
                      </span>
                    </div>

                    <div
                      onClick={() => setSelectedSession('Evening')}
                      style={{
                        padding: '1.25rem',
                        borderRadius: '12px',
                        border: selectedSession === 'Evening' ? '2px solid #0284c7' : '1px solid #e2e8f0',
                        backgroundColor: selectedSession === 'Evening' ? '#f0f9ff' : '#ffffff',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.25rem' }}>
                        <Moon size={18} color="#4f46e5" /> Evening
                      </div>
                      <p style={{ fontSize: '0.8rem', color: '#64748b' }}>05:00 PM – 08:00 PM</p>
                      <span style={{ fontSize: '0.75rem', color: '#166534', fontWeight: '600', marginTop: '0.5rem', display: 'inline-block' }}>
                        Available Tokens: 15
                      </span>
                    </div>
                  </div>
                </div>

                {/* Final Booking Summary Review */}
                <div
                  style={{
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '1.25rem',
                    marginBottom: '1.5rem',
                    fontSize: '0.9rem',
                  }}
                >
                  <p style={{ fontWeight: '700', color: '#0f172a', marginBottom: '0.5rem' }}>
                    Booking Summary Review:
                  </p>
                  <p><strong>Doctor:</strong> {selectedDoctor.name} ({selectedDoctor.specialization})</p>
                  <p><strong>Hospital:</strong> {selectedHospital?.name || selectedDoctor.hospitalId?.name}</p>
                  <p><strong>Date & Session:</strong> {selectedDate} — {selectedSession} Session</p>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%' }}
                  disabled={submitting}
                >
                  <Sparkles size={20} />
                  <span>{submitting ? 'Generating Token #1...' : `Generate Token (#1 Sequence)`}</span>
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BookToken;
