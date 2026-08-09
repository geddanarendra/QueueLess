import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, Clock, ShieldCheck, Users, CalendarCheck, CheckCircle2, ArrowRight } from 'lucide-react';

const Home = () => {
  return (
    <div style={{ backgroundColor: '#ffffff' }}>
      {/* Hero Section */}
      <section
        style={{
          background: 'linear-gradient(135deg, #e0f2fe 0%, #f8fafc 100%)',
          padding: '4rem 1.5rem 5rem 1.5rem',
          textAlign: 'center',
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: '#ffffff',
              border: '1px solid #bae6fd',
              color: '#0284c7',
              padding: '0.35rem 1rem',
              borderRadius: '9999px',
              fontSize: '0.875rem',
              fontWeight: '600',
              marginBottom: '1.5rem',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            }}
          >
            <Activity size={16} /> Smart Hospital Queue Management System
          </div>

          <h1
            style={{
              fontSize: '3rem',
              fontWeight: '800',
              color: '#0f172a',
              lineHeight: 1.15,
              marginBottom: '1.25rem',
              letterSpacing: '-0.025em',
            }}
          >
            Skip the long wait. <br />
            <span style={{ color: '#0284c7' }}>Know your queue position.</span>
          </h1>

          <p
            style={{
              fontSize: '1.2rem',
              color: '#475569',
              maxWidth: '680px',
              margin: '0 auto 2.5rem auto',
              lineHeight: 1.6,
            }}
          >
            QueueLess connects patients, doctors, and hospital receptionists with live token tracking,
            accurate wait-time estimates, and instant notifications.
          </p>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '1rem',
              flexWrap: 'wrap',
            }}
          >
            <Link to="/book-token" className="btn btn-primary btn-lg">
              <CalendarCheck size={20} />
              <span>Book a Token</span>
            </Link>

            <Link to="/queue-display" className="btn btn-secondary btn-lg">
              <Clock size={20} />
              <span>Check Live Queue</span>
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="main-content" style={{ padding: '4rem 1.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.5rem' }}>
            How QueueLess Works
          </h2>
          <p style={{ color: '#64748b', fontSize: '1.05rem' }}>
            Simple, stress-free 4-step workflow for patients and healthcare staff
          </p>
        </div>

        <div className="grid-4">
          <div className="card" style={{ textAlign: 'center', padding: '2rem 1.25rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                backgroundColor: '#e0f2fe',
                color: '#0284c7',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem auto',
                fontWeight: '700',
                fontSize: '1.25rem',
              }}
            >
              1
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.5rem' }}>Book Token</h3>
            <p style={{ fontSize: '0.9rem', color: '#64748b' }}>
              Select department, doctor, and date to generate your unique queue token number.
            </p>
          </div>

          <div className="card" style={{ textAlign: 'center', padding: '2rem 1.25rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                backgroundColor: '#e0f2fe',
                color: '#0284c7',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem auto',
                fontWeight: '700',
                fontSize: '1.25rem',
              }}
            >
              2
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.5rem' }}>Track Live Queue</h3>
            <p style={{ fontSize: '0.9rem', color: '#64748b' }}>
              View your live position, patients ahead, and estimated wait time updating in real time.
            </p>
          </div>

          <div className="card" style={{ textAlign: 'center', padding: '2rem 1.25rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                backgroundColor: '#e0f2fe',
                color: '#0284c7',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem auto',
                fontWeight: '700',
                fontSize: '1.25rem',
              }}
            >
              3
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.5rem' }}>Get Notified</h3>
            <p style={{ fontSize: '0.9rem', color: '#64748b' }}>
              Receive instant alerts when your token is called or your turn is approaching.
            </p>
          </div>

          <div className="card" style={{ textAlign: 'center', padding: '2rem 1.25rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                backgroundColor: '#e0f2fe',
                color: '#0284c7',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem auto',
                fontWeight: '700',
                fontSize: '1.25rem',
              }}
            >
              4
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.5rem' }}>Consult Doctor</h3>
            <p style={{ fontSize: '0.9rem', color: '#64748b' }}>
              Walk right into your assigned doctor room without crowded waiting room stress.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits section */}
      <section style={{ backgroundColor: '#f8fafc', padding: '4rem 1.5rem', borderTop: '1px solid #e2e8f0' }}>
        <div className="main-content">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: '700', color: '#0f172a', marginBottom: '0.5rem' }}>
              Designed for Everyone
            </h2>
            <p style={{ color: '#64748b' }}>Tailored tools for Patients, Doctors, and Hospital Receptionists</p>
          </div>

          <div className="grid-2">
            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <Users color="#0284c7" size={24} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>For Patients</h3>
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.95rem', color: '#475569' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={18} color="#10b981" /> No more sitting hours in crowded waiting rooms
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={18} color="#10b981" /> Accurate estimated waiting time calculation
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={18} color="#10b981" /> Digital history of all consultations & tokens
                </li>
              </ul>
            </div>

            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <ShieldCheck color="#0284c7" size={24} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>For Hospital Staff</h3>
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.95rem', color: '#475569' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={18} color="#10b981" /> One-click patient calling and status updates
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={18} color="#10b981" /> Easily register walk-in patients on reception desk
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle2 size={18} color="#10b981" /> Public waiting room TV queue display screen
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
