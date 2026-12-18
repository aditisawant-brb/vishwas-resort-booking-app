import React, { useEffect, useState } from "react";
import { api } from "./api";
import bgImage from "./assets/night_time.jpg";

const formatDate = (value) => {
  if (!value) return "Dates pending";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const statusColor = {
  PENDING: "#dfb76c",
  CONFIRMED: "#2ec4b6",
  CHECKED_IN: "#5b8def",
  CHECKED_OUT: "#8b8f9c",
  REJECTED: "#ef4444"
};

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/bookings/my")
      .then(data => setBookings(data || []))
      .catch(e => setError(e.message || "Could not load your bookings."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <main 
        className="my-bookings-page"
        style={{ backgroundImage: `linear-gradient(rgba(10, 10, 10, 0.85), rgba(5, 5, 5, 0.95)), url(${bgImage})` }}
      >
        <div className="content-wrapper">
          <p className="eyebrow">YOUR STAYS <span className="line"></span></p>
          <h1>My Bookings</h1>

          {loading && <p className="muted">Loading your bookings…</p>}
          {error && <p className="error">{error}</p>}

          {!loading && !error && bookings.length === 0 && (
            <p className="muted">No bookings yet. Once you book a stay, it will show up here.</p>
          )}

          <div className="bookings-list">
            {bookings.map(b => {
              // Read direct DB amount (supports fallback property names if named differently)
              const finalPrice = b.totalAmount ?? b.price ?? b.totalPrice ?? 0;

              return (
                <article key={b.id} className="booking-card">
                  <div className="card-header">
                    <b className="card-title">Booking #{b.id}</b>
                    <strong 
                      className="status-badge" 
                      style={{ 
                        color: statusColor[b.status] || "#dfb76c", 
                        borderColor: statusColor[b.status] || "#dfb76c" 
                      }}
                    >
                      {(b.status || "PENDING").replace(/_/g, " ")}
                    </strong>
                  </div>
                  
                  <div className="card-details">
                    <p className="line">
                      <span className="icon">🗓</span> {formatDate(b.checkInDate)} → {formatDate(b.checkOutDate)}
                    </p>
                    <p className="line">
                      <span className="icon">👥</span> {b.adults || 0} adults · {b.children || 0} children · {b.nights || 1} night{b.nights === 1 ? "" : "s"}
                    </p>
                    
                    {/* Read directly from Database record */}
                    <p className="line">
                      <span className="icon">💳</span> Total Bill: <strong style={{ color: "#2ec4b6" }}>₹{Number(finalPrice).toLocaleString("en-IN")}</strong>
                    </p>
                    
                    {b.paymentStatus && (
                      <p className="line-muted">
                        Payment: <strong style={{ color: b.paymentStatus === "COMPLETED" ? "#2ec4b6" : "#dfb76c" }}>{b.paymentStatus}</strong>
                      </p>
                    )}
                    
                    {(b.vegGuests || b.nonVegGuests || b.jainGuests) ? (
                      <p className="line-muted">
                        Dining: {b.vegGuests || 0} Veg · {b.nonVegGuests || 0} Non-Veg{b.jainGuests ? ` · ${b.jainGuests} Jain` : ""}
                      </p>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </main>

      <style>{css}</style>
    </>
  );
}

const css = `
  .my-bookings-page {
    min-height: calc(100vh - 78px);
    width: 100%;
    margin: 0;
    padding: 80px 8%;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    color: #ffffff;
    box-sizing: border-box;
    font-family: system-ui, -apple-system, sans-serif;
  }
  .content-wrapper { max-width: 900px; margin: 0 auto; }
  .eyebrow { font-size: 11px; letter-spacing: 2px; color: #dfb76c; font-weight: 600; display: flex; align-items: center; gap: 12px; margin-bottom: 16px; text-transform: uppercase; }
  .eyebrow .line { display: inline-block; width: 30px; height: 1px; background-color: #dfb76c; }
  .my-bookings-page h1 { font-family: Georgia, serif; font-size: clamp(32px, 4vw, 42px); margin: 0 0 40px 0; font-weight: 400; }
  .muted { color: #a3a3a3; font-size: 15px; }
  .error { color: #ef4444; background: rgba(239, 68, 68, 0.1); padding: 16px; border-radius: 8px; border: 1px solid rgba(239, 68, 68, 0.2); }
  .bookings-list { display: flex; flex-direction: column; gap: 24px; }
  .booking-card { padding: 32px; border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 12px; background: rgba(15, 15, 15, 0.55); backdrop-filter: blur(16px); }
  .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid rgba(255, 255, 255, 0.08); }
  .card-title { font-family: Georgia, serif; font-size: 1.25rem; color: #f5f1e8; }
  .status-badge { font-size: 0.7rem; letter-spacing: 1px; border: 1px solid; border-radius: 20px; padding: 4px 12px; text-transform: uppercase; }
  .card-details { display: flex; flex-direction: column; gap: 10px; }
  .line { margin: 0; color: rgba(255, 255, 255, 0.9); font-size: 0.95rem; display: flex; align-items: center; gap: 10px; }
  .line-muted { margin: 4px 0 0 0; color: #a3a3a3; font-size: 0.85rem; }
`;
