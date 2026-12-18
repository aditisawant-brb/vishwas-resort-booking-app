import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { api } from './api';

const StatCard = ({ label, value, color }) => (
    <div className="db-stat-card">
        <p className="db-stat-label">{label}</p>
        <p className="db-stat-value" style={{ color }}>{value}</p>
    </div>
);

const roomColor = (room, occupiedSet) => {
    const status = (room?.housekeepingStatus || '').toUpperCase();
    if (status === 'MAINTENANCE') return '#ef4444';
    if (occupiedSet.has(room?.roomNumber)) return '#cca35e';
    if (status === 'DIRTY') return '#f59e0b';
    return '#10b981';
};

const Dashboard = () => {
    const navigate = useNavigate();

    const [summary, setSummary] = useState(null);
    const [rooms, setRooms] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [pending, setPending] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let isMounted = true;

        Promise.all([
            api('/api/admin/dashboard/summary', { admin: true }),
            api('/api/rooms', { admin: true }),
            api('/api/bookings', { admin: true }),
            api('/api/admin/bookings/pending', { admin: true })
        ])
            .then(([summaryData, roomsData, bookingsData, pendingData]) => {
                if (!isMounted) return;
                setSummary(summaryData);
                setRooms(roomsData || []);
                setBookings(bookingsData || []);
                setPending(pendingData || []);
                setError('');
            })
            .catch(err => {
                if (isMounted) {
                    setError(err.message || 'Could not load the dashboard.');
                }
            })
            .finally(() => {
                if (isMounted) {
                    setLoading(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, []);

    // Rooms occupied today, used to color the live room grid.
    const todayIso = new Date().toISOString().slice(0, 10);
    const occupiedRoomNumbers = new Set();

    bookings.forEach(b => {
        if (!b?.allocatedRooms || !b?.checkInDate || !b?.checkOutDate) return;
        if (!['CONFIRMED', 'CHECKED_IN'].includes(b.status)) return;

        if (todayIso >= b.checkInDate && todayIso <= b.checkOutDate) {
            b.allocatedRooms.split(',').forEach(r => occupiedRoomNumbers.add(r.trim()));
        }
    });

    return (
        <div className="db-wrapper">
            <Sidebar />

            <main className="db-content">
                <div className="db-topbar">
                    <div>
                        <h1 className="db-title">Dashboard</h1>
                        <p className="db-subtitle">Live operational snapshot for today.</p>
                    </div>
                </div>

                {error && <div className="db-error">{error}</div>}

                {loading ? (
                    <p style={{ color: '#888' }}>Loading dashboard…</p>
                ) : (
                    <>
                        {/* 4 Stat Summary Cards */}
                        <div className="db-stat-grid">
                            <StatCard label="Occupied Rooms" value={summary?.rooms?.occupied ?? 0} color="#cca35e" />
                            <StatCard label="Vacant Rooms" value={summary?.rooms?.vacant ?? 0} color="#10b981" />
                            <StatCard 
                                label="Today's Meals" 
                                value={(summary?.kitchen?.todayVeg ?? 0) + (summary?.kitchen?.todayNonVeg ?? 0)} 
                                color="#5b8def" 
                            />
                            <StatCard 
                                label="Avg. Rating" 
                                value={summary?.reviews?.averageRating ? `${summary.reviews.averageRating} ★` : '—'} 
                                color="#f59e0b" 
                            />
                        </div>

                        <div className="db-grid">
                            <div className="db-col-main">
                                {/* Live room grid */}
                                <section className="db-panel">
                                    <h3 className="db-panel-title">
                                        Room Status
                                        <span className="db-link" onClick={() => navigate('/admin/rooms')}>Manage Rooms →</span>
                                    </h3>
                                    <div className="db-legend">
                                        <span><i style={{ background: '#10b981' }} /> Ready</span>
                                        <span><i style={{ background: '#cca35e' }} /> Occupied</span>
                                        <span><i style={{ background: '#f59e0b' }} /> Dirty</span>
                                        <span><i style={{ background: '#ef4444' }} /> Maintenance</span>
                                    </div>
                                    <div className="db-room-grid">
                                        {rooms.map(room => {
                                            const color = roomColor(room, occupiedRoomNumbers);
                                            return (
                                                <div key={room.roomNumber} className="db-room-chip" style={{ borderColor: color }}>
                                                    <span style={{ color }}>{room.roomNumber}</span>
                                                    <small>{room.roomType}</small>
                                                </div>
                                            );
                                        })}
                                        {rooms.length === 0 && <p style={{ color: '#888' }}>No rooms configured yet.</p>}
                                    </div>
                                </section>

                                {/* Kitchen summary */}
                                <section className="db-panel">
                                    <h3 className="db-panel-title">
                                        Kitchen Summary
                                        <span className="db-link" onClick={() => navigate('/admin/meals')}>Manage Meals →</span>
                                    </h3>
                                    <div className="db-kitchen-row">
                                        <div><b style={{ color: '#10b981' }}>{summary?.kitchen?.todayVeg ?? 0}</b><span>Veg Today</span></div>
                                        <div><b style={{ color: '#ef4444' }}>{summary?.kitchen?.todayNonVeg ?? 0}</b><span>Non-Veg Today</span></div>
                                        <div><b style={{ color: '#60a5fa' }}>{summary?.kitchen?.todayJain ?? 0}</b><span>Jain Today</span></div>
                                        <div><b style={{ color: (summary?.kitchen?.lowStockCount ?? 0) > 0 ? '#ef4444' : '#888' }}>{summary?.kitchen?.lowStockCount ?? 0}</b><span>Low Stock Items</span></div>
                                    </div>
                                </section>
                            </div>

                            <div className="db-col-side">
                                {/* Pending Approvals */}
                                <section className="db-panel">
                                    <h3 className="db-panel-title">
                                        Pending Approvals
                                        <span className="db-link" onClick={() => navigate('/admin/bookings')}>View All →</span>
                                    </h3>
                                    <div className="db-pending-list">
                                        {pending.length === 0 && <p style={{ color: '#888', fontSize: '0.85rem' }}>Nothing pending right now.</p>}
                                        {pending.slice(0, 6).map(req => (
                                            <div key={req.id} className="db-pending-item">
                                                <p className="db-pending-name">{req.fullName}</p>
                                                <p className="db-pending-dates">{req.checkInDate} → {req.checkOutDate}</p>
                                                <button className="db-action-btn" onClick={() => navigate('/admin/bookings')}>Review Request</button>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                {/* Recent reviews */}
                                <section className="db-panel">
                                    <h3 className="db-panel-title">
                                        Recent Reviews
                                        <span className="db-link" onClick={() => navigate('/admin/reviews')}>Manage →</span>
                                    </h3>
                                    <div className="db-pending-list">
                                        {(summary?.reviews?.recentReviews || []).length === 0 && (
                                            <p style={{ color: '#888', fontSize: '0.85rem' }}>No reviews yet.</p>
                                        )}
                                        {(summary?.reviews?.recentReviews || []).map(r => (
                                            <div key={r.id} className="db-pending-item">
                                                <p className="db-pending-name">{r.name} <span style={{ color: '#f59e0b' }}>{'★'.repeat(r.rating || 0)}</span></p>
                                                <p className="db-pending-dates">{r.review}</p>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            </div>
                        </div>
                    </>
                )}
            </main>

            <style>{`
                .db-wrapper { 
                    display: flex; 
                    min-height: 100vh; 
                    background: #0f0f11; 
                    color: #e5e7eb; 
                    font-family: system-ui, -apple-system, sans-serif; 
                    position: relative; 
                }

                /* Dynamically sync margin-left with Sidebar CSS Variable */
                .db-content { 
                    flex: 1; 
                    padding: 2.5rem; 
                    box-sizing: border-box; 
                    min-width: 0; 
                    margin-left: var(--sidebar-width, 260px);
                    transition: margin-left 0.3s ease, padding 0.3s ease;
                }

                .db-topbar { margin-bottom: 1.5rem; border-bottom: 1px solid #1f1f1f; padding-bottom: 1.5rem; }
                .db-title { color: #cca35e; font-size: 2.2rem; font-family: 'Georgia', serif; margin: 0; font-weight: normal; }
                .db-subtitle { margin: 0.5rem 0 0 0; color: #888; font-size: 0.9rem; }
                .db-error { background: rgba(239,68,68,0.1); border: 1px solid #ef4444; color: #ef4444; padding: 0.9rem 1.2rem; border-radius: 6px; margin-bottom: 1.5rem; font-size: 0.9rem; }

                .db-stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; margin-bottom: 1.5rem; }
                .db-stat-card { background: #161618; border: 1px solid #2a2a2a; border-radius: 8px; padding: 1.25rem 1.5rem; }
                .db-stat-label { margin: 0; color: #888; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.5px; }
                .db-stat-value { margin: 0.4rem 0 0 0; font-size: 2rem; font-family: 'Georgia', serif; }

                .db-grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: 1.5rem; align-items: start; }
                .db-col-main, .db-col-side { display: flex; flex-direction: column; gap: 1.5rem; min-width: 0; }
                .db-panel { background: #161618; border: 1px solid #2a2a2a; border-radius: 8px; padding: 1.5rem; }
                .db-panel-title {
                    margin: 0 0 1rem 0; font-family: 'Georgia', serif; font-weight: normal; font-size: 1.2rem;
                    color: #fff; border-bottom: 1px solid #222; padding-bottom: 0.75rem;
                    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;
                }
                .db-link { color: #cca35e; font-size: 0.8rem; cursor: pointer; }
                .db-link:hover { text-decoration: underline; }

                .db-legend { display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 1rem; font-size: 0.75rem; color: #888; }
                .db-legend i { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 5px; }
                .db-room-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(80px, 1fr)); gap: 0.75rem; }
                .db-room-chip {
                    border: 1px solid #2a2a2a; border-radius: 6px; padding: 0.6rem 0.5rem; text-align: center;
                    display: flex; flex-direction: column; gap: 2px;
                }
                .db-room-chip span { font-weight: bold; font-size: 0.95rem; }
                .db-room-chip small { color: #888; font-size: 0.65rem; }

                .db-kitchen-row { display: flex; gap: 2rem; flex-wrap: wrap; }
                .db-kitchen-row div { display: flex; flex-direction: column; align-items: flex-start; }
                .db-kitchen-row b { font-size: 1.3rem; }
                .db-kitchen-row span { color: #888; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.5px; }

                .db-pending-list { display: flex; flex-direction: column; gap: 0.85rem; }
                .db-pending-item { background: rgba(0,0,0,0.3); border-left: 3px solid #cca35e; border-radius: 6px; padding: 0.85rem 1rem; }
                .db-pending-name { margin: 0 0 4px 0; font-weight: bold; font-size: 0.9rem; }
                .db-pending-dates { margin: 0 0 8px 0; font-size: 0.8rem; color: #aaa; }
                .db-action-btn { background: #344e41; color: #fff; border: none; padding: 6px 12px; border-radius: 5px; cursor: pointer; font-weight: bold; font-size: 0.78rem; }
                .db-action-btn:hover { background: #2b4035; }

                @media (max-width: 1200px) {
                    .db-stat-grid { grid-template-columns: repeat(2, 1fr); }
                    .db-grid { grid-template-columns: 1fr; }
                }

                /* Mobile & Tablet Safe Responsive Zone (Matches Sidebar 1024px Breakpoint) */
                @media (max-width: 1024px) {
                    .db-content { 
                        margin-left: 0 !important; 
                        padding-top: 5rem !important; 
                        padding-right: 4.5rem !important; 
                        padding-left: 1.25rem !important;
                        padding-bottom: 2rem !important;
                    }
                }

                @media (max-width: 480px) {
                    .db-stat-grid { grid-template-columns: 1fr; }
                    .db-room-grid { grid-template-columns: repeat(auto-fill, minmax(64px, 1fr)); }
                    .db-content {
                        padding-right: 4rem !important;
                        padding-left: 1rem !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default Dashboard;
