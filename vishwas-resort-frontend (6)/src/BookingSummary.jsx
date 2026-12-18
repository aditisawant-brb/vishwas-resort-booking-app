// src/BookingSummary.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from './api';
import bgImg from './assets/night_time.jpg'; 
import { calculatePricing } from './pricing';

export default function BookingSummary() {
  const [bookingData, setBookingData] = useState(null);
  const [rates, setRates] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const fetchBookingDetailsAndRates = async () => {
      try {
        setLoading(true);
        setError(null);

        // Booking data and the resort's current per-pax rates, in parallel.
        // /api/settings/rates is public (no login needed) - unlike
        // /api/admin/settings, which a guest can never call.
        const [data, fetchedRates] = await Promise.all([
          api('/api/bookings/current'),
          api('/api/settings/rates').catch(() => null)
        ]);

        if (isMounted) {
          setBookingData(data);
          if (fetchedRates) setRates(fetchedRates);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'No active booking profile discovered.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchBookingDetailsAndRates();

    return () => {
      isMounted = false;
    };
  }, []);

  // SYSTEM METRIC MATH (With zero-value safety guards)
  const adults = Number(bookingData?.adultsCount || bookingData?.adults || 0);
  const children = Number(bookingData?.childrenCount || bookingData?.children || 0);
  const nights = Number(bookingData?.nightsCount || bookingData?.nights || 1);
  const totalGuests = adults + children || 1;

  // This booking hasn't been submitted yet at this point in the flow, so
  // the backend hasn't computed/stored a totalAmount for it - this is a
  // live PREVIEW only, using the same shared utility (src/pricing.js) that
  // the Admin dashboard and WhatsApp message use. The backend recalculates
  // and stores the authoritative amount itself when the guest actually
  // submits (see handleBookingSubmit below) - it never trusts this number.
  const pricing = calculatePricing(totalGuests, nights, rates || undefined);

  const handleBookingSubmit = async () => {
    if (submitting || submitted) return;
    
    try {
      setSubmitting(true);
      setSubmitError(null);
      
      const bookingId = localStorage.getItem('bookingId') || bookingData?.id;
      if (!bookingId) {
        throw new Error('Booking session is missing. Please return to the booking page.');
      }

      // No pricing fields sent here - the backend computes and stores the
      // authoritative totalAmount itself from data it already has
      // (totalGuests/nights set during the trip-details step).
      await api(`/api/bookings/${bookingId}/submit`, { method: 'POST' });

      setSubmitted(true);
      
      setTimeout(() => {
        navigate('/guest/my-bookings');
      }, 2000);

    } catch (err) {
      setSubmitError(err.message || 'Something went wrong confirming your request. Please try again.');
      setSubmitted(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{...styles.pageContainer, display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh'}}>
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: '32px', color: '#DFB76C', marginBottom: '10px'}}>⏳</div>
          <p style={{color: '#ffffff', letterSpacing: '1px'}}>Retrieving your booking details...</p>
        </div>
      </div>
    );
  }

  if (error || !bookingData) {
    return (
      <div style={{...styles.pageContainer, display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh'}}>
        <div style={{...styles.glassCard, textAlign: 'center', padding: '40px', maxWidth: '500px'}}>
          <span style={{fontSize: '40px'}}>⚠️</span>
          <h2 style={{color: '#ffffff', margin: '15px 0 10px 0'}}>Connection Failed</h2>
          <p style={{color: 'rgba(255,255,255,0.6)', marginBottom: '20px'}}>{error}</p>
          <button onClick={() => window.location.reload()} style={styles.logoutBtn}>Retry Connection</button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.pageContainer}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght=0,400..700;1,400..700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Plus Jakarta Sans', sans-serif; }
      `}</style>

      <main style={styles.mainContent}>
        <div style={styles.stepHeader}>
          <div style={styles.stepLabel}>
            <span style={styles.goldText}>STEP 4</span> <span style={styles.mutedText}>OF 5</span>
          </div>
          <div style={styles.progressTrack}>
            <div style={{ ...styles.progressSegment, width: '20%', background: '#DFB76C' }}></div>
            <div style={{ ...styles.progressSegment, width: '20%', background: '#DFB76C' }}></div>
            <div style={{ ...styles.progressSegment, width: '20%', background: '#DFB76C' }}></div>
            <div style={{ ...styles.progressSegment, width: '20%', background: '#DFB76C' }}></div>
            <div style={{ ...styles.progressSegment, width: '20%', background: 'rgba(255,255,255,0.15)' }}></div>
          </div>
        </div>

        <h1 style={styles.heroTitle}>Review & Confirm</h1>
        <p style={styles.heroSubtitle}>Final luxury packages inclusive of all stay provisions, gourmet dining, and taxes.</p>

        <div style={styles.dashboardGrid}>
          
          <section style={styles.glassCard}>
            <div style={styles.cardHeader}>
              <div style={styles.cardHeaderLeft}>
                <span style={styles.iconContainer}>📄</span>
                <div>
                  <h2 style={styles.cardTitle}>STEP 4: DETAILED BILL & CHARGES</h2>
                  <span style={styles.cardSubtext}>(All-Inclusive Group Rates)</span>
                </div>
              </div>
              <span style={styles.goldText}>🔒</span>
            </div>

            <div style={styles.billContent}>
              <div style={styles.billSection}>
                <h3 style={styles.sectionHeading}>STAY & DINING BUNDLE PACKAGE</h3>
                
                <div style={styles.billRow}>
                  <span>Group Volume</span>
                  <span style={styles.whiteText}>{totalGuests} Head(s) Total</span>
                </div>
                
                <div style={styles.billRow}>
                  <span>Duration Breakdown</span>
                  <span style={styles.whiteText}>{bookingData?.stayDurationText || `${nights} Night${nights === 1 ? '' : 's'}`}</span>
                </div>

                <div style={styles.billRow}>
                  <span>Villa Configuration Assignment</span>
                  <span style={styles.goldText}>{pricing.allocationMessage}</span>
                </div>

                <div style={styles.billRow}>
                  <span>Base Rate <span style={styles.mutedText}>(Per Night)</span></span>
                  <span style={styles.whiteText}>₹{pricing.ratePerPerson.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div style={styles.summaryBox}>
                <div style={styles.billRow}>
                  <span>Package Net Cost</span>
                  <span style={styles.whiteText}>₹{pricing.total.toLocaleString('en-IN')}</span>
                </div>
                <div style={styles.billRow}>
                  <span>GST / Service Fees</span>
                  <span style={{color: '#89c59f'}}>₹0.00 (Inclusive)</span>
                </div>
                <div style={styles.totalAuthorizationRow}>
                  <span style={styles.totalLabel}>Total Final Price</span>
                  <span style={styles.totalValue}>₹{pricing.total.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </section>

          <section style={styles.glassCard}>
            <div style={styles.cardHeader}>
              <div style={styles.cardHeaderLeft}>
                <span style={styles.iconContainer}>🛡️</span>
                <div>
                  <h2 style={styles.cardTitle}>STEP 5: BOOKING REQUEST & PENDING APPROVAL</h2>
                  <span style={styles.cardSubtext}>(Overview)</span>
                </div>
              </div>
              <span style={styles.goldText}>🔒</span>
            </div>

            <div style={styles.innerDarkCard}>
              <div style={styles.innerRow}>
                <span style={styles.innerIcon}>👤</span>
                <span style={styles.innerLabel}>Profile Status:</span>
                <span style={styles.statusBadge}>Verified ✓</span>
              </div>
              <div style={styles.innerRow}>
                <span style={styles.innerIcon}>👥</span>
                <span style={styles.innerLabel}>Total Occupants:</span>
                <span style={styles.whiteText}>{totalGuests} Head(s) ({adults}A / {children}C)</span>
              </div>
              <div style={styles.innerRow}>
                <span style={styles.innerIcon}>🍽️</span>
                <span style={styles.innerLabel}>Dining Strategy:</span>
                <span style={styles.goldText}>{bookingData?.vegGuests || 0} Veg / {bookingData?.nonVegGuests || 0} Non-Veg / {bookingData?.jainGuests || 0} Jain</span>
              </div>
              <div style={styles.innerRow}>
                <span style={styles.innerIcon}>📋</span>
                <span style={styles.innerLabel}>Meal Choices:</span>
                <span style={styles.whiteText}>{[bookingData?.vegSelections, bookingData?.nonVegSelections].filter(Boolean).join(', ') || 'No selections recorded'}</span>
              </div>
              {bookingData?.specialRequests && (
                <div style={styles.innerRow}>
                  <span style={styles.innerIcon}>📝</span>
                  <span style={styles.innerLabel}>Special Requests:</span>
                  <span style={styles.whiteText}>{bookingData.specialRequests}</span>
                </div>
              )}
              <div style={styles.innerRow}>
                <span style={styles.innerIcon}>🪪</span>
                <span style={styles.innerLabel}>ID Document:</span>
                <span style={styles.whiteText}>{bookingData?.idDocumentUploaded ? `${bookingData?.idType || 'Government ID'} uploaded` : 'Not uploaded'}</span>
              </div>
            </div>

            <div style={{...styles.innerDarkCard, textAlign: 'center', marginTop: '20px', padding: '30px 20px'}}>
              <div style={styles.clockIcon}>🕒</div>
              <h3 style={styles.statusTitle}>{bookingData?.statusText || 'STATUS: PENDING REVIEWS'}</h3>
              <p style={styles.statusText}>{bookingData?.statusDescription || 'Your reservation is entering configuration checks.'}</p>

              {submitError && (
                <p style={{...styles.statusText, color: '#ff8080', marginBottom: '12px'}}>{submitError}</p>
              )}

              <button
                onClick={handleBookingSubmit}
                disabled={submitting || submitted}
                style={{
                  ...styles.primaryGoldBtn,
                  opacity: (submitting || submitted) ? 0.7 : 1,
                  cursor: (submitting || submitted) ? 'not-allowed' : 'pointer'
                }}
              >
                {submitted ? 'REDIRECTING TO DASHBOARD... ✓' : submitting ? 'CONFIRMING…' : 'REQUEST FOR BOOKING PRE-AUTHORIZATION'}
                <span style={styles.btnSubtext}>
                  {submitted ? 'Request successfully sent to Admin' : '(Submit Verified Package Request)'}
                </span>
              </button>
            </div>
          </section>

          <section style={styles.sidebarColumn}>
            <div style={styles.compactUserCard}>
              <div style={styles.userIconCircle}>👤</div>
              <div style={styles.userMetaText}>
                <div><span style={styles.mutedText}>Name:</span> <span style={styles.whiteText}>{bookingData?.guestName || 'N/A'}</span></div>
                <div><span style={styles.mutedText}>Email:</span> <span style={styles.whiteText}>{bookingData?.email || 'N/A'}</span></div>
              </div>
            </div>

            <div style={styles.resortOverviewCard}>
              <div style={styles.imageWrapper}>
                <img src={bgImg} alt="Resort Architecture View" style={styles.resortThumbnail} />
                <div style={styles.imageOverlay}>
                  <span style={styles.overlayTitle}>RESORT OVERVIEW</span>
                  <span style={styles.expandIcon}>⛶</span>
                </div>
              </div>
            </div>

            <div style={styles.glassCard}>
              <h3 style={styles.timelineMainTitle}>YOUR NEXT STEPS</h3>
              <div style={styles.timelineContainer}>
                <div style={styles.timelineItem}>
                  <div style={styles.timelineLeft}><div style={{...styles.timelineBadge, background: '#DFB76C', color: '#000'}}>1</div></div>
                  <div style={styles.timelineRight}><div style={styles.timelineStepTitle}>GUEST VERIFICATION (DONE)</div></div>
                </div>
                <div style={{...styles.timelineItem, marginTop: '12px'}}>
                  <div style={styles.timelineLeft}><div style={{...styles.timelineBadge, border: '2px solid #DFB76C', color: '#DFB76C', background: 'transparent'}}>2</div></div>
                  <div style={styles.timelineRight}><div style={{...styles.timelineStepTitle, color: '#DFB76C'}}>REVIEW & REQUEST (CURRENT)</div></div>
                </div>
              </div>
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}

const styles = {
  pageContainer: { minHeight: '100vh', backgroundColor: '#0a0a0a', color: '#bfae99' },
  goldText: { color: '#DFB76C' },
  whiteText: { color: '#ffffff' },
  mutedText: { color: 'rgba(255, 255, 255, 0.4)' },
  logoutBtn: { background: 'transparent', border: '1px solid #DFB76C', color: '#DFB76C', padding: '8px 18px', borderRadius: '4px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' },
  mainContent: { padding: '30px 45px 50px 45px', maxWidth: '1600px', margin: '0 auto' },
  stepHeader: { display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '15px' },
  stepLabel: { fontSize: '12px', fontWeight: '700', letterSpacing: '1.5px' },
  progressTrack: { display: 'flex', gap: '6px', flex: '1', maxWidth: '300px' },
  progressSegment: { height: '3px', borderRadius: '2px' },
  heroTitle: { fontFamily: "'Playfair Display', serif", color: '#ffffff', fontSize: '36px', fontWeight: '400', marginBottom: '8px' },
  heroSubtitle: { fontSize: '14px', color: 'rgba(255, 255, 255, 0.6)', marginBottom: '35px' },
  dashboardGrid: { display: 'grid', gridTemplateColumns: '1.1fr 1.1fr 0.8fr', gap: '24px', alignItems: 'start' },
  glassCard: { background: 'rgba(22, 22, 22, 0.65)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: '16px', padding: '24px' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '16px', marginBottom: '20px' },
  cardHeaderLeft: { display: 'flex', gap: '12px', alignItems: 'center' },
  iconContainer: { fontSize: '18px' },
  cardTitle: { fontSize: '13px', color: 'rgba(255, 255, 255, 0.9)', fontWeight: '700', letterSpacing: '0.5px' },
  cardSubtext: { fontSize: '11px', color: 'rgba(255, 255, 255, 0.4)' },
  billContent: { display: 'flex', flexDirection: 'column', gap: '22px' },
  billSection: { display: 'flex', flexDirection: 'column', gap: '12px' },
  sectionHeading: { fontSize: '11px', color: '#DFB76C', fontWeight: '700', letterSpacing: '1px', marginBottom: '4px' },
  billRow: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'rgba(255, 255, 255, 0.65)' },
  summaryBox: { background: 'rgba(0, 0, 0, 0.3)', borderRadius: '10px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px', border: '1px solid rgba(255, 255, 255, 0.03)' },
  totalAuthorizationRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(223, 183, 108, 0.25)', paddingTop: '12px', marginTop: '4px' },
  totalLabel: { fontSize: '14px', fontWeight: '700', color: '#ffffff' },
  totalValue: { fontSize: '18px', fontWeight: '700', color: '#DFB76C' },
  innerDarkCard: { background: 'rgba(12, 12, 12, 0.6)', border: '1px solid rgba(255, 255, 255, 0.05)', borderRadius: '12px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '15px' },
  innerRow: { display: 'flex', alignItems: 'center', fontSize: '13px', color: 'rgba(255, 255, 255, 0.65)' },
  innerIcon: { marginRight: '12px', fontSize: '14px', color: '#DFB76C' },
  innerLabel: { width: '110px', fontWeight: '500' },
  statusBadge: { background: 'rgba(74, 117, 89, 0.2)', color: '#89c59f', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  clockIcon: { fontSize: '28px', color: '#DFB76C', marginBottom: '12px' },
  statusTitle: { fontSize: '14px', color: '#ffffff', fontWeight: '700', letterSpacing: '0.5px', marginBottom: '8px' },
  statusText: { fontSize: '13px', color: 'rgba(255, 255, 255, 0.6)', marginBottom: '24px' },
  primaryGoldBtn: { background: '#DFB76C', color: '#0e0e0e', border: 'none', borderRadius: '8px', padding: '14px 20px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%' },
  btnSubtext: { fontSize: '10px', fontWeight: '500', opacity: 0.8, marginTop: '2px' },
  sidebarColumn: { display: 'flex', flexDirection: 'column', gap: '24px' },
  compactUserCard: { background: 'rgba(22, 22, 22, 0.65)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: '14px', padding: '16px', display: 'flex', alignItems: 'center', gap: '16px' },
  userIconCircle: { width: '45px', height: '45px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#DFB76C', border: '1px solid rgba(223, 183, 108, 0.2)' },
  userMetaText: { fontSize: '12px', lineHeight: '1.6' },
  resortOverviewCard: { borderRadius: '14px', overflow: 'hidden', border: '1px solid rgba(255, 255, 255, 0.08)' },
  imageWrapper: { position: 'relative', height: '140px' },
  resortThumbnail: { width: '100%', height: '100%', objectFit: 'cover' },
  imageOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(transparent, rgba(0,0,0,0.85))', padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  overlayTitle: { fontFamily: "'Playfair Display', serif", color: '#ffffff', fontSize: '13px', letterSpacing: '1px', fontWeight: '600' },
  expandIcon: { color: '#ffffff', fontSize: '14px', opacity: 0.8 },
  timelineMainTitle: { fontSize: '12px', color: '#ffffff', fontWeight: '700' },
  timelineContainer: { display: 'flex', flexDirection: 'column', marginTop: '15px' },
  timelineItem: { display: 'flex', gap: '16px', alignItems: 'center' },
  timelineLeft: { display: 'flex', flexDirection: 'column', alignItems: 'center' },
  timelineBadge: { width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700' },
  timelineRight: { display: 'flex', alignItems: 'center', flex: 1 },
  timelineStepTitle: { fontSize: '12px', fontWeight: '700', color: '#ffffff' },
};