import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import { api } from './api';

const Rooms = () => {
    // 4 Rooms default fallback configuration
    const defaultRooms = [
        { roomNumber: "101", roomType: "Luxury Suite", housekeepingStatus: "READY", occupied: false },
        { roomNumber: "102", roomType: "Premium Villa", housekeepingStatus: "READY", occupied: false },
        { roomNumber: "103", roomType: "Deluxe Cottage", housekeepingStatus: "DIRTY", occupied: false },
        { roomNumber: "104", roomType: "Executive Room", housekeepingStatus: "READY", occupied: false }
    ];

    const [rooms, setRooms] = useState(defaultRooms);
    const [bookings, setBookings] = useState([]);
    const [maintenanceBlocks, setMaintenanceBlocks] = useState([
        // Local mock data fallback
        { id: 1, roomNumber: "103", startDate: "2026-07-18", endDate: "2026-07-20", reason: "Water leakage in bathroom" },
        { id: 2, roomNumber: "101", startDate: "2026-07-25", endDate: "2026-07-26", reason: "AC compressor replacement" }
    ]);
    
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Form state for adding new maintenance blocks
    const [showBlockForm, setShowBlockForm] = useState(null); 
    const [newBlock, setNewBlock] = useState({ startDate: '', endDate: '', reason: '' });
    
    // Calendar overlay toggle for touch devices / click pin
    const [flippedRoom, setFlippedRoom] = useState(null);

    // Calendar settings (Current Month)
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth(); 
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError(null);
            const [roomsData, bookingsData, blocksData] = await Promise.all([
                api('/api/rooms', { admin: true }),
                api('/api/bookings', { admin: true }),
                api('/api/rooms/maintenance', { admin: true })
            ]);
            setRooms(roomsData && roomsData.length > 0 ? roomsData : defaultRooms);
            setBookings(bookingsData || []);
            setMaintenanceBlocks(blocksData || []);
        } catch (err) {
            console.warn("Backend endpoints partially missing, operating with local database fallback.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const handleHousekeepingChange = async (roomNumber, status) => {
        try {
            await api(`/api/rooms/${roomNumber}/housekeeping?status=${status}`, { method: 'PUT', admin: true });
            fetchDashboardData();
        } catch (err) {
            console.error("Failed to update status", err);
        }
    };

    
const handleAddBlock = async (e, roomNumber) => {
    e.preventDefault();

    const blockData = { ...newBlock, roomNumber };

    try {
        await api(`/api/rooms/${roomNumber}/maintenance`, {
            method: 'POST',
            admin: true,
            body: JSON.stringify(blockData)
        });

        await fetchDashboardData();

        alert(`Maintenance successfully scheduled for Room ${roomNumber}.`);

        setNewBlock({ startDate: '', endDate: '', reason: '' });
        setShowBlockForm(null);

    } catch (err) {
        const message = err.message || "Unknown error";

        const isBookingConflict =
            message.includes("409 CONFLICT") ||
            message.toLowerCase().includes("already allocated");

        if (isBookingConflict) {
            alert(
                `ROOM BOOKING CONFLICT\n\n` +
                `Room: ${roomNumber}\n\n` +
                `Maintenance cannot be scheduled because this room is already allocated to a booking.\n\n` +
                `Details: ${message}`
            );
        } else {
            alert(
                `MAINTENANCE SCHEDULING FAILED\n\n${message}`
            );
        }

        console.error("Failed to add maintenance block:", err);
    }
};


    const getDaysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
    const getFirstDayOfMonth = (month, year) => new Date(year, month, 1).getDay();

    const checkDateInRangeInclusive = (targetYear, targetMonth, targetDay, startStr, endStr) => {
        if (!startStr || !endStr) return false;
        
        const target = new Date(targetYear, targetMonth, targetDay);
        
        const [sYear, sMonth, sDay] = startStr.split('-').map(Number);
        const start = new Date(sYear, sMonth - 1, sDay);
        
        const [eYear, eMonth, eDay] = endStr.split('-').map(Number);
        const end = new Date(eYear, eMonth - 1, eDay);
        
        return target >= start && target <= end;
    };

    const renderCalendarDays = (roomNumber) => {
        const totalDays = getDaysInMonth(currentMonth, currentYear);
        const firstDayIndex = getFirstDayOfMonth(currentMonth, currentYear);
        const days = [];

        for (let i = 0; i < firstDayIndex; i++) {
            days.push(<div key={`empty-${i}`} className="db-cal-cell-empty"></div>);
        }

        for (let day = 1; day <= totalDays; day++) {
            let isBooked = false;
            let guestName = "";
            let bookedVeg = 0;
            let bookedNonVeg = 0;
            bookings.forEach(b => {
                if (b.allocatedRooms && b.allocatedRooms.includes(roomNumber)) {
                    if (checkDateInRangeInclusive(currentYear, currentMonth, day, b.checkInDate, b.checkOutDate)) {
                        isBooked = true;
                        guestName = b.fullName;
                        bookedVeg = b.vegGuests || 0;
                        bookedNonVeg = b.nonVegGuests || 0;
                    }
                }
            });

            let isBlocked = false;
            let blockReason = "";
            maintenanceBlocks.forEach(block => {
                if (block.roomNumber === roomNumber) {
                    if (checkDateInRangeInclusive(currentYear, currentMonth, day, block.startDate, block.endDate)) {
                        isBlocked = true;
                        blockReason = block.reason;
                    }
                }
            });

            let bgColor = 'rgba(255, 255, 255, 0.05)';
            let textColor = '#fff';
            let tooltip = `Day ${day}: Available`;

            if (isBooked) {
                bgColor = '#cca35e';
                textColor = '#0f0f11';
                tooltip = `Day ${day}: Booked by ${guestName} (${bookedVeg} Veg, ${bookedNonVeg} Non-Veg)`;
            } else if (isBlocked) {
                bgColor = '#ef4444';
                textColor = '#fff';
                tooltip = `Day ${day}: Out of Order (${blockReason})`;
            }

            days.push(
                <div 
                    key={`day-${day}`} 
                    title={tooltip}
                    className="db-day-box"
                    style={{ background: bgColor, color: textColor }}
                >
                    {day}
                </div>
            );
        }

        return days;
    };

    return (
        <div className="db-wrapper">
            <Sidebar />

            {/* MAIN CONTENT AREA */}
            <main className="db-content">
                {/* TOPBAR / HEADER */}
                <div className="db-topbar">
                    <div className="db-topbar-header">
                        <div>
                            <h1 className="db-title">Room Control Center</h1>
                            <p className="db-subtitle">
                                Hover over a room card to view its live status calendar. Manage housekeeping and issues below.
                            </p>
                        </div>
                    </div>
                </div>

                {error && <div className="db-error">{error}</div>}

                {loading ? (
                    <p style={{ color: '#888' }}>Loading Room Inventory Data…</p>
                ) : (
                    /* Grid of exactly 4 Rooms */
                    <div className="db-rooms-grid">
                        {rooms.slice(0, 4).map(room => (
                            <div key={room.roomNumber} className="db-room-wrapper">
                                
                                {/* 1. INTERACTIVE HOVER ZONE */}
                                <div 
                                    className={`db-room-card ${flippedRoom === room.roomNumber ? 'pinned-open' : ''}`}
                                    onClick={() => setFlippedRoom(prev => prev === room.roomNumber ? null : room.roomNumber)}
                                >
                                    <div className="db-room-card-header">
                                        <div>
                                            <h2 className="db-room-title">Room {room.roomNumber}</h2>
                                            <span className="db-room-subtitle">{room.roomType}</span>
                                        </div>
                                        
                                        <span className={`db-tag ${room.occupied ? 'occupied' : 'vacant'}`}>
                                            {room.occupied ? 'OCCUPIED' : 'VACANT'}
                                        </span>
                                    </div>

                                    {/* SLIDE-UP HOVER CALENDAR OVERLAY */}
                                    <div className={`db-calendar-overlay ${flippedRoom === room.roomNumber ? 'pinned-open' : ''}`}>
                                        <div className="db-overlay-top">
                                            <span className="db-overlay-month">
                                                {monthNames[currentMonth]} {currentYear}
                                            </span>
                                            <span className="db-hint-desktop">Hover days for notes</span>
                                            <span className="db-hint-mobile">Tap card to close</span>
                                        </div>

                                        <div className="db-cal-matrix-container">
                                            <div className="db-cal-matrix-headers">
                                                <div>S</div><div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div>
                                            </div>
                                            <div className="db-cal-matrix-days">
                                                {renderCalendarDays(room.roomNumber)}
                                            </div>
                                        </div>

                                        <div className="db-legend-row">
                                            <span><i style={{ background: '#cca35e' }} /> Booked</span>
                                            <span><i style={{ background: '#ef4444' }} /> Issue / Block</span>
                                            <span><i style={{ background: 'rgba(255,255,255,0.1)' }} /> Free</span>
                                        </div>
                                    </div>
                                </div>

                                {/* 2. ACTIONS CONTROL ROW */}
                                <div className="db-room-actions">
                                    <div className="db-housekeeping-box">
                                        <span className="db-hk-label">Housekeeping:</span>
                                        <select 
                                            value={room.housekeepingStatus}
                                            onChange={(e) => handleHousekeepingChange(room.roomNumber, e.target.value)}
                                            className={`db-hk-select ${room.housekeepingStatus.toLowerCase()}`}
                                        >
                                            <option value="READY" style={{ background: '#161618', color: '#10b981' }}>READY</option>
                                            <option value="DIRTY" style={{ background: '#161618', color: '#ff4d4d' }}>DIRTY</option>
                                            <option value="MAINTENANCE" style={{ background: '#161618', color: '#cca35e' }}>MAINTENANCE</option>
                                        </select>
                                    </div>

                                    <button 
                                        className="db-flag-btn"
                                        onClick={() => setShowBlockForm(room.roomNumber)}
                                    >
                                        + Flag Issue / Block Room {room.roomNumber}
                                    </button>
                                </div>

                            </div>
                        ))}
                    </div>
                )}

                {/* Maintenance Modal Form */}
                {showBlockForm && (
                    <div className="db-modal-overlay" onClick={() => setShowBlockForm(null)}>
                        <form 
                            onSubmit={(e) => handleAddBlock(e, showBlockForm)} 
                            className="db-modal-card" 
                            style={{ maxWidth: '380px' }}
                            onClick={e => e.stopPropagation()}
                        >
                            <h3 style={{ margin: '0 0 1rem 0', color: '#cca35e', fontFamily: 'Georgia, serif' }}>
                                Block Dates for Room {showBlockForm}
                            </h3>
                            
                            <div className="db-form-group">
                                <label>Start Date</label>
                                <input 
                                    required 
                                    type="date" 
                                    className="db-form-input"
                                    value={newBlock.startDate} 
                                    onChange={(e) => setNewBlock({...newBlock, startDate: e.target.value})} 
                                />
                            </div>

                            <div className="db-form-group">
                                <label>End Date</label>
                                <input 
                                    required 
                                    type="date" 
                                    className="db-form-input"
                                    value={newBlock.endDate} 
                                    onChange={(e) => setNewBlock({...newBlock, endDate: e.target.value})} 
                                />
                            </div>

                            <div className="db-form-group">
                                <label>Issue / Reason</label>
                                <input 
                                    required 
                                    type="text" 
                                    placeholder="e.g. AC compressor replacement" 
                                    className="db-form-input"
                                    value={newBlock.reason} 
                                    onChange={(e) => setNewBlock({...newBlock, reason: e.target.value})} 
                                />
                            </div>

                            <div className="db-btn-group" style={{ marginTop: '1rem' }}>
                                <button type="submit" className="db-action-btn" style={{ background: '#cca35e', color: '#0f0f11' }}>
                                    Save Block
                                </button>
                                <button type="button" className="db-action-btn secondary" onClick={() => setShowBlockForm(null)}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </main>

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

                /* ROOMS GRID */
                .db-rooms-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 2rem;
                    max-width: 1200px;
                }

                .db-room-wrapper {
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }

                .db-room-card {
                    background: #161618;
                    border: 1px solid #2a2a2a;
                    border-radius: 12px;
                    padding: 2rem;
                    position: relative;
                    overflow: hidden;
                    height: 280px;
                    transition: all 0.3s ease;
                    cursor: pointer;
                    box-sizing: border-box;
                }

                .db-room-card:hover {
                    border-color: #cca35e;
                    box-shadow: 0px 8px 24px rgba(204, 163, 94, 0.15);
                }

                .db-room-card-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                }

                .db-room-title { margin: 0; font-size: 1.8rem; color: #fff; font-family: 'Georgia', serif; font-weight: normal; }
                .db-room-subtitle { font-size: 0.9rem; color: #888; }

                .db-tag {
                    padding: 0.4rem 0.8rem;
                    border-radius: 6px;
                    font-size: 0.8rem;
                    font-weight: bold;
                    border: 1px solid;
                }

                .db-tag.occupied {
                    background: rgba(204, 163, 94, 0.1);
                    color: #cca35e;
                    border-color: #cca35e;
                }

                .db-tag.vacant {
                    background: rgba(16, 185, 129, 0.1);
                    color: #10b981;
                    border-color: #10b981;
                }

                /* CALENDAR OVERLAY */
                .db-calendar-overlay {
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: #111112;
                    transform: translateY(100%);
                    transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                    padding: 1.5rem;
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                }

                .db-room-card:hover .db-calendar-overlay,
                .db-calendar-overlay.pinned-open {
                    transform: translateY(0);
                }

                .db-overlay-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; }
                .db-overlay-month { font-size: 1rem; font-weight: bold; color: #cca35e; }
                .db-hint-desktop { font-size: 0.75rem; color: #888; }
                .db-hint-mobile { font-size: 0.75rem; color: #888; display: none; }

                .db-cal-matrix-container { display: flex; flex-direction: column; gap: 4px; }
                .db-cal-matrix-headers { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; text-align: center; font-size: 0.7rem; color: #cca35e; font-weight: bold; }
                .db-cal-matrix-days { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; }
                .db-cal-cell-empty { width: 24px; height: 24px; }

                .db-day-box {
                    width: 24px;
                    height: 24px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 4px;
                    font-size: 0.75rem;
                    font-weight: bold;
                    cursor: pointer;
                    transition: transform 0.1s;
                }

                .db-legend-row { display: flex; gap: 1rem; font-size: 0.7rem; border-top: 1px solid #222; padding-top: 0.5rem; }
                .db-legend-row span { display: flex; align-items: center; gap: 4px; color: #888; }
                .db-legend-row i { display: inline-block; width: 8px; height: 8px; border-radius: 50%; }

                /* ACTIONS ROW */
                .db-room-actions { display: flex; gap: 1rem; width: 100%; box-sizing: border-box; }
                .db-housekeeping-box {
                    flex: 1;
                    background: #161618;
                    border: 1px solid #2a2a2a;
                    border-radius: 8px;
                    padding: 0.6rem 1rem;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    box-sizing: border-box;
                }

                .db-hk-label { font-size: 0.85rem; color: #888; }
                .db-hk-select {
                    background: transparent;
                    border: none;
                    font-weight: bold;
                    cursor: pointer;
                    outline: none;
                    font-size: 0.85rem;
                    padding-right: 5px;
                }

                .db-hk-select.ready { color: #10b981; }
                .db-hk-select.dirty { color: #ff4d4d; }
                .db-hk-select.maintenance { color: #cca35e; }

                .db-flag-btn {
                    flex: 1.2;
                    background: transparent;
                    border: 1px dashed #cca35e;
                    color: #cca35e;
                    padding: 0.6rem 1rem;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 0.85rem;
                    text-align: center;
                    transition: all 0.2s ease;
                    font-weight: 500;
                    box-sizing: border-box;
                }

                .db-flag-btn:hover {
                    background: rgba(204, 163, 94, 0.08);
                }

                /* MODALS & FORMS */
                .db-modal-overlay {
                    position: fixed; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(4px);
                    display: flex; align-items: center; justify-content: center; z-index: 2000; padding: 1rem;
                }

                .db-modal-card {
                    background: #161618; border: 1px solid #cca35e; border-radius: 10px;
                    max-width: 600px; width: 100%; max-height: 90vh; overflow-y: auto; padding: 1.5rem; box-sizing: border-box;
                }

                .db-form-group { display: flex; flex-direction: column; gap: 4px; margin-bottom: 0.75rem; }
                .db-form-group label { font-size: 0.75rem; color: #cca35e; text-transform: uppercase; }
                .db-form-input { background: #000; border: 1px solid #222; border-radius: 4px; padding: 8px; color: #fff; font-size: 0.85rem; outline: none; }
                .db-form-input:focus { border-color: #cca35e; }

                .db-btn-group { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 1rem; }
                .db-action-btn { background: #344e41; color: #fff; border: none; padding: 8px 12px; border-radius: 5px; cursor: pointer; font-weight: bold; font-size: 0.8rem; flex: 1; text-align: center; }
                .db-action-btn:hover { background: #2b4035; }
                .db-action-btn.secondary { background: transparent; border: 1px solid #444; color: #aaa; }

                /* TOUCH SUPPORT */
                @media (hover: none) {
                    .db-hint-desktop { display: none; }
                    .db-hint-mobile { display: inline; }
                    .db-room-card::after {
                        content: 'Tap for calendar';
                        position: absolute;
                        bottom: 12px;
                        right: 16px;
                        font-size: 0.7rem;
                        color: #666;
                        pointer-events: none;
                    }
                    .db-room-card.pinned-open::after { display: none; }
                }

                /* RESPONSIVE DESIGN (Matches Sidebar 1024px Breakpoint) */
                @media (max-width: 1024px) {
                    .db-content { 
                        margin-left: 0 !important; 
                        padding-top: 5rem !important; 
                        padding-right: 4.5rem !important; 
                        padding-left: 1.25rem !important;
                        padding-bottom: 2rem !important;
                    }
                    .db-rooms-grid { grid-template-columns: 1fr; }
                }

                @media (max-width: 768px) {
                    .db-room-actions { flex-direction: column; }
                    .db-room-card { height: auto; min-height: 250px; padding: 1.5rem; }
                    .db-legend-row { flex-wrap: wrap; }
                }

                @media (max-width: 480px) {
                    .db-content {
                        padding-right: 4rem !important;
                        padding-left: 1rem !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default Rooms;
