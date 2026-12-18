import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from './api';
import nightTimeBg from './assets/night_time.jpg';
import { calculatePricing } from './pricing';

export const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap');

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    font-family: 'Inter', sans-serif;
  }

  .page-container {
    min-height: 100vh;
    background: linear-gradient(rgba(5, 5, 5, 0.88), rgba(5, 5, 5, 0.92)), url('${nightTimeBg}');
    background-size: cover;
    background-position: center;
    background-attachment: fixed;
    color: #e5e5e5;
    display: flex;
    flex-direction: column;
  }

  .navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 50px;
    background: rgba(4, 4, 4, 0.85);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.03);
  }

  .brand-container {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .logo-img {
    width: 38px;
    height: 38px;
    object-fit: cover;
    border-radius: 4px;
    border: 1px solid rgba(229, 184, 105, 0.3);
  }

  .logo-text {
    font-size: 20px;
    font-family: 'Playfair Display', serif;
    font-weight: 700;
    letter-spacing: 1.5px;
    color: #e5b869; 
    text-transform: uppercase;
  }

  .nav-menu-wrapper {
    display: flex;
    align-items: center;
    gap: 50px;
  }

  .nav-links {
    display: flex;
    list-style: none;
    gap: 32px;
    font-size: 13px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  .nav-links li { 
    cursor: pointer; 
    color: #ffffff;
    transition: color 0.2s;
  }
  
  .nav-links li:hover { color: #e5b869; }

  .user-profile-section {
    display: flex;
    align-items: center;
    gap: 20px;
  }

  .guest-badge {
    font-size: 14px;
    font-weight: 600;
    color: #ffffff;
  }

  .logout-btn {
    background: transparent;
    border: 1px solid #e5b869;
    color: #e5b869;
    padding: 8px 18px;
    font-size: 12px;
    font-weight: 600;
    border-radius: 4px;
    cursor: pointer;
    text-transform: uppercase;
    letter-spacing: 1px;
    transition: all 0.2s ease;
  }

  .logout-btn:hover {
    background: #e5b869;
    color: #000;
  }

  .main-content {
    padding: 40px 50px;
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  .step-tracker-header {
    margin-bottom: 35px;
  }

  .step-number-title {
    font-size: 12px;
    font-weight: 700;
    color: #e5b869;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 5px;
  }

  .step-number-title span {
    color: rgba(255, 255, 255, 0.4);
  }

  .progress-bar-container {
    display: flex;
    gap: 6px;
    width: 240px;
    margin-top: 10px;
  }

  .progress-segment {
    height: 3px;
    flex: 1;
    background: rgba(255, 255, 255, 0.15);
    border-radius: 2px;
  }

  .progress-segment.active {
    background: #e5b869;
  }

  .main-page-heading {
    font-family: 'Playfair Display', serif;
    font-size: 38px;
    font-weight: 500;
    color: #ffffff;
    margin-top: 12px;
  }

  .main-page-subtext {
    font-size: 15px;
    color: rgba(255, 255, 255, 0.6);
    margin-top: 8px;
  }

  .content-grid {
    display: grid;
    grid-template-columns: 1.1fr 1.1fr 340px;
    gap: 25px;
    margin-top: 20px;
    align-items: start;
  }

  .glass-card {
    background: rgba(14, 14, 14, 0.65);
    border-radius: 18px;
    padding: 35px;
    border: 1px solid rgba(255, 255, 255, 0.04);
    display: flex;
    flex-direction: column;
    gap: 24px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
  }

  .card-header {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 5px;
  }

  .card-icon-wrapper {
    width: 36px;
    height: 36px;
    border: 1px solid rgba(255, 255, 255, 0.08);
    background: rgba(255, 255, 255, 0.02);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #e5b869;
  }

  .card-title {
    font-size: 20px;
    font-family: 'Playfair Display', serif;
    font-weight: 500;
    color: #ffffff;
    letter-spacing: 0.3px;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .form-group label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1.2px;
    color: rgba(255, 255, 255, 0.5);
  }

  .form-control {
    background: rgba(20, 20, 20, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.08);
    color: #ffffff;
    padding: 15px 18px;
    border-radius: 8px;
    font-size: 14px;
    outline: none;
    transition: all 0.2s ease;
    width: 100%;
  }

  .form-control:focus { 
    border-color: #e5b869; 
    background: rgba(30, 30, 30, 0.9);
  }

  .form-control[type="date"]::-webkit-calendar-picker-indicator {
    filter: invert(1);
    opacity: 0.5;
    cursor: pointer;
  }

  .date-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 18px;
  }

  .counter-box {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: rgba(20, 20, 20, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.08);
    padding: 14px 18px;
    border-radius: 8px;
  }

  .counter-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .counter-name { font-size: 14px; color: #ffffff; font-weight: 500; }
  .counter-desc { font-size: 12px; color: rgba(255, 255, 255, 0.4); }

  .counter-controls {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .counter-btn {
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.15);
    color: #ffffff;
    width: 32px;
    height: 32px;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    transition: all 0.2s ease;
  }

  .counter-btn:hover:not(:disabled) {
    border-color: #e5b869;
    color: #e5b869;
    background: rgba(229, 184, 105, 0.05);
  }

  .counter-btn:disabled {
    opacity: 0.2;
    cursor: not-allowed;
  }

  .counter-value {
    font-size: 15px;
    font-weight: 600;
    width: 20px;
    text-align: center;
    color: #ffffff;
  }

  .selection-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 15px;
  }

  .selection-card {
    background: rgba(18, 18, 18, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.08);
    padding: 18px;
    border-radius: 8px;
    cursor: pointer;
    position: relative;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
  }

  .selection-card:hover { 
    border-color: rgba(229, 184, 105, 0.4); 
    background: rgba(255, 255, 255, 0.02);
  }
  
  .selection-card.active {
    border-color: #e5b869;
    background: rgba(229, 184, 105, 0.03);
  }

  .selection-card.active::after {
    content: '✓';
    position: absolute;
    top: -6px;
    right: -6px;
    background: #e5b869;
    color: #050505;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    font-weight: bold;
  }

  .selection-text {
    font-size: 13px;
    color: #ffffff;
    font-weight: 500;
    letter-spacing: 0.3px;
  }

  .divider {
    display: flex;
    align-items: center;
    text-align: center;
    color: rgba(255, 255, 255, 0.3);
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 2px;
    margin: 5px 0;
  }
  
  .divider::before, .divider::after {
    content: '';
    flex: 1;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  }
  
  .divider:not(:empty)::before { margin-right: 15px; }
  .divider:not(:empty)::after { margin-left: 15px; }

  .highlight-area {
    border: 1px dashed rgba(229, 184, 105, 0.25);
    border-radius: 12px;
    padding: 24px;
    text-align: center;
    background: rgba(229, 184, 105, 0.02);
  }

  .highlight-title {
    color: #e5b869;
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 4px;
  }
  
  .highlight-sub {
    color: rgba(255, 255, 255, 0.4);
    font-size: 12px;
  }

  .journey-title {
    font-family: 'Playfair Display', serif;
    font-size: 20px;
    color: #ffffff;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    padding-bottom: 18px;
    margin-bottom: 25px;
    font-weight: 500;
  }

  .timeline {
    display: flex;
    flex-direction: column;
    gap: 32px;
    position: relative;
    margin-bottom: 20px;
  }

  .timeline::before {
    content: '';
    position: absolute;
    left: 13px;
    top: 5px;
    bottom: 35px;
    width: 1px;
    background: rgba(255, 255, 255, 0.08);
  }

  .timeline-step {
    display: flex;
    gap: 16px;
    position: relative;
    z-index: 1;
  }

  .step-indicator {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #0f0f0f;
    border: 1px solid rgba(255, 255, 255, 0.15);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.4);
  }

  .timeline-step.completed .step-indicator {
    background: rgba(229, 184, 105, 0.1);
    color: #e5b869;
    border-color: #e5b869;
  }

  .timeline-step.active .step-indicator {
    background: #e5b869;
    color: #050505;
    border-color: #e5b869;
  }

  .step-content {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-top: 4px;
  }

  .step-title { color: rgba(255, 255, 255, 0.4); font-size: 14px; font-weight: 500; }
  .timeline-step.completed .step-title { color: rgba(255, 255, 255, 0.85); }
  .timeline-step.active .step-title { color: #ffffff; font-weight: 600; }

  .step-status { font-size: 12px; color: #e5b869; font-weight: 500; margin-top: 2px; }

  .primary-btn {
    width: 100%;
    background: #e5b869;
    color: #050505;
    border: none;
    padding: 16px;
    border-radius: 6px;
    font-weight: 700;
    font-size: 13px;
    cursor: pointer;
    margin-top: 20px;
    transition: background 0.2s ease;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  .primary-btn:hover:not(:disabled) { background: #f0c880; }
  .primary-btn:disabled {
    background: #333333;
    color: #666666;
    cursor: not-allowed;
  }

  .date-error-banner {
    color: #ff4d4d;
    background: rgba(255, 77, 77, 0.08);
    border: 1px solid rgba(255, 77, 77, 0.2);
    padding: 12px 16px;
    border-radius: 8px;
    font-size: 13px;
    margin-top: 15px;
    line-height: 1.4;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  /* =========================================
     RESPONSIVE BREAKPOINTS
     ========================================= */

  /* Tablet & Smaller Desktop */
  @media (max-width: 1100px) {
    .content-grid {
      grid-template-columns: 1fr 1fr;
    }
    .glass-card:nth-child(3) {
      grid-column: span 2;
    }
  }

  @media (max-width: 900px) {
    .navbar {
      flex-direction: column;
      padding: 15px 20px;
      gap: 15px;
    }
    .nav-menu-wrapper {
      flex-direction: column;
      gap: 15px;
    }
    .nav-links {
      flex-wrap: wrap;
      justify-content: center;
      gap: 15px;
    }
    .main-content {
      padding: 30px 25px;
    }
  }

  /* Mobile */
  @media (max-width: 768px) {
    .main-content {
      padding: 25px 15px;
    }
    
    .content-grid {
      grid-template-columns: 1fr;
      gap: 20px;
    }
    
    .glass-card:nth-child(3) {
      grid-column: span 1;
    }

    .glass-card {
      padding: 24px 20px;
    }

    .date-row {
      grid-template-columns: 1fr;
      gap: 12px;
    }

    .selection-grid {
      grid-template-columns: 1fr;
    }

    .main-page-heading {
      font-size: 28px;
    }

    .counter-box {
      flex-direction: column;
      align-items: flex-start;
      gap: 15px;
    }
    
    .counter-controls {
      width: 100%;
      justify-content: space-between;
    }
  }
`;

const PlanYourStay = () => {
  const navigate = useNavigate();
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [groupType, setGroupType] = useState('single_family'); 
  const [familyCount, setFamilyCount] = useState(2);

  const [existingBookings, setExistingBookings] = useState([]);
  const [maintenanceBlocks, setMaintenanceBlocks] = useState([]);
  const [availabilityError, setAvailabilityError] = useState('');
  const [availabilityLoading, setAvailabilityLoading] = useState(true);
  const [availabilityLoadError, setAvailabilityLoadError] = useState('');
  const [rates, setRates] = useState(null);

  // Fetch the resort's current per-pax rates once, for the live price
  // preview below. Public endpoint - no login required.
  useEffect(() => {
    api('/api/settings/rates').then(setRates).catch(() => {});
  }, []);

  const groupOptions = [
    { id: 'single_family', name: 'Single Family' },
    { id: 'multiple_families', name: 'Multiple Families' },
    { id: 'friends', name: 'Friends Group' },
    { id: 'corporate', name: 'Corporate' }
  ];

  useEffect(() => {
  setAvailabilityLoading(true);
  setAvailabilityLoadError('');

  Promise.all([
    api('/api/bookings/availability'),
    api('/api/rooms/maintenance')
  ])
    .then(([bookings, maintenance]) => {
      setExistingBookings(bookings);
      setMaintenanceBlocks(maintenance);
    })
    .catch((err) => {
      console.error("Could not verify room availability:", err);
      setAvailabilityLoadError(
        "We couldn't verify room availability right now. Please try again."
      );
    })
    .finally(() => {
      setAvailabilityLoading(false);
    });
}, []);

  useEffect(() => {
  validateRoomCapacity();
}, [
  checkIn,
  checkOut,
  adults,
  children,
  groupType,
  familyCount,
  existingBookings,
  maintenanceBlocks,
  availabilityLoading,
  availabilityLoadError
]);

  const addDays = (dateString, days = 1) => {
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  date.setDate(date.getDate() + days);

  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');

  return `${yyyy}-${mm}-${dd}`;
};

const validateRoomCapacity = () => {
  setAvailabilityError('');

  if (availabilityLoading || availabilityLoadError) return;
  if (!checkIn || !checkOut) return;

  if (checkOut <= checkIn) {
    setAvailabilityError(
      "Check-out date must be after your Check-in date."
    );
    return;
  }

  const roomsRequiredByGuests = Math.ceil((adults + children) / 6);

const neededRooms =
  groupType === 'multiple_families'
    ? Math.max(familyCount, roomsRequiredByGuests)
    : roomsRequiredByGuests;
  // Check each occupied night.
  // Check-in is included; checkout is excluded.
  for (
    let activeNight = checkIn;
    activeNight < checkOut;
    activeNight = addDays(activeNight)
  ) {
    const blockedRooms = new Set();

    existingBookings.forEach((booking) => {
      const status = String(booking.status).toUpperCase();

      // Only confirmed and checked-in bookings reserve rooms.
      if (status !== 'CONFIRMED' && status !== 'CHECKED_IN') {
        return;
      }

      const bookingCheckIn = booking.checkInDate;
      const bookingCheckOut = booking.checkOutDate;

      if (
        activeNight >= bookingCheckIn &&
        activeNight < bookingCheckOut &&
        booking.allocatedRooms
      ) {
        booking.allocatedRooms
          .split(',')
          .map(room => room.trim())
          .filter(Boolean)
          .forEach(room => blockedRooms.add(room));
      }
    });

    maintenanceBlocks.forEach((block) => {
      // Maintenance start and end dates are inclusive.
      if (
        activeNight >= block.startDate &&
        activeNight <= block.endDate
      ) {
        blockedRooms.add(String(block.roomNumber).trim());
      }
    });

    const availableCount = 4 - blockedRooms.size;

    if (availableCount < neededRooms) {
      const displayDate = new Date(
        `${activeNight}T00:00:00`
      ).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short'
      });

      setAvailabilityError(
        `Conflict on ${displayDate}. Only ${availableCount} room(s) are available, but your selection requires ${neededRooms}.`
      );

      return;
    }
  }
};

  const handleSaveDetails = async () => {
    if (
  availabilityLoading ||
  availabilityLoadError ||
  availabilityError ||
  adults + children > 24 ||
  !checkIn ||
  !checkOut ||
  checkOut <= checkIn
) {
  return;
}
    try {
      const booking = await api('/api/bookings/details', { 
        method: 'POST', 
        body: JSON.stringify({ 
          bookingId: localStorage.getItem('bookingId') ? Number(localStorage.getItem('bookingId')) : null,
          checkInDate: checkIn, 
          checkOutDate: checkOut, 
          adults, 
          children, 
          totalGuests: adults + children, 
          bookingType: groupType, 
          families: groupType === 'multiple_families' ? familyCount : 1, 
          groupLayout: groupType 
        }) 
      });
      localStorage.setItem('bookingId', booking.id);
      navigate('/guest/food-preferences');
    } catch (error) { 
      alert(error.message); 
    }
  };

  const today = new Date();

const todayString = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0')
].join('-');

  return (
    <>
      <style>{styles}</style>
      <div className="page-container">
        <main className="main-content">
          <header className="step-tracker-header">
            <div className="step-number-title">
              STEP 2 <span>OF 4</span>
            </div>
            <div className="progress-bar-container">
              <div className="progress-segment active"></div>
              <div className="progress-segment active"></div>
              <div className="progress-segment"></div>
              <div className="progress-segment"></div>
            </div>
            <h1 className="main-page-heading">Welcome, Guest</h1>
            <p className="main-page-subtext">Let's confirm your stay details to organize the perfect configuration.</p>
          </header>

          <div className="content-grid">
            <section className="glass-card">
              <div className="card-header">
                <div className="card-icon-wrapper">
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 002-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </div>
                <h2 className="card-title">Stay Details</h2>
              </div>

              <div className="date-row">
                <div className="form-group">
                  <label>Check In</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    min={todayString}
                    value={checkIn} 
                    onChange={(e) => {
  const selectedDate = e.target.value;

  setCheckIn(selectedDate);

  if (checkOut && checkOut <= selectedDate) {
    setCheckOut('');
  }
}} 
                  />
                </div>
                <div className="form-group">
                  <label>Check Out</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    min={checkIn ? addDays(checkIn) : todayString}
                    value={checkOut} 
                    onChange={(e) => setCheckOut(e.target.value)} 
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Adults</label>
                <div className="counter-box">
                  <div className="counter-info">
                    <span className="counter-name">Adults</span>
                    <span className="counter-desc">Ages 12 or above</span>
                  </div>
                  <div className="counter-controls">
                    <button className="counter-btn" onClick={() => setAdults(Math.max(1, adults - 1))}>-</button>
                    <span className="counter-value">{adults}</span>
                    <button className="counter-btn" onClick={() => setAdults(adults + 1)}>+</button>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>Children</label>
                <div className="counter-box">
                  <div className="counter-info">
                    <span className="counter-name">Children</span>
                    <span className="counter-desc">Ages 2 - 11</span>
                  </div>
                  <div className="counter-controls">
                    <button className="counter-btn" onClick={() => setChildren(Math.max(0, children - 1))}>-</button>
                    <span className="counter-value">{children}</span>
                    <button className="counter-btn" onClick={() => setChildren(children + 1)}>+</button>
                  </div>
                </div>
              </div>

              {availabilityError && (
                <div className="date-error-banner">
                  ⚠️ {availabilityError}
                </div>
              )}

              {/* Live pricing preview - same rules/rates used on the Admin
                  dashboard and in the WhatsApp confirmation message
                  (see src/pricing.js + /api/settings/rates). Updates as the
                  guest changes pax. This is a preview only - the backend
                  computes and stores the authoritative amount at submit. */}
              {(() => {
                const totalPax = adults + children;
                if (totalPax <= 0) return null;
                let nights = 1;
                if (checkIn && checkOut) {
                  const computed = Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000);
                  if (computed > 0) nights = computed;
                }
                const preview = calculatePricing(totalPax, nights, rates || undefined);
                return (
                  <div className="price-preview-box">
                    <div className="price-preview-row">
                      <span>{totalPax} guest{totalPax === 1 ? '' : 's'} × ₹{preview.ratePerPerson.toLocaleString('en-IN')}/person{nights > 1 ? ` × ${nights} nights` : ''}</span>
                      <span className="price-preview-total">₹{preview.total.toLocaleString('en-IN')}</span>
                    </div>
                    <p className="price-preview-note">{preview.allocationMessage}</p>
                  </div>
                );
              })()}
            </section>

            <section className="glass-card">
              <div className="card-header">
                <div className="card-icon-wrapper">
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                </div>
                <h2 className="card-title">Group Configuration</h2>
              </div>

              <div className="divider">Select Configuration</div>

              <div className="selection-grid">
                {groupOptions.map((option) => (
                  <div 
                    key={option.id}
                    className={`selection-card ${groupType === option.id ? 'active' : ''}`}
                    onClick={() => setGroupType(option.id)}
                  >
                    <span className="selection-text">{option.name}</span>
                  </div>
                ))}
              </div>

              {groupType === 'multiple_families' && (
                <div className="highlight-area">
                  <div className="highlight-title">Specify Number of Families</div>
                  <div className="highlight-sub" style={{marginBottom: '15px'}}>We allocate 1 room per family (Max 4).</div>
                  
                  <div className="counter-box" style={{background: 'rgba(5, 5, 5, 0.4)', maxWidth: '200px', margin: '0 auto'}}>
                    <span className="counter-name">Families</span>
                    <div className="counter-controls">
                      <button 
                        type="button"
                        className="counter-btn" 
                        disabled={familyCount <= 2}
                        onClick={() => setFamilyCount(Math.max(2, familyCount - 1))}
                      >-</button>
                      <span className="counter-value">{familyCount}</span>
                      <button 
                        type="button"
                        className="counter-btn" 
                        disabled={familyCount >= 4}
                        onClick={() => setFamilyCount(Math.min(4, familyCount + 1))}
                      >+</button>
                    </div>
                  </div>
                </div>
              )}
            </section>

            <section className="glass-card">
              <h2 className="journey-title">Your Journey</h2>
              
              <div className="timeline">
                <div className="timeline-step completed">
                  <div className="step-indicator">✓</div>
                  <div className="step-content">
                    <span className="step-title">Guest Details</span>
                  </div>
                </div>
                
                <div className="timeline-step active">
                  <div className="step-indicator">2</div>
                  <div className="step-content">
                    <span className="step-title">Trip & Group Details</span>
                    <span className="step-status">In Progress</span>
                  </div>
                </div>

                <div className="timeline-step">
                  <div className="step-indicator">3</div>
                  <div className="step-content">
                    <span className="step-title">Dining Plan</span>
                  </div>
                </div>

                <div className="timeline-step">
                  <div className="step-indicator">4</div>
                  <div className="step-content">
                    <span className="step-title">Summary & Payment</span>
                  </div>
                </div>
              </div>

              <button 
                className="primary-btn" 
                onClick={handleSaveDetails}
                disabled={!!availabilityError || !checkIn || !checkOut}
              >
                Continue
              </button>
            </section>
          </div>
        </main>
      </div>
    </>
  );
};

export default PlanYourStay;
