import React, { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import { api, mediaUrl, isVideoPath } from './api';

const emptyForm = { name: '', city: '', rating: 5, review: '', visible: false };

const AdminReviews = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [moderatingId, setModeratingId] = useState(null);
    const [lightboxSrc, setLightboxSrc] = useState(null);

    const fetchReviews = async () => {
        try {
            setLoading(true);
            const data = await api('/api/admin/reviews', { admin: true });
            setReviews(data || []);
            setError('');
        } catch (err) {
            setError(err.message || 'Could not load reviews.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { 
        fetchReviews(); 
    }, []);

    const pendingReviews = reviews.filter(r => r.status === 'PENDING');

    const moderateReview = async (id, status) => {
        setModeratingId(id);
        try {
            await api(`/api/reviews/${id}/status?status=${status}`, { method: 'PUT', admin: true });
            await fetchReviews();
        } catch (err) {
            setError(err.message || `Could not ${status === 'CONFIRMED' ? 'approve' : 'reject'} this review.`);
        } finally {
            setModeratingId(null);
        }
    };

    const openAddForm = () => {
        setEditingId(null);
        setForm(emptyForm);
        setShowForm(true);
    };

    const openEditForm = (review) => {
        setEditingId(review.id);
        setForm({
            name: review.name || '',
            city: review.city || '',
            rating: review.rating || 5,
            review: review.review || '',
            visible: !!review.visible
        });
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setForm(emptyForm);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = { ...form, rating: Number(form.rating) };
            if (editingId) {
                await api(`/api/admin/reviews/${editingId}`, { method: 'PUT', admin: true, body: JSON.stringify(payload) });
            } else {
                await api('/api/admin/reviews', { method: 'POST', admin: true, body: JSON.stringify(payload) });
            }
            closeForm();
            fetchReviews();
        } catch (err) {
            setError(err.message || 'Could not save the review.');
        } finally {
            setSaving(false);
        }
    };

    const toggleVisible = async (review) => {
        try {
            setReviews(prev => prev.map(r => r.id === review.id ? { ...r, visible: !r.visible } : r));
            await api(`/api/admin/reviews/${review.id}/visibility`, {
                method: 'PUT',
                admin: true,
                body: JSON.stringify({ visible: !review.visible })
            });
        } catch (err) {
            setError(err.message || 'Could not update visibility.');
            fetchReviews();
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this review? This cannot be undone.')) return;
        try {
            setReviews(prev => prev.filter(r => r.id !== id));
            await api(`/api/admin/reviews/${id}`, { method: 'DELETE', admin: true });
        } catch (err) {
            setError(err.message || 'Could not delete the review.');
            fetchReviews();
        }
    };

    const visibleCount = reviews.filter(r => r.visible).length;

    return (
        <div className="db-wrapper">
            <Sidebar />

            <main className="db-content">
                {/* TOPBAR / HEADER */}
                <div className="db-topbar">
                    <div className="db-topbar-header">
                        <div>
                            <h1 className="db-title">Guest Reviews</h1>
                            <p className="db-subtitle">
                                {visibleCount} of {reviews.length} review{reviews.length === 1 ? '' : 's'} currently published on the landing page.
                            </p>
                        </div>
                        <button onClick={openAddForm} className="db-primary-btn">
                            + Add Review
                        </button>
                    </div>
                </div>

                {error && <div className="db-error">{error}</div>}

                {/* PENDING APPROVAL QUEUE */}
                {!loading && pendingReviews.length > 0 && (
                    <div className="db-section">
                        <h2 className="db-section-title">
                            Pending Approval <span className="db-badge">{pendingReviews.length}</span>
                        </h2>
                        <div className="db-pending-grid">
                            {pendingReviews.map(review => (
                                <div key={review.id} className="db-pending-card">
                                    <div className="db-review-header">
                                        <b className="db-review-author">{review.name}</b>
                                        {review.city && <span className="db-review-city">· {review.city}</span>}
                                        <span className="db-stars">{'⭐'.repeat(review.rating || 0)}</span>
                                    </div>

                                    <p className="db-review-text">"{review.review}"</p>

                                    {Array.isArray(review.mediaPaths) && review.mediaPaths.length > 0 && (
                                        <div className="db-media-grid">
                                            {review.mediaPaths.map((path, i) => (
                                                isVideoPath(path) ? (
                                                    <video
                                                        key={i}
                                                        src={mediaUrl(path)}
                                                        controls
                                                        className="db-media-item"
                                                    />
                                                ) : (
                                                    <img
                                                        key={i}
                                                        src={mediaUrl(path)}
                                                        alt={`${review.name} attachment ${i + 1}`}
                                                        className="db-media-item"
                                                        onClick={() => setLightboxSrc(mediaUrl(path))}
                                                    />
                                                )
                                            ))}
                                        </div>
                                    )}

                                    <div className="db-pending-actions">
                                        <button
                                            className="db-approve-btn"
                                            disabled={moderatingId === review.id}
                                            onClick={() => moderateReview(review.id, 'CONFIRMED')}
                                        >
                                            {moderatingId === review.id ? 'Working…' : '✓ Approve'}
                                        </button>
                                        <button
                                            className="db-reject-btn"
                                            disabled={moderatingId === review.id}
                                            onClick={() => moderateReview(review.id, 'REJECTED')}
                                        >
                                            {moderatingId === review.id ? 'Working…' : '✕ Reject'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ALL REVIEWS LIST */}
                <h2 className="db-section-title" style={{ marginTop: '2rem' }}>All Reviews</h2>

                {loading ? (
                    <p style={{ color: '#888' }}>Loading reviews…</p>
                ) : reviews.length === 0 ? (
                    <div className="db-empty-state">
                        No reviews yet. Guest submissions will appear here, or add one directly.
                    </div>
                ) : (
                    <div className="db-reviews-list">
                        {reviews.map(review => (
                            <div key={review.id} className="db-review-card">
                                <div className="db-review-body">
                                    <div className="db-review-header">
                                        <b className="db-review-author">{review.name}</b>
                                        {review.city && <span className="db-review-city">· {review.city}</span>}
                                        <span className="db-stars">{'⭐'.repeat(review.rating || 0)}</span>
                                        {review.status && review.status !== 'CONFIRMED' && (
                                            <span className={`db-status-chip ${review.status.toLowerCase()}`}>
                                                {review.status}
                                            </span>
                                        )}
                                    </div>
                                    <p className="db-review-text">"{review.review}"</p>

                                    {Array.isArray(review.mediaPaths) && review.mediaPaths.length > 0 && (
                                        <div className="db-media-thumbs">
                                            {review.mediaPaths.map((path, i) => (
                                                isVideoPath(path) ? (
                                                    <video key={i} src={mediaUrl(path)} className="db-media-thumb" muted />
                                                ) : (
                                                    <img
                                                        key={i}
                                                        src={mediaUrl(path)}
                                                        alt={`${review.name} attachment ${i + 1}`}
                                                        className="db-media-thumb"
                                                        onClick={() => setLightboxSrc(mediaUrl(path))}
                                                    />
                                                )
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="db-review-controls">
                                    <label className={`db-toggle-label ${review.visible ? 'visible' : ''}`}>
                                        <input
                                            type="checkbox"
                                            checked={!!review.visible}
                                            onChange={() => toggleVisible(review)}
                                        />
                                        {review.visible ? 'Published' : 'Hidden'}
                                    </label>
                                    <div className="db-btn-group">
                                        <button onClick={() => openEditForm(review)} className="db-action-btn secondary">
                                            Edit
                                        </button>
                                        <button onClick={() => handleDelete(review.id)} className="db-action-btn danger">
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* ADD / EDIT MODAL FORM */}
                {showForm && (
                    <div className="db-modal-overlay" onClick={closeForm}>
                        <form 
                            onSubmit={handleSave} 
                            className="db-modal-card" 
                            style={{ maxWidth: '420px' }} 
                            onClick={e => e.stopPropagation()}
                        >
                            <h3 style={{ margin: '0 0 1rem 0', color: '#cca35e', fontFamily: 'Georgia, serif' }}>
                                {editingId ? 'Edit Review' : 'Add Review'}
                            </h3>

                            <div className="db-form-group">
                                <label>Guest Name</label>
                                <input 
                                    required 
                                    type="text" 
                                    className="db-form-input"
                                    value={form.name} 
                                    onChange={(e) => setForm({ ...form, name: e.target.value })} 
                                />
                            </div>

                            <div className="db-form-group">
                                <label>City (Optional)</label>
                                <input 
                                    type="text" 
                                    className="db-form-input"
                                    value={form.city} 
                                    onChange={(e) => setForm({ ...form, city: e.target.value })} 
                                />
                            </div>

                            <div className="db-form-group">
                                <label>Rating</label>
                                <select 
                                    value={form.rating} 
                                    onChange={(e) => setForm({ ...form, rating: e.target.value })}
                                    className="db-form-input"
                                >
                                    {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} star{n === 1 ? '' : 's'}</option>)}
                                </select>
                            </div>

                            <div className="db-form-group">
                                <label>Review Text</label>
                                <textarea 
                                    required 
                                    rows={4} 
                                    className="db-form-input"
                                    style={{ resize: 'vertical' }}
                                    value={form.review} 
                                    onChange={(e) => setForm({ ...form, review: e.target.value })} 
                                />
                            </div>

                            <div className="db-form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
                                <input 
                                    type="checkbox" 
                                    id="visible" 
                                    checked={form.visible} 
                                    onChange={(e) => setForm({ ...form, visible: e.target.checked })} 
                                />
                                <label htmlFor="visible" style={{ textTransform: 'none', color: '#ccc', cursor: 'pointer' }}>
                                    Show on landing page
                                </label>
                            </div>

                            <div className="db-btn-group" style={{ marginTop: '1rem' }}>
                                <button type="submit" disabled={saving} className="db-action-btn primary">
                                    {saving ? 'Saving…' : 'Save Review'}
                                </button>
                                <button type="button" onClick={closeForm} className="db-action-btn secondary">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* LIGHTBOX OVERLAY */}
                {lightboxSrc && (
                    <div className="db-lightbox-overlay" onClick={() => setLightboxSrc(null)}>
                        <img src={lightboxSrc} alt="Full size view" className="db-lightbox-image" />
                        <button className="db-lightbox-close" onClick={() => setLightboxSrc(null)} aria-label="Close">✕</button>
                    </div>
                )}
            </main>

            {/* SCOPED DASHBOARD STYLES */}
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

                .db-topbar { margin-bottom: 2rem; border-bottom: 1px solid #1f1f1f; padding-bottom: 1.5rem; }
                .db-topbar-header { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; }
                .db-title { color: #cca35e; font-size: 2.2rem; font-family: 'Georgia', serif; margin: 0; font-weight: normal; }
                .db-subtitle { margin: 0.5rem 0 0 0; color: #888; font-size: 0.9rem; }
                .db-error { background: rgba(239, 68, 68, 0.1); border: 1px solid #ef4444; color: #ef4444; padding: 0.9rem 1.2rem; border-radius: 6px; margin-bottom: 1.5rem; font-size: 0.9rem; }

                .db-primary-btn {
                    background: #cca35e;
                    border: none;
                    color: #0f0f11;
                    font-weight: bold;
                    padding: 0.7rem 1.4rem;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 0.9rem;
                    transition: background 0.2s ease;
                }
                .db-primary-btn:hover { background: #d4ae6e; }

                .db-section { margin-bottom: 2.5rem; }
                .db-section-title {
                    color: #f5f5f5;
                    font-family: 'Georgia', serif;
                    font-weight: normal;
                    font-size: 1.4rem;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    margin: 0 0 1.25rem 0;
                }

                .db-badge {
                    background: #cca35e;
                    color: #0f0f11;
                    font-family: system-ui, sans-serif;
                    font-size: 0.8rem;
                    font-weight: bold;
                    padding: 0.15rem 0.65rem;
                    border-radius: 999px;
                }

                .db-empty-state {
                    background: #161618;
                    border: 1px dashed #2a2a2a;
                    border-radius: 8px;
                    padding: 3rem;
                    text-align: center;
                    color: #888;
                }

                /* PENDING REVIEWS GRID */
                .db-pending-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
                    gap: 1.25rem;
                }

                .db-pending-card {
                    background: #161618;
                    border: 1px solid #2a2a2a;
                    border-left: 3px solid #cca35e;
                    border-radius: 8px;
                    padding: 1.25rem;
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }

                .db-review-header { display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; font-size: 0.95rem; }
                .db-review-author { color: #fff; }
                .db-review-city { color: #888; font-size: 0.85rem; }
                .db-stars { color: #cca35e; }

                .db-review-text { color: #ccc; font-size: 0.9rem; line-height: 1.5; margin: 0; flex: 1; }

                .db-media-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(80px, 1fr)); gap: 0.5rem; }
                .db-media-item { width: 100%; aspect-ratio: 1 / 1; object-fit: cover; border-radius: 6px; background: #000; cursor: pointer; border: 1px solid #2a2a2a; }

                .db-pending-actions { display: flex; gap: 0.6rem; margin-top: 0.25rem; }
                .db-approve-btn, .db-reject-btn {
                    flex: 1;
                    padding: 0.55rem 0.8rem;
                    border-radius: 6px;
                    font-size: 0.85rem;
                    font-weight: bold;
                    cursor: pointer;
                    border: none;
                }
                .db-approve-btn { background: #10b981; color: #0f0f11; }
                .db-approve-btn:hover { background: #34d399; }
                .db-reject-btn { background: transparent; color: #ef4444; border: 1px solid #ef4444; }
                .db-reject-btn:hover { background: rgba(239, 68, 68, 0.1); }
                .db-approve-btn:disabled, .db-reject-btn:disabled { opacity: 0.6; cursor: not-allowed; }

                /* ALL REVIEWS LIST */
                .db-reviews-list { display: grid; gap: 1rem; }
                .db-review-card {
                    background: #161618;
                    border: 1px solid #2a2a2a;
                    border-radius: 8px;
                    padding: 1.5rem;
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 1.5rem;
                    flex-wrap: wrap;
                }

                .db-review-body { flex: 1; min-width: 240px; }
                .db-media-thumbs { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.75rem; }
                .db-media-thumb { width: 56px; height: 56px; object-fit: cover; border-radius: 6px; border: 1px solid #2a2a2a; cursor: pointer; background: #000; }

                .db-status-chip {
                    font-size: 0.7rem;
                    font-weight: bold;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    padding: 0.15rem 0.5rem;
                    border-radius: 999px;
                }
                .db-status-chip.pending { background: rgba(204, 163, 94, 0.15); color: #cca35e; }
                .db-status-chip.rejected { background: rgba(239, 68, 68, 0.15); color: #ef4444; }

                .db-review-controls { display: flex; flex-direction: column; align-items: flex-end; gap: 0.6rem; min-width: 160px; }
                .db-toggle-label { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-size: 0.85rem; color: #888; }
                .db-toggle-label.visible { color: #10b981; }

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

                .db-btn-group { display: flex; gap: 8px; flex-wrap: wrap; }
                .db-action-btn { background: #cca35e; color: #0f0f11; border: none; padding: 8px 12px; border-radius: 5px; cursor: pointer; font-weight: bold; font-size: 0.8rem; flex: 1; text-align: center; }
                .db-action-btn.secondary { background: transparent; border: 1px solid #444; color: #ccc; }
                .db-action-btn.danger { background: transparent; border: 1px solid #ef4444; color: #ef4444; }

                /* LIGHTBOX */
                .db-lightbox-overlay { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.85); display: flex; align-items: center; justify-content: center; z-index: 2000; padding: 1.5rem; box-sizing: border-box; }
                .db-lightbox-image { max-width: 100%; max-height: 90vh; border-radius: 8px; object-fit: contain; }
                .db-lightbox-close { position: fixed; top: 1.25rem; right: 1.5rem; background: rgba(255,255,255,0.1); border: none; color: #fff; width: 36px; height: 36px; border-radius: 50%; font-size: 1rem; cursor: pointer; }

                /* RESPONSIVE DESIGN (Matches 1024px Sidebar Breakpoint) */
                @media (max-width: 1024px) {
                    .db-content { 
                        margin-left: 0 !important; 
                        padding-top: 5rem !important; 
                        padding-right: 4.5rem !important; 
                        padding-left: 1.25rem !important;
                        padding-bottom: 2rem !important;
                    }
                }

                @media (max-width: 768px) {
                    .db-review-card { flex-direction: column; }
                    .db-review-controls { align-items: flex-start; width: 100%; }
                }

                @media (max-width: 480px) {
                    .db-content {
                        padding-right: 4rem !important;
                        padding-left: 1rem !important;
                    }
                    .db-pending-grid { grid-template-columns: 1fr; }
                    .db-media-grid { grid-template-columns: repeat(auto-fill, minmax(72px, 1fr)); }
                }
            `}</style>
        </div>
    );
};

export default AdminReviews;
