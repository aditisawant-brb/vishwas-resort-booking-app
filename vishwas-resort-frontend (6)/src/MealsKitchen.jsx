import React, { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import { api } from './api';

// ==========================================
// 1. KITCHEN PARSING & YOUR EXACT MENU MATCHING
// ==========================================
const MEAL_ORDER = ['Breakfast', 'Lunch', 'Snacks', 'Dinner', 'Other'];

// Exact keywords tailored to your Veg, Jain & Non-Veg menu items
const MEAL_KEYWORDS = {
    breakfast: [
        'poha', 'misal', 'idli', 'upma', 'bhurji', 'omlet', 'egg', 
        'fruits platter', 'fresh fruits', 'lemon water'
    ],
    snacks: [
        'masala chai', 'tea / coffee', 'biscuits', 'wafers', 'farsan'
    ],
    lunchOnly: [
        'paneer butter', 'gulab jamun'
    ],
    dinnerOnly: [
        'kolhapuri', 'mix veg', 'potato veg', 'ice cream', 'icecream'
    ]
};

const groupByMeal = (selections) => {
    const buckets = { Breakfast: [], Lunch: [], Snacks: [], Dinner: [], Other: [] };
    const itemCounts = {};

    (selections || []).forEach(entry => {
        // Case A: Entry has explicit prefix (e.g. "Breakfast: Poha")
        const match = /^(Breakfast|Lunch|Snacks|Dinner|Other):\s*(.+)$/i.exec(entry);
        if (match) {
            const mealName = match[1].charAt(0).toUpperCase() + match[1].slice(1).toLowerCase();
            const item = match[2];
            if (buckets[mealName]) {
                buckets[mealName].push(item);
            } else {
                buckets.Other.push(entry);
            }
            return;
        }

        // Case B: Plain string matching against your menu items
        const lowerEntry = entry.toLowerCase().trim();
        itemCounts[lowerEntry] = (itemCounts[lowerEntry] || 0) + 1;
        const occurrence = itemCounts[lowerEntry];

        let assignedMeal = null;

        if (MEAL_KEYWORDS.breakfast.some(k => lowerEntry.includes(k))) {
            assignedMeal = 'Breakfast';
        } else if (MEAL_KEYWORDS.snacks.some(k => lowerEntry.includes(k))) {
            assignedMeal = 'Snacks';
        } else if (MEAL_KEYWORDS.lunchOnly.some(k => lowerEntry.includes(k))) {
            assignedMeal = 'Lunch';
        } else if (MEAL_KEYWORDS.dinnerOnly.some(k => lowerEntry.includes(k))) {
            assignedMeal = 'Dinner';
        } else {
            // Shared items (Chicken Sukha, Chicken Masala, Dal, Rice, Chapati, Salad)
            // First time picked -> Lunch, Second time picked -> Dinner
            assignedMeal = occurrence > 1 ? 'Dinner' : 'Lunch';
        }

        if (assignedMeal && buckets[assignedMeal]) {
            buckets[assignedMeal].push(entry);
        } else {
            buckets.Other.push(entry);
        }
    });

    return buckets;
};

const MealRow = ({ meal, vegItems, nonVegItems }) => {
    if (vegItems.length === 0 && nonVegItems.length === 0) return null;
    return (
        <div className="mk-meal-box">
            <div className="mk-meal-title-bar">
                <span>🍽️ {meal.toUpperCase()}</span>
            </div>
            <div className="mk-meal-cols">
                {vegItems.length > 0 && (
                    <div className="mk-diet-section">
                        <span className="mk-meal-tag mk-meal-tag-veg">🟢 VEG {meal.toUpperCase()}</span>
                        <ul className="mk-item-list">
                            {vegItems.map((item, i) => (
                                <li key={i}>{item}</li>
                            ))}
                        </ul>
                    </div>
                )}
                {nonVegItems.length > 0 && (
                    <div className="mk-diet-section">
                        <span className="mk-meal-tag mk-meal-tag-nonveg">🔴 NON-VEG {meal.toUpperCase()}</span>
                        <ul className="mk-item-list">
                            {nonVegItems.map((item, i) => (
                                <li key={i}>{item}</li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
};

const formatDate = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const toIsoDate = (date) => date.toISOString().slice(0, 10);

const statCard = (label, value, color) => (
    <div key={label} className="mk-stat-card" style={{
        background: '#161618', border: '1px solid #2a2a2a', borderRadius: '8px',
        padding: '1.25rem 1.5rem'
    }}>
        <p style={{ margin: 0, color: '#888', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</p>
        <p style={{ margin: '0.4rem 0 0 0', color, fontSize: '2rem', fontFamily: 'serif' }}>{value}</p>
    </div>
);

// ==========================================
// 2. VIEW COMPONENTS
// ==========================================
const BookingView = ({ summary, loading, error, search, setSearch }) => {
    const getFilteredBookings = () => {
        if (!summary || !summary.bookings) return [];
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return summary.bookings.filter(b => {
            const checkOut = new Date(b.checkOutDate);
            const isUpcoming = checkOut >= today;
            const isConfirmed = b.status?.toUpperCase() !== 'CANCELLED';
            const matchesSearch = !search.trim() || (b.fullName || '').toLowerCase().includes(search.trim().toLowerCase());
            
            return isUpcoming && isConfirmed && matchesSearch;
        }).sort((a, b) => new Date(a.checkInDate) - new Date(b.checkInDate));
    };

    const bookings = getFilteredBookings();

    return (
        <>
            <div className="mk-toolbar">
                <p style={{ margin: 0, color: '#888', fontSize: '0.9rem' }}>
                    Food preparation summary for every confirmed, current, and upcoming stay.
                </p>
                <input
                    type="text"
                    placeholder="Search by guest name…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                        background: '#161618', border: '1px solid #2a2a2a', color: '#fff',
                        padding: '0.6rem 1rem', borderRadius: '6px', fontSize: '0.85rem', minWidth: '220px'
                    }}
                />
            </div>

            {error && <div className="mk-error">{error}</div>}

            {loading ? (
                <p style={{ color: '#888' }}>Loading kitchen summary…</p>
            ) : (
                <>
                    <div className="mk-stat-grid" style={{ marginBottom: '2.5rem' }}>
                        {statCard('Bookings', summary?.totalBookings ?? 0, '#cca35e')}
                        {statCard('Veg Guests', summary?.totalVegGuests ?? 0, '#10b981')}
                        {statCard('Non-Veg Guests', summary?.totalNonVegGuests ?? 0, '#ef4444')}
                        {statCard('Jain Guests', summary?.totalJainGuests ?? 0, '#60a5fa')}
                    </div>

                    {bookings.length === 0 ? (
                        <div className="mk-empty">No upcoming bookings found.</div>
                    ) : (
                        <div style={{ display: 'grid', gap: '1.25rem' }}>
                            {bookings.map(b => (
                                <div key={b.bookingId} className="mk-card">
                                    <div className="mk-card-header">
                                        <div>
                                            <h3 style={{ margin: 0, color: '#fff', fontFamily: 'serif', fontWeight: 'normal', fontSize: '1.3rem' }}>
                                                {b.fullName || 'Guest'}
                                            </h3>
                                            <p style={{ margin: '0.3rem 0 0 0', color: '#888', fontSize: '0.85rem' }}>
                                                {formatDate(b.checkInDate)} → {formatDate(b.checkOutDate)}
                                            </p>
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                            <span style={{
                                                background: 'rgba(204,163,94,0.1)', color: '#cca35e', border: '1px solid #cca35e',
                                                borderRadius: '20px', padding: '0.3rem 0.9rem', fontSize: '0.75rem', fontWeight: 'bold'
                                            }}>
                                                {b.status || 'CONFIRMED'}
                                        
</span>
                                        </div>CD
                                    </div>

                                    <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', marginBottom: '1.1rem' }}>
                                        <div>
                                            <span style={{ color: '#10b981', fontWeight: 'bold', fontSize: '1.1rem' }}>{b.vegGuests}</span>
                                            <span style={{ color: '#888', fontSize: '0.8rem', marginLeft: '0.4rem' }}>Veg</span>
                                        </div>
                                        <div>
                                            <span style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '1.1rem' }}>{b.nonVegGuests}</span>
                                            <span style={{ color: '#888', fontSize: '0.8rem', marginLeft: '0.4rem' }}>Non-Veg</span>
                                        </div>
                                        {b.jain && (
                                            <div>
                                                <span style={{ color: '#60a5fa', fontWeight: 'bold', fontSize: '1.1rem' }}>{b.jainGuests}</span>
                                                <span style={{ color: '#888', fontSize: '0.8rem', marginLeft: '0.4rem' }}>Jain</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="mk-meal-grid">
                                        {MEAL_ORDER.map(meal => {
                                            const vegBuckets = groupByMeal(b.vegSelections);
                                            const nonVegBuckets = groupByMeal(b.nonVegSelections);
                                            return (
                                                <MealRow
                                                    key={meal}
                                                    meal={meal}
                                                    vegItems={vegBuckets[meal]}
                                                    nonVegItems={nonVegBuckets[meal]}
                                                />
                                            );
                                        })}
                                        {b.specialRequests && (
                                            <div className="mk-meal-box" style={{ borderColor: '#cca35e50' }}>
                                                <div className="mk-meal-title-bar" style={{ color: '#cca35e' }}>
                                                    <span>⚠️ SPECIAL REQUESTS</span>
                                                </div>
                                                <p style={{ margin: 0, color: '#ddd', fontSize: '0.9rem', padding: '8px 0' }}>
                                                    {b.specialRequests}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}
        </>
    );
};

const ProcurementView = () => {
    const today = new Date();
    const weekOut = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

    const [startDate, setStartDate] = useState(toIsoDate(today));
    const [endDate, setEndDate] = useState(toIsoDate(weekOut));
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [loaded, setLoaded] = useState(false);

    const fetchForecast = async () => {
        try {
            setLoading(true);
            setError('');
            const data = await api(`/api/admin/kitchen/procurement-forecast?startDate=${startDate}&endDate=${endDate}`);
            setRows(data || []);
            setLoaded(true);
        } catch (err) {
            setError(err.message || 'Could not load the procurement forecast.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchForecast(); }, []); 

    const toOrderCount = rows.filter(r => (r.toOrder || 0) > 0).length;

    return (
        <>
            <div className="mk-toolbar">
                <p style={{ margin: 0, color: '#888', fontSize: '0.9rem' }}>
                    Bulk ingredient requirements for confirmed stays in the selected date range.
                </p>
                <div className="mk-date-range">
                    <label className="mk-date-field">
                        <span>From</span>
                        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                    </label>
                    <label className="mk-date-field">
                        <span>To</span>
                        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                    </label>
                    <button className="mk-run-btn" onClick={fetchForecast} disabled={loading}>
                        {loading ? 'Calculating…' : 'Calculate'}
                    </button>
                </div>
            </div>

            {error && <div className="mk-error">{error}</div>}

            {loaded && !loading && (
                <div className="mk-stat-grid" style={{ marginBottom: '2rem' }}>
                    {statCard('Ingredients Tracked', rows.length, '#cca35e')}
                    {statCard('Need Ordering', toOrderCount, '#ef4444')}
                    {statCard('Fully Stocked', rows.length - toOrderCount, '#10b981')}
                </div>
            )}

            {loading ? (
                <p style={{ color: '#888' }}>Calculating procurement needs…</p>
            ) : rows.length === 0 ? (
                <div className="mk-empty">
                    No ingredient requirements for this date range.
                </div>
            ) : (
                <div className="mk-table-wrap">
                    <table className="mk-table">
                        <thead>
                            <tr>
                                <th>Ingredient</th>
                                <th>Unit</th>
                                <th>Total Required</th>
                                <th>Current Stock</th>
                                <th>To Order</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map(row => (
                                <tr key={row.inventoryItemId} className={row.toOrder > 0 ? 'mk-row-alert' : ''}>
                                    <td data-label="Ingredient">{row.itemName}</td>
                                    <td data-label="Unit">{row.unit}</td>
                                    <td data-label="Total Required">{row.totalRequired}</td>
                                    <td data-label="Current Stock">{row.currentStock}</td>
                                    <td data-label="To Order">
                                        {row.toOrder > 0
                                            ? <b style={{ color: '#ef4444' }}>{row.toOrder}</b>
                                            : <span style={{ color: '#10b981' }}>In stock</span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
};

// ==========================================
// 3. MAIN PAGE LAYOUT & CSS
// ==========================================
const MealsKitchen = () => {
    const [view, setView] = useState('bookings'); 
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    useEffect(() => {
        api('/api/admin/kitchen/preferences-summary')
            .then(data => { setSummary(data); setError(''); })
            .catch(err => setError(err.message || 'Could not load kitchen data.'))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0f0f11', position: 'relative' }}>
            <Sidebar />

            <div className="meals-main">
                <div className="mk-header">
                    <h1 style={{ color: '#cca35e', fontSize: '2.2rem', fontFamily: 'serif', margin: 0, fontWeight: 'normal' }}>
                        Meals &amp; Kitchen
                    </h1>

                    <div className="mk-view-toggle">
                        <button className={view === 'bookings' ? 'active' : ''} onClick={() => setView('bookings')}>Booking View</button>
                        <button className={view === 'procurement' ? 'active' : ''} onClick={() => setView('procurement')}>Procurement Shopping List</button>
                    </div>
                </div>

                {view === 'bookings'
                    ? <BookingView summary={summary} loading={loading} error={error} search={search} setSearch={setSearch} />
                    : <ProcurementView />}
            </div>

            <style>{`
                /* Dynamically sync margin-left with Sidebar CSS Variable */
                .meals-main {
                    flex: 1;
                    margin-left: var(--sidebar-width, 260px);
                    padding: 2.5rem;
                    color: #e5e7eb;
                    overflow-y: auto;
                    box-sizing: border-box;
                    min-width: 0;
                    transition: margin-left 0.3s ease, padding 0.3s ease;
                }
                .mk-header {
                    display: flex; justify-content: space-between; align-items: center;
                    margin-bottom: 1.5rem; border-bottom: 1px solid #1f1f1f; padding-bottom: 1.5rem;
                    flex-wrap: wrap; gap: 1rem;
                }
                .mk-view-toggle { display: flex; gap: 0.5rem; background: #161618; border: 1px solid #2a2a2a; border-radius: 8px; padding: 4px; }
                .mk-view-toggle button {
                    background: transparent; border: none; color: #888; padding: 0.5rem 1rem;
                    border-radius: 6px; cursor: pointer; font-size: 0.8rem; font-weight: bold; white-space: nowrap;
                }
                .mk-view-toggle button.active { background: #cca35e; color: #0f0f11; }

                .mk-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
                .mk-date-range { display: flex; gap: 0.75rem; align-items: flex-end; flex-wrap: wrap; }
                .mk-date-field { display: flex; flex-direction: column; gap: 4px; font-size: 0.75rem; color: #888; }
                .mk-date-field input {
                    background: #161618; border: 1px solid #2a2a2a; color: #fff; padding: 0.5rem 0.7rem;
                    border-radius: 6px; font-size: 0.85rem; color-scheme: dark;
                }
                .mk-run-btn {
                    background: #cca35e; border: none; color: #0f0f11; font-weight: bold;
                    padding: 0.55rem 1.2rem; border-radius: 6px; cursor: pointer; font-size: 0.85rem;
                }
                .mk-run-btn:disabled { opacity: 0.6; cursor: not-allowed; }

                .mk-error {
                    background: rgba(239, 68, 68, 0.1); border: 1px solid #ef4444; color: #ef4444;
                    padding: 0.9rem 1.2rem; border-radius: 6px; margin-bottom: 1.5rem; font-size: 0.9rem;
                }
                .mk-empty {
                    background: #161618; border: 1px dashed #2a2a2a; border-radius: 8px;
                    padding: 3rem; text-align: center; color: #888;
                }
                .mk-stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; }
                .mk-card { background: #161618; border: 1px solid #2a2a2a; border-radius: 8px; padding: 1.5rem 1.75rem; }
                .mk-card-header {
                    display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap;
                    gap: 1rem; margin-bottom: 1.1rem; padding-bottom: 1rem; border-bottom: 1px solid #222;
                }

                .mk-table-wrap { background: #161618; border: 1px solid #2a2a2a; border-radius: 8px; overflow-x: auto; }
                .mk-table { width: 100%; border-collapse: collapse; min-width: 560px; }
                .mk-table th {
                    text-align: left; padding: 0.9rem 1.2rem; font-size: 0.75rem; text-transform: uppercase;
                    letter-spacing: 0.5px; color: #888; border-bottom: 1px solid #2a2a2a;
                }
                .mk-table td { padding: 0.85rem 1.2rem; font-size: 0.9rem; color: #ddd; border-bottom: 1px solid #1f1f1f; }
                .mk-table tr:last-child td { border-bottom: none; }
                .mk-row-alert { background: rgba(239, 68, 68, 0.04); }

                /* MEAL GRID STYLES */
                .mk-meal-grid { display: flex; flex-direction: column; gap: 1rem; }
                .mk-meal-box { background: #16171a; border: 1px solid #2a2c35; border-radius: 8px; padding: 12px 16px; }
                .mk-meal-title-bar {
                    color: #cca35e; font-size: 0.85rem; font-weight: bold; letter-spacing: 0.8px;
                    border-bottom: 1px solid #282a33; padding-bottom: 6px; margin-bottom: 10px;
                }
                .mk-meal-cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; }
                .mk-diet-section { display: flex; flex-direction: column; gap: 6px; }
                .mk-meal-tag {
                    display: inline-block; font-size: 0.7rem; font-weight: bold; text-transform: uppercase;
                    letter-spacing: 0.5px; padding: 0.2rem 0.6rem; border-radius: 6px; width: fit-content;
                }
                .mk-meal-tag-veg { background: rgba(16,185,129,0.12); color: #10b981; border: 1px solid #10b981; }
                .mk-meal-tag-nonveg { background: rgba(239,68,68,0.12); color: #ef4444; border: 1px solid #ef4444; }
                .mk-item-list { margin: 0; padding-left: 18px; color: #e2e8f0; font-size: 0.88rem; line-height: 1.5; }
                .mk-item-list li { margin-bottom: 2px; }

                /* RESPONSIVE DESIGN */
                /* Mobile & Tablet Safe Responsive Zone (Matches Sidebar 1024px Breakpoint) */
                @media (max-width: 1024px) {
                    .mk-stat-grid { grid-template-columns: repeat(2, 1fr); }
                    .meals-main { 
                        margin-left: 0 !important; 
                        padding-top: 5rem !important; 
                        padding-right: 4.5rem !important; 
                        padding-left: 1.25rem !important;
                        padding-bottom: 2rem !important;
                    }
                }

                @media (max-width: 768px) {
                    .mk-header { flex-direction: column; align-items: flex-start; }
                    .mk-view-toggle { width: 100%; }
                    .mk-view-toggle button { flex: 1; }
                }

                @media (max-width: 480px) {
                    .mk-stat-grid { grid-template-columns: 1fr; }
                    .mk-date-range { width: 100%; }
                    .mk-date-field { flex: 1 1 120px; }
                    .mk-run-btn { width: 100%; }
                    .mk-meal-cols { grid-template-columns: 1fr; }

                    .meals-main {
                        padding-right: 4rem !important;
                        padding-left: 1rem !important;
                    }

                    .mk-table thead { display: none; }
                    .mk-table, .mk-table tbody, .mk-table tr, .mk-table td { display: block; width: 100%; }
                    .mk-table tr { border-bottom: 1px solid #2a2a2a; padding: 0.75rem 1rem; }
                    .mk-table td {
                        border-bottom: none; padding: 0.25rem 0; display: flex; justify-content: space-between;
                    }
                    .mk-table td::before { content: attr(data-label); color: #888; font-size: 0.75rem; text-transform: uppercase; }
                }
            `}</style>
        </div>
    );
};

export default MealsKitchen;
