import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { api } from './api';

// 💳 Resort payment details are fetched from the backend (see
// `paymentDetails` state below) instead of being hardcoded here, so real
// bank/UPI details never live in the React source.

const StatCard = ({ label, value, color }) => (
  <div className="db-stat-card">
    <p className="db-stat-label">{label}</p>
    <p className="db-stat-value" style={{ color }}>{value}</p>
  </div>
);

const Bookings = () => {
  const navigate = useNavigate();

  // State variables
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [paymentDetails, setPaymentDetails] = useState({
    upiId: '', bankName: '', accountName: '', accountNumber: '', ifsc: ''
  });

  // Action input states matching backend
  const [allocatedRooms, setAllocatedRooms] = useState('');
  const [adminRemarks, setAdminRemarks] = useState('');
  const [showActionModal, setShowActionModal] = useState(null); // 'CONFIRM'

  // Filter conditions
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1); // 1-12
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedType, setSelectedType] = useState("All");
  const [activeTab, setActiveTab] = useState("PENDING");

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // --- ⚙️ PRICING - reads the amount the backend already computed and
  // stored on the booking at submit time (BookingService.submitBooking).
  // No recalculation here - this guarantees the admin dashboard always
  // shows exactly what the guest was billed, even if resort rates get
  // changed in Settings afterwards (this booking's rate was locked in when
  // it was submitted).
  const getPriceBreakdown = (b) => {
    if (!b) {
      return { total: 0, rate: 0, allocationMessage: '', isCalculated: false };
    }
    return {
      total: b.totalAmount || 0,
      rate: b.ratePerPersonApplied || 0,
      allocationMessage: b.pricingTierMessage || '',
      isCalculated: b.totalAmount != null,
    };
  };

  const getPrice = (b) => getPriceBreakdown(b).total;

  // --- 📲 WHATSAPP CONFIRMATION MESSAGE GENERATOR ---
  const generateGuestConfirmationText = (b) => {
    const breakdown = getPriceBreakdown(b);
    const totalAmount = breakdown.total;
    const formatItems = (items) => {
      if (!items) return '';
      return Array.isArray(items) ? items.join(', ') : items;
    };

    let text = `🎉 *BOOKING CONFIRMED!* 🎉\n\n`;
    text += `Dear *${b.fullName || 'Guest'}*,\n\n`;
    text += `We are delighted to confirm your upcoming stay with us! Here are your booking details:\n\n`;
    text += `📅 *Stay Dates:* ${b.checkInDate} ➔ ${b.checkOutDate}\n`;
    text += `👥 *Guests:* ${b.vegGuests || 0} Veg | ${b.nonVegGuests || 0} Non-Veg${b.jainGuests ? ` | ${b.jainGuests} Jain` : ''}\n`;

    if (b.allocatedRooms) {
      text += `🏡 *Allocated Rooms:* ${b.allocatedRooms}\n`;
    }
    if (breakdown.allocationMessage) {
      text += `🏡 *Room Allocation:* ${breakdown.allocationMessage}\n`;
    }

    const vegFood = formatItems(b.vegSelections || b.vegChoices);
    const nonVegFood = formatItems(b.nonVegSelections || b.nonVegChoices);
    const generalFood = formatItems(b.foodChoices || b.mealPreferences);

    if (vegFood || nonVegFood || generalFood) {
      text += `\n🍽️ *FOOD SELECTIONS:*\n`;
      if (vegFood) text += `• *Veg:* ${vegFood}\n`;
      if (nonVegFood) text += `• *Non-Veg:* ${nonVegFood}\n`;
      if (generalFood && !vegFood && !nonVegFood) text += `• *Menu Choices:* ${generalFood}\n`;
    }

    if (b.specialRequests) {
      text += `\n⚠️ *Special Requests:* ${b.specialRequests}\n`;
    }

    text += `\n----------------------------------\n`;
    text += `💳 *PAYMENT DETAILS*\n`;
    if (breakdown.rate > 0) {
      text += `Rate: ₹${breakdown.rate.toLocaleString('en-IN')} per person\n`;
    }
    text += `Total Bill Amount: *₹${totalAmount.toLocaleString('en-IN')}*\n\n`;
    text += `Please complete the payment using any of the options below:\n\n`;
    text += `📲 *UPI Payment:*\n`;
    text += `• UPI ID: \`${paymentDetails.upiId}\`\n\n`;
    text += `🏦 *Direct Bank Transfer:*\n`;
    text += `• Account Name: ${paymentDetails.accountName}\n`;
    text += `• Bank Name: ${paymentDetails.bankName}\n`;
    text += `• Account Number: ${paymentDetails.accountNumber}\n`;
    text += `• IFSC Code: ${paymentDetails.ifsc}\n\n`;
    text += `📌 *Note:* Kindly share a screenshot of the payment receipt once completed to finalize your check-in details.\n\n`;
    text += `We look forward to hosting you! 🌿✨`;

    return text;
  };

  const sendGuestConfirmationWhatsApp = (booking) => {
    const text = generateGuestConfirmationText(booking);
    const encoded = encodeURIComponent(text);
    const rawPhone = booking.phone || booking.phoneNumber || '';
    const cleanPhone = rawPhone.replace(/[^0-9]/g, '');

    const url = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encoded}`
      : `https://api.whatsapp.com/send?text=${encoded}`;

    window.open(url, '_blank');
  };

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api("/api/bookings", { admin: true });
      setBookings(data || []);
    } catch (err) {
      if (err.message.includes("401") || err.message.includes("403")) {
        localStorage.removeItem('adminToken');
        navigate('/admin/login');
        return;
      }
      setError(err.message || "Failed to establish database connection with Spring Boot.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
    // Fetch the resort's payment details once, for building the WhatsApp
    // confirmation message - never hardcoded in this file.
    api("/api/admin/settings/payment-details", { admin: true })
      .then(setPaymentDetails)
      .catch(() => {}); // Non-critical - the WhatsApp message just shows blanks if this fails.
  }, [navigate]);

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      setActionLoading(true);
      await api(`/api/bookings/${bookingId}/status?status=${newStatus}`, { method: 'PUT', admin: true });
      setShowActionModal(null);
      setSelectedBooking(null);
      await fetchBookings();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleMarkPaymentCompleted = async (bookingId) => {
    try {
      setActionLoading(true);
      await api(`/api/bookings/${bookingId}/payment-status?status=COMPLETED`, { method: 'PUT', admin: true });
      setSelectedBooking(null);
      await fetchBookings();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleApproveBooking = async (bookingId) => {
    try {
      setActionLoading(true);
      await api(`/api/bookings/${bookingId}/approve`, {
        method: 'PUT',
        admin: true,
        body: JSON.stringify({ allocatedRooms, adminRemarks })
      });

      if (selectedBooking) {
        sendGuestConfirmationWhatsApp({
          ...selectedBooking,
          allocatedRooms,
          adminRemarks,
          status: 'CONFIRMED'
        });
      }

      setShowActionModal(null);
      setSelectedBooking(null);
      setAllocatedRooms('');
      setAdminRemarks('');
      await fetchBookings();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // --- CALENDAR LOGIC ---
  const getDaysInMonth = (month, year) => new Date(year, month, 0).getDate();
  const getFirstDayIndex = (month, year) => new Date(year, month - 1, 1).getDay();

  const totalDays = getDaysInMonth(selectedMonth, selectedYear);
  const firstDayIndex = getFirstDayIndex(selectedMonth, selectedYear);

  const daysArray = Array.from({ length: totalDays }, (_, i) => i + 1);
  const blanksArray = Array.from({ length: firstDayIndex }, (_, i) => i);

  const matchesSelectedType = (booking) => {
    if (selectedType === "All") return true;
    if (!booking.bookingType) return false;
    return booking.bookingType.trim().toUpperCase() === selectedType.toUpperCase();
  };

  const getBookingsForDay = (day) => {
    const occupyingStatuses = ["PENDING", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT"];
    return bookings.filter(booking => {
      if (!booking.checkInDate || !booking.checkOutDate) return false;
      if (!occupyingStatuses.includes(booking.status)) return false;

      const checkIn = new Date(booking.checkInDate);
      const checkOut = new Date(booking.checkOutDate);
      const cellDate = new Date(selectedYear, selectedMonth - 1, day);

      return matchesSelectedType(booking) && cellDate >= checkIn && cellDate <= checkOut;
    });
  };

  const calendarStatusColors = {
    PENDING: '#f59e0b',
    CONFIRMED: '#10b981',
    CHECKED_IN: '#5b8def',
    CHECKED_OUT: '#888888'
  };

  const filteredTabRequests = bookings.filter(booking => {
    return booking.status === activeTab && matchesSelectedType(booking);
  });

  return (
    <div className="db-wrapper">
      <Sidebar />
      <main className="db-content">
        {/* TOPBAR / HEADER */}
        <div className="db-topbar">
          <div className="db-topbar-header">
            <div>
              <h1 className="db-title">Operational Booking Portal</h1>
              <p className="db-subtitle">Live reservation management & request approvals.</p>
            </div>
            <div className="db-filters">
              <select className="db-filter-select" value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
                <option value="All">All Types</option>
                <option value="Family">Family</option>
                <option value="Couple">Couple</option>
                <option value="Corporate">Corporate</option>
              </select>
              <select className="db-filter-select" value={selectedMonth} onChange={(e) => setSelectedMonth(parseInt(e.target.value))}>
                {months.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
              </select>
              <select className="db-filter-select" value={selectedYear} onChange={(e) => setSelectedYear(parseInt(e.target.value))}>
                <option value="2026">2026</option>
                <option value="2027">2027</option>
              </select>
            </div>
          </div>
        </div>

        {error && <div className="db-error">{error}</div>}

        {loading ? (
          <p style={{ color: '#888' }}>Loading Live Bookings from Database…</p>
        ) : (
          <>
            {/* STAT SUMMARY CARDS */}
            <div className="db-stat-grid">
              <StatCard
                label="Total Scheduled"
                value={`${bookings.filter(matchesSelectedType).length} Bookings`}
                color="#cca35e"
              />
              <StatCard
                label="Pending Requests"
                value={`${bookings.filter(b => b.status === 'PENDING' && matchesSelectedType(b)).length} Actions`}
                color="#f59e0b"
              />
              <StatCard
                label="Estimated Revenue"
                value={`₹${bookings.filter(matchesSelectedType).reduce((sum, b) => sum + getPrice(b), 0).toLocaleString('en-IN')}`}
                color="#10b981"
              />
            </div>

            {/* MAIN TWO-COLUMN LAYOUT */}
            <div className="db-grid">
              {/* LEFT MAIN COLUMN: CALENDAR */}
              <div className="db-col-main">
                <section className="db-panel">
                  <h3 className="db-panel-title">
                    {months[selectedMonth - 1]} {selectedYear} Calendar
                  </h3>
                  <div className="db-legend">
                    {Object.entries(calendarStatusColors).map(([status, color]) => (
                      <span key={status}>
                        <i style={{ background: color }} />
                        {status.replace(/_/g, ' ')}
                      </span>
                    ))}
                  </div>

                  <div className="db-calendar-container">
                    <div className="db-calendar-grid">
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                        <div key={day} className="db-day-header">{day}</div>
                      ))}
                      {blanksArray.map(b => (
                        <div key={`blank-${b}`} className="db-calendar-cell empty" />
                      ))}

                      {daysArray.map(day => {
                        const dayBookings = getBookingsForDay(day);
                        return (
                          <div key={day} className="db-calendar-cell">
                            <span className="db-date-number">{day}</span>
                            <div className="db-cal-events">
                              {dayBookings.map(booking => (
                                <div
                                  key={booking.id}
                                  className="db-cal-chip"
                                  style={{ borderLeftColor: calendarStatusColors[booking.status] || '#cca35e' }}
                                  title={`${booking.fullName} — ${booking.status.replace(/_/g, ' ')} (${booking.checkInDate} → ${booking.checkOutDate})`}
                                  onClick={() => setSelectedBooking(booking)}
                                >
                                  {booking.fullName}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>
              </div>

              {/* RIGHT SIDE COLUMN: REQUEST WORKFLOW */}
              <div className="db-col-side">
                <section className="db-panel">
                  <h3 className="db-panel-title">Request Workflow</h3>
                  <div className="db-tab-group">
                    {["PENDING", "CONFIRMED", "REJECTED", "CANCELLED_REFUND_PENDING", "CANCELLED_REFUNDED", "CANCELLED_NO_REFUND", "CHECKED_IN", "CHECKED_OUT"].map(status => {
                      const count = bookings.filter(b => b.status === status && matchesSelectedType(b)).length;
                      return (
                        <button
                          key={status}
                          className={`db-tab-btn ${activeTab === status ? 'active' : ''}`}
                          onClick={() => setActiveTab(status)}
                        >
                          {status.replace(/_/g, ' ')} ({count})
                        </button>
                      );
                    })}
                  </div>
                  <div className="db-request-list">
                    {filteredTabRequests.length === 0 ? (
                      <p style={{ color: '#888', fontSize: '0.85rem' }}>No records found in this category.</p>
                    ) : (
                      filteredTabRequests.map(req => (
                        <div key={req.id} className="db-request-card" onClick={() => setSelectedBooking(req)}>
                          <div className="db-request-info">
                            <p className="db-request-name">{req.fullName}</p>
                            <p className="db-request-dates">{req.checkInDate} → {req.checkOutDate} • #{req.id}</p>
                          </div>
                          <div className="db-request-price">
                            ₹{getPrice(req).toLocaleString('en-IN')}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            </div>
          </>
        )}
      </main>

      {/* DETAILED VIEW MODAL */}
      {selectedBooking && (() => {
        const breakdown = getPriceBreakdown(selectedBooking);
        return (
          <div className="db-modal-overlay" onClick={() => setSelectedBooking(null)}>
            <div className="db-modal-card" onClick={e => e.stopPropagation()}>
              <div className="db-modal-hero">
                <div>
                  <h2 style={{ fontFamily: 'Georgia, serif', color: '#fff', margin: 0, fontSize: '1.5rem' }}>{selectedBooking.fullName}</h2>
                  <p style={{ fontSize: '0.8rem', color: '#cca35e', margin: '4px 0 0 0', fontWeight: 'bold' }}>
                    REF ID: #{selectedBooking.id} • {(selectedBooking.bookingType || 'Stay').toUpperCase()}
                  </p>
                  <div style={{ marginTop: '8px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <span className="db-tag" style={{ color: calendarStatusColors[selectedBooking.status] || '#cca35e', borderColor: calendarStatusColors[selectedBooking.status] || '#cca35e' }}>
                      {selectedBooking.status.replace(/_/g, ' ')}
                    </span>
                    {selectedBooking.paymentStatus && (
                      <span className="db-tag" style={{ color: selectedBooking.paymentStatus === 'COMPLETED' ? '#10b981' : '#f59e0b', borderColor: selectedBooking.paymentStatus === 'COMPLETED' ? '#10b981' : '#f59e0b' }}>
                        PAYMENT: {selectedBooking.paymentStatus}
                      </span>
                    )}
                  </div>
                </div>
                <div className="db-modal-price-box">
                  <span style={{ fontSize: '0.7rem', color: '#10b981', textTransform: 'uppercase', fontWeight: 'bold' }}>
                    Total Amount
                  </span>
                  <span style={{ fontSize: '1.5rem', color: '#10b981', fontWeight: 'bold' }}>₹{breakdown.total.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div className="db-modal-grid">
                <div className="db-modal-section">
                  <h4>Guest Details</h4>
                  <p><strong>Name:</strong> <span>{selectedBooking.fullName}</span></p>
                  <p><strong>Phone:</strong> <span>{selectedBooking.phone || selectedBooking.phoneNumber}</span></p>
                  <p><strong>Email:</strong> <span>{selectedBooking.email}</span></p>
                  <p><strong>Type:</strong> <span>{selectedBooking.bookingType || 'Stay'}</span></p>
                </div>
                <div className="db-modal-section">
                  <h4>Stay Details</h4>
                  <p><strong>Check-In:</strong> <span>{selectedBooking.checkInDate}</span></p>
                  <p><strong>Check-Out:</strong> <span>{selectedBooking.checkOutDate}</span></p>
                  <p><strong>Nights:</strong> <span>{selectedBooking.nights || 1}</span></p>
                  <p><strong>Guests (Pax):</strong> <span>{selectedBooking.totalGuests || (Number(selectedBooking.adults || 0) + Number(selectedBooking.children || 0))} Guests</span></p>
                </div>
              </div>
              <div className="db-modal-grid">
                <div className="db-modal-section">
                  <h4>Kitchen Preferences</h4>
                  <p><strong>Veg Count:</strong> <span>{selectedBooking.vegGuests || 0} Guests</span></p>
                  <p><strong>Non-Veg Count:</strong> <span>{selectedBooking.nonVegGuests || 0} Guests</span></p>
                  <p><strong>Jain Count:</strong> <span>{selectedBooking.jainGuests || 0} Guests</span></p>
                </div>
                <div className="db-modal-section">
                  <h4>Billing Breakdown</h4>
                  {breakdown.isCalculated ? (
                    <div>
                      <p style={{ fontSize: '0.8rem', margin: '4px 0' }}><strong>Rate:</strong> ₹{breakdown.rate.toLocaleString('en-IN')} / person</p>
                      <p style={{ fontSize: '0.8rem', margin: '4px 0', color: '#c4a775', fontStyle: 'italic' }}>{breakdown.allocationMessage}</p>
                    </div>
                  ) : (
                    <p style={{ fontSize: '0.8rem', color: '#888' }}>Not yet submitted - no bill computed.</p>
                  )}
                </div>
              </div>
              {selectedBooking.allocatedRooms && (
                <div className="db-modal-section" style={{ marginBottom: '1rem', borderLeft: '3px solid #cca35e' }}>
                  <p><strong>Allocated Rooms:</strong> <span>{selectedBooking.allocatedRooms}</span></p>
                  {selectedBooking.adminRemarks && <p><strong>Admin Remarks:</strong> <span>{selectedBooking.adminRemarks}</span></p>}
                </div>
              )}
              {/* CONTEXTUAL ACTIONS */}
              <div className="db-btn-group">
                {selectedBooking.status === "PENDING" && (
                  <>
                    <button className="db-action-btn" onClick={() => setShowActionModal('CONFIRM')}>Approve Request</button>
                    <button className="db-action-btn danger" onClick={() => handleUpdateStatus(selectedBooking.id, "REJECTED")}>Reject</button>
                  </>
                )}
                {selectedBooking.status === "CONFIRMED" && (
                  <>
                    <button className="db-action-btn whatsapp" onClick={() => sendGuestConfirmationWhatsApp(selectedBooking)}>📲 WhatsApp</button>
                    {selectedBooking.paymentStatus === "PENDING" && (
                      <button className="db-action-btn" style={{ background: '#10b981' }} onClick={() => handleMarkPaymentCompleted(selectedBooking.id)}>Mark Paid</button>
                    )}
                    <button className="db-action-btn" style={{ background: '#5b8def' }} onClick={() => handleUpdateStatus(selectedBooking.id, "CHECKED_IN")}>Check-In</button>
                    <button className="db-action-btn danger" onClick={() => handleUpdateStatus(selectedBooking.id, "CANCELLED_REFUND_PENDING")}>Cancel</button>
                  </>
                )}
                {selectedBooking.status === "CANCELLED_REFUND_PENDING" && (
                  <>
                    <button className="db-action-btn" style={{ background: '#cca35e' }} onClick={() => handleUpdateStatus(selectedBooking.id, "CANCELLED_REFUNDED")}>Mark Refunded</button>
                    <button className="db-action-btn danger" onClick={() => handleUpdateStatus(selectedBooking.id, "CANCELLED_NO_REFUND")}>No Refund</button>
                  </>
                )}
                {selectedBooking.status === "CHECKED_IN" && (
                  <button className="db-action-btn" style={{ background: '#60a5fa' }} onClick={() => handleUpdateStatus(selectedBooking.id, "CHECKED_OUT")}>Check-Out</button>
                )}
                <button className="db-action-btn secondary" onClick={() => setSelectedBooking(null)}>Close</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* APPROVAL SUB-MODAL */}
      {showActionModal === 'CONFIRM' && (
        <div className="db-modal-overlay" onClick={() => setShowActionModal(null)}>
          <div className="db-modal-card" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px', border: '1px solid #10b981' }}>
            <h3 style={{ color: '#10b981', margin: '0 0 1rem 0', fontFamily: 'Georgia, serif' }}>Approve Stay & Assign Rooms</h3>
            
            <div className="db-modal-section" style={{ marginBottom: '1rem' }}>
              <p>🥦 <b>{selectedBooking.vegGuests || 0}</b> Veg | 🍗 <b>{selectedBooking.nonVegGuests || 0}</b> Non-Veg</p>
              {selectedBooking.specialRequests && <p style={{ fontSize: '0.75rem', color: '#aaa', marginTop: '4px' }}>📝 {selectedBooking.specialRequests}</p>}
            </div>
            <div className="db-form-group">
              <label>Room Allocation</label>
              <input 
                type="text" 
                placeholder="e.g. Villa 101, Villa 102" 
                className="db-form-input" 
                value={allocatedRooms}
                onChange={e => setAllocatedRooms(e.target.value)}
              />
            </div>
            <div className="db-form-group">
              <label>Admin Remarks</label>
              <textarea 
                placeholder="Check-in specific instructions..." 
                className="db-form-input" 
                value={adminRemarks}
                onChange={e => setAdminRemarks(e.target.value)}
                rows={3}
              />
            </div>
            
            <button 
              className="db-action-btn" 
              style={{ width: '100%', marginTop: '1rem', background: '#10b981' }}
              disabled={actionLoading}
              onClick={() => handleApproveBooking(selectedBooking.id)}
            >
              {actionLoading ? "Processing..." : "Approve & Send WhatsApp"}
            </button>
            <button className="db-action-btn secondary" style={{ width: '100%', marginTop: '0.5rem' }} onClick={() => setShowActionModal(null)}>Cancel</button>
          </div>
        </div>
      )}

      {/* SCOPED DASHBOARD-LIKE STYLES */}
      <style>{`
        .db-wrapper { 
          display: flex; 
          min-height: 100vh; 
          background: #0f0f11; 
          color: #e5e7eb; 
          font-family: system-ui, -apple-system, sans-serif; 
          position: relative; 
        }
        .db-content { 
          flex: 1; 
          padding: 2.5rem; 
          box-sizing: border-box; 
          min-width: 0; 
          margin-left: var(--sidebar-width, 260px);
          transition: margin-left 0.3s ease, padding 0.3s ease;
        }
        .db-topbar { margin-bottom: 1.5rem; border-bottom: 1px solid #1f1f1f; padding-bottom: 1.5rem; }
        .db-topbar-header { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; }
        .db-title { color: #cca35e; font-size: 2.2rem; font-family: 'Georgia', serif; margin: 0; font-weight: normal; }
        .db-subtitle { margin: 0.5rem 0 0 0; color: #888; font-size: 0.9rem; }
        .db-error { background: rgba(239,68,68,0.1); border: 1px solid #ef4444; color: #ef4444; padding: 0.9rem 1.2rem; border-radius: 6px; margin-bottom: 1.5rem; font-size: 0.9rem; }
        .db-filters { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .db-filter-select {
          background: #161618; border: 1px solid #2a2a2a; color: #fff;
          padding: 0.5rem 0.75rem; border-radius: 6px; font-size: 0.85rem; outline: none;
        }
        .db-filter-select:focus { border-color: #cca35e; }
        .db-stat-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 1.5rem; }
        .db-stat-card { background: #161618; border: 1px solid #2a2a2a; border-radius: 8px; padding: 1.25rem 1.5rem; }
        .db-stat-label { margin: 0; color: #888; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.5px; }
        .db-stat-value { margin: 0.4rem 0 0 0; font-size: 1.8rem; font-family: 'Georgia', serif; }
        .db-grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: 1.5rem; align-items: start; }
        .db-col-main, .db-col-side { display: flex; flex-direction: column; gap: 1.5rem; min-width: 0; }
        .db-panel { background: #161618; border: 1px solid #2a2a2a; border-radius: 8px; padding: 1.5rem; }
        .db-panel-title {
          margin: 0 0 1rem 0; font-family: 'Georgia', serif; font-weight: normal; font-size: 1.2rem;
          color: #fff; border-bottom: 1px solid #222; padding-bottom: 0.75rem;
          display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;
        }
        .db-legend { display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 1rem; font-size: 0.75rem; color: #888; }
        .db-legend i { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 5px; }
        
        /* CALENDAR GRID */
        .db-calendar-container { width: 100%; overflow-x: auto; }
        .db-calendar-grid { display: grid; grid-template-columns: repeat(7, minmax(40px, 1fr)); gap: 6px; }
        .db-day-header { text-align: center; color: #888; font-size: 0.75rem; font-weight: bold; text-transform: uppercase; padding-bottom: 4px; }
        .db-calendar-cell {
          background: #0f0f11; border: 1px solid #222; border-radius: 6px;
          min-height: 75px; padding: 6px; display: flex; flex-direction: column;
        }
        .db-calendar-cell.empty { background: transparent; border: none; }
        .db-date-number { font-size: 0.8rem; font-weight: bold; color: #cca35e; margin-bottom: 4px; }
        .db-cal-events { display: flex; flex-direction: column; gap: 3px; }
        .db-cal-chip {
          background: rgba(204, 163, 94, 0.1); border-left: 2px solid #cca35e;
          padding: 2px 4px; border-radius: 3px; font-size: 0.65rem; color: #fff;
          cursor: pointer; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .db-cal-chip:hover { background: rgba(204, 163, 94, 0.25); }

        /* TAB GROUP & REQUEST LIST */
        .db-tab-group { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 1rem; }
        .db-tab-btn {
          background: transparent; border: 1px solid #2a2a2a; color: #888;
          padding: 5px 8px; border-radius: 4px; cursor: pointer; font-size: 0.72rem; flex: 1; text-align: center; white-space: nowrap;
        }
        .db-tab-btn.active { background: #cca35e; color: #000; font-weight: bold; border-color: #cca35e; }
        .db-request-list { display: flex; flex-direction: column; gap: 0.75rem; }
        .db-request-card {
          background: rgba(0,0,0,0.3); border-left: 3px solid #cca35e; border-radius: 6px;
          padding: 0.75rem 0.9rem; display: flex; justify-content: space-between; align-items: center; cursor: pointer; gap: 10px;
        }
        .db-request-card:hover { background: rgba(255,255,255,0.03); }
        .db-request-name { margin: 0 0 2px 0; font-weight: bold; font-size: 0.88rem; color: #fff; }
        .db-request-dates { margin: 0; font-size: 0.75rem; color: #888; }
        .db-request-price { color: #10b981; font-weight: bold; font-size: 0.85rem; white-space: nowrap; }

        /* MODAL STYLING */
        .db-modal-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(4px);
          display: flex; align-items: center; justify-content: center; z-index: 2000; padding: 1rem;
        }
        .db-modal-card {
          background: #161618; border: 1px solid #cca35e; border-radius: 10px;
          max-width: 600px; width: 100%; max-height: 90vh; overflow-y: auto; padding: 1.5rem; box-sizing: border-box;
        }
        .db-modal-hero { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.25rem; border-bottom: 1px solid #222; padding-bottom: 1rem; gap: 10px; flex-wrap: wrap; }
        .db-tag { border: 1px solid; border-radius: 12px; padding: 2px 8px; font-size: 0.65rem; font-weight: bold; }
        .db-modal-price-box { background: rgba(16,185,129,0.1); border: 1px solid #10b981; padding: 8px 14px; border-radius: 6px; text-align: right; }
        
        .db-modal-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem; }
        .db-modal-section { background: #0f0f11; border: 1px solid #222; border-radius: 6px; padding: 0.85rem; }
        .db-modal-section h4 { color: #cca35e; margin: 0 0 0.5rem 0; font-size: 0.8rem; text-transform: uppercase; border-bottom: 1px solid #222; padding-bottom: 4px; }
        .db-modal-section p { margin: 4px 0; font-size: 0.8rem; color: #aaa; display: flex; justify-content: space-between; }
        .db-modal-section p span { color: #fff; }
        .db-bill-row { display: flex; justify-content: space-between; font-size: 0.8rem; margin: 4px 0; color: #aaa; }
        .db-form-group { display: flex; flex-direction: column; gap: 4px; margin-bottom: 0.75rem; }
        .db-form-group label { font-size: 0.75rem; color: #cca35e; text-transform: uppercase; }
        .db-form-input { background: #000; border: 1px solid #222; border-radius: 4px; padding: 8px; color: #fff; font-size: 0.85rem; outline: none; }
        .db-form-input:focus { border-color: #cca35e; }
        .db-btn-group { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 1rem; }
        .db-action-btn { background: #344e41; color: #fff; border: none; padding: 8px 12px; border-radius: 5px; cursor: pointer; font-weight: bold; font-size: 0.8rem; flex: 1; text-align: center; }
        .db-action-btn:hover { background: #2b4035; }
        .db-action-btn.danger { background: #853737; }
        .db-action-btn.whatsapp { background: #25D366; }
        .db-action-btn.secondary { background: transparent; border: 1px solid #444; color: #aaa; }

        @media (max-width: 1200px) {
          .db-stat-grid { grid-template-columns: repeat(2, 1fr); }
          .db-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 1024px) {
          .db-content { 
            margin-left: 0 !important; 
            padding-top: 5rem !important; 
            padding-right: 4.5rem !important; 
            padding-left: 1.25rem !important;
            padding-bottom: 2rem !important;
          }
        }
        @media (max-width: 580px) {
          .db-modal-grid { grid-template-columns: 1fr; }
          .db-calendar-grid { min-width: 380px; }
        }
        @media (max-width: 480px) {
          .db-stat-grid { grid-template-columns: 1fr; }
          .db-content {
            padding-right: 4rem !important;
            padding-left: 1rem !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Bookings;
