import React, { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import { api } from './api';

const AdminGallery = () => {
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [caption, setCaption] = useState('');
    const [saving, setSaving] = useState(false);

    const fetchImages = async () => {
        try {
            setLoading(true);
            const data = await api('/api/admin/gallery');
            setImages(data);
            setError('');
        } catch (err) {
            setError(err.message || 'Could not load the gallery.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchImages(); }, []);

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!imageUrl.trim()) return;
        setSaving(true);
        try {
            await api('/api/admin/gallery', { method: 'POST', body: JSON.stringify({ imageUrl, caption }) });
            setImageUrl('');
            setCaption('');
            fetchImages();
        } catch (err) {
            setError(err.message || 'Could not add the image.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Remove this image from the gallery?')) return;
        try {
            setImages(prev => prev.filter(img => img.id !== id));
            await api(`/api/admin/gallery/${id}`, { method: 'DELETE' });
        } catch (err) {
            setError(err.message || 'Could not remove the image.');
            fetchImages();
        }
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0f0f11', position: 'relative' }}>
            <Sidebar />

            <div className="gallery-main" style={{
                flex: 1, marginLeft: '280px', padding: '2.5rem', color: '#e5e7eb',
                overflowY: 'auto', boxSizing: 'border-box'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', borderBottom: '1px solid #1f1f1f', paddingBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h1 style={{ color: '#cca35e', fontSize: '2.2rem', fontFamily: 'serif', margin: 0, fontWeight: 'normal' }}>Gallery</h1>
                        <p style={{ margin: '0.5rem 0 0 0', color: '#888', fontSize: '0.9rem' }}>
                            {images.length} image{images.length === 1 ? '' : 's'} in the resort gallery.
                        </p>
                    </div>
                </div>

                {error && (
                    <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#ef4444', padding: '0.9rem 1.2rem', borderRadius: '6px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                        {error}
                    </div>
                )}

                {/* Add image form */}
                <form onSubmit={handleAdd} style={{
                    background: '#161618', border: '1px solid #2a2a2a', borderRadius: '8px',
                    padding: '1.5rem', marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end'
                }}>
                    <label style={{ fontSize: '0.8rem', color: '#888', flex: '2 1 260px' }}>
                        Image URL
                        <input required type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://…"
                            style={{ width: '100%', background: '#222', border: '1px solid #444', color: '#fff', padding: '0.55rem', marginTop: '4px', borderRadius: '4px', boxSizing: 'border-box' }} />
                    </label>
                    <label style={{ fontSize: '0.8rem', color: '#888', flex: '1 1 200px' }}>
                        Caption <span style={{ opacity: 0.6 }}>(optional)</span>
                        <input type="text" value={caption} onChange={(e) => setCaption(e.target.value)}
                            style={{ width: '100%', background: '#222', border: '1px solid #444', color: '#fff', padding: '0.55rem', marginTop: '4px', borderRadius: '4px', boxSizing: 'border-box' }} />
                    </label>
                    <button type="submit" disabled={saving} style={{
                        background: '#cca35e', border: 'none', color: '#0f0f11', fontWeight: 'bold',
                        padding: '0.6rem 1.4rem', borderRadius: '6px', cursor: saving ? 'not-allowed' : 'pointer',
                        fontSize: '0.9rem', opacity: saving ? 0.7 : 1
                    }}>
                        {saving ? 'Adding…' : '+ Add Image'}
                    </button>
                </form>

                {loading ? (
                    <p style={{ color: '#888' }}>Loading gallery…</p>
                ) : images.length === 0 ? (
                    <div style={{ background: '#161618', border: '1px dashed #2a2a2a', borderRadius: '8px', padding: '3rem', textAlign: 'center', color: '#888' }}>
                        No images yet. Add the first one above.
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.25rem' }}>
                        {images.map(img => (
                            <div key={img.id} style={{ background: '#161618', border: '1px solid #2a2a2a', borderRadius: '8px', overflow: 'hidden' }}>
                                <div style={{ width: '100%', height: '160px', background: `#222 url(${img.imageUrl}) center/cover no-repeat` }} />
                                <div style={{ padding: '0.85rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                                    <span style={{ color: '#ccc', fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {img.caption || 'Untitled'}
                                    </span>
                                    <button onClick={() => handleDelete(img.id)} style={{ background: 'transparent', border: '1px solid #ef4444', color: '#ef4444', padding: '0.3rem 0.7rem', borderRadius: '5px', cursor: 'pointer', fontSize: '0.75rem', flexShrink: 0 }}>
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <style>{`
                @media (max-width: 900px) {
                    .gallery-main { margin-left: 0 !important; padding: 1.25rem !important; }
                }
            `}</style>
        </div>
    );
};

export default AdminGallery;
