import React, { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import { api } from './api';

const emptyForm = {
    resortName: '', tagline: '', phone: '', email: '',
    address: '', checkInTime: '', checkOutTime: '', description: '',
    paxRates: [
        { minPax: 1, maxPax: 4, pricePerNight: 5000, extraPaxRate: 1000 },
        { minPax: 5, maxPax: 8, pricePerNight: 8500, extraPaxRate: 800 }
    ]
};

const AdminSettings = () => {
    const [form, setForm] = useState(emptyForm);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        api('/api/admin/settings')
            .then(data => {
                setForm({
                    ...emptyForm,
                    ...data,
                    paxRates: data?.paxRates && data.paxRates.length > 0 ? data.paxRates : emptyForm.paxRates
                });
            })
            .catch(err => setError(err.message || 'Could not load settings.'))
            .finally(() => setLoading(false));
    }, []);

    const handleChange = (field) => (e) => {
        setForm({ ...form, [field]: e.target.value });
        setSaved(false);
    };

    // Pax Pricing Handlers
    const handlePaxRateChange = (index, field, value) => {
        const updatedRates = [...(form.paxRates || [])];
        updatedRates[index] = {
            ...updatedRates[index],
            [field]: value === '' ? '' : Number(value)
        };
        setForm({ ...form, paxRates: updatedRates });
        setSaved(false);
    };

    const handleAddPaxTier = () => {
        const lastTier = form.paxRates?.[form.paxRates.length - 1];
        const newMin = lastTier ? Number(lastTier.maxPax || 0) + 1 : 1;
        const newMax = newMin + 3;

        setForm({
            ...form,
            paxRates: [
                ...(form.paxRates || []),
                { minPax: newMin, maxPax: newMax, pricePerNight: 0, extraPaxRate: 0 }
            ]
        });
        setSaved(false);
    };

    const handleRemovePaxTier = (index) => {
        const updatedRates = (form.paxRates || []).filter((_, i) => i !== index);
        setForm({ ...form, paxRates: updatedRates });
        setSaved(false);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api('/api/admin/settings', { method: 'PUT', body: JSON.stringify(form) });
            setSaved(true);
            setError('');
        } catch (err) {
            setError(err.message || 'Could not save settings.');
        } finally {
            setSaving(false);
        }
    };

    const fieldStyle = { width: '100%', background: '#222', border: '1px solid #444', color: '#fff', padding: '0.6rem', marginTop: '4px', borderRadius: '4px', boxSizing: 'border-box', fontFamily: 'inherit' };
    const labelStyle = { fontSize: '0.8rem', color: '#888', display: 'block' };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0f0f11', position: 'relative' }}>
            <Sidebar />

            <div className="settings-main" style={{
                flex: 1, marginLeft: '280px', padding: '2.5rem', color: '#e5e7eb',
                overflowY: 'auto', boxSizing: 'border-box', maxWidth: '860px'
            }}>
                <div style={{ marginBottom: '2.5rem', borderBottom: '1px solid #1f1f1f', paddingBottom: '1.5rem' }}>
                    <h1 style={{ color: '#cca35e', fontSize: '2.2rem', fontFamily: 'serif', margin: 0, fontWeight: 'normal' }}>Settings & Pricing</h1>
                    <p style={{ margin: '0.5rem 0 0 0', color: '#888', fontSize: '0.9rem' }}>
                        Manage resort information, contact details, and pax-based group pricing.
                    </p>
                </div>

                {error && (
                    <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#ef4444', padding: '0.9rem 1.2rem', borderRadius: '6px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                        {error}
                    </div>
                )}
                {saved && (
                    <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid #10b981', color: '#10b981', padding: '0.9rem 1.2rem', borderRadius: '6px', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                        Settings saved successfully.
                    </div>
                )}

                {loading ? (
                    <p style={{ color: '#888' }}>Loading settings…</p>
                ) : (
                    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        
                        {/* GENERAL RESORT DETAILS */}
                        <div style={{ background: '#161618', border: '1px solid #2a2a2a', borderRadius: '8px', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                            <h2 style={{ margin: '0 0 0.5rem 0', color: '#cca35e', fontSize: '1.2rem', fontWeight: '500' }}>General Information</h2>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
                                <label style={labelStyle}>Resort Name
                                    <input style={fieldStyle} value={form.resortName || ''} onChange={handleChange('resortName')} />
                                </label>
                                <label style={labelStyle}>Tagline
                                    <input style={fieldStyle} value={form.tagline || ''} onChange={handleChange('tagline')} />
                                </label>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
                                <label style={labelStyle}>Contact Phone
                                    <input style={fieldStyle} value={form.phone || ''} onChange={handleChange('phone')} />
                                </label>
                                <label style={labelStyle}>Contact Email
                                    <input style={fieldStyle} type="email" value={form.email || ''} onChange={handleChange('email')} />
                                </label>
                            </div>

                            <label style={labelStyle}>Address
                                <textarea rows={2} style={{ ...fieldStyle, resize: 'vertical' }} value={form.address || ''} onChange={handleChange('address')} />
                            </label>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
                                <label style={labelStyle}>Check-In Time
                                    <input style={fieldStyle} value={form.checkInTime || ''} onChange={handleChange('checkInTime')} placeholder="12:00 PM" />
                                </label>
                                <label style={labelStyle}>Check-Out Time
                                    <input style={fieldStyle} value={form.checkOutTime || ''} onChange={handleChange('checkOutTime')} placeholder="11:00 AM" />
                                </label>
                            </div>

                            <label style={labelStyle}>Description
                                <textarea rows={3} style={{ ...fieldStyle, resize: 'vertical' }} value={form.description || ''} onChange={handleChange('description')} />
                            </label>
                        </div>

                        {/* PAX PRICING CONFIGURATION */}
                        <div style={{ background: '#161618', border: '1px solid #2a2a2a', borderRadius: '8px', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                                <div>
                                    <h2 style={{ margin: 0, color: '#cca35e', fontSize: '1.2rem', fontWeight: '500' }}>Group Pax Pricing Slabs</h2>
                                    <p style={{ margin: '0.25rem 0 0 0', color: '#888', fontSize: '0.8rem' }}>
                                        Set custom nightly base rates and extra guest charges according to total group capacity (pax).
                                    </p>
                                </div>
                                <button type="button" onClick={handleAddPaxTier} style={{
                                    background: 'transparent', border: '1px solid #cca35e', color: '#cca35e',
                                    padding: '0.4rem 0.9rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem'
                                }}>
                                    + Add Pax Tier
                                </button>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
                                {(form.paxRates || []).map((tier, index) => (
                                    <div key={index} style={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr)) auto',
                                        gap: '1rem',
                                        alignItems: 'end',
                                        padding: '1rem',
                                        background: '#1d1d20',
                                        border: '1px solid #2e2e33',
                                        borderRadius: '6px'
                                    }}>
                                        <label style={labelStyle}>Min Pax
                                            <input
                                                type="number"
                                                min="1"
                                                style={fieldStyle}
                                                value={tier.minPax ?? ''}
                                                onChange={(e) => handlePaxRateChange(index, 'minPax', e.target.value)}
                                            />
                                        </label>

                                        <label style={labelStyle}>Max Pax
                                            <input
                                                type="number"
                                                min="1"
                                                style={fieldStyle}
                                                value={tier.maxPax ?? ''}
                                                onChange={(e) => handlePaxRateChange(index, 'maxPax', e.target.value)}
                                            />
                                        </label>

                                        <label style={labelStyle}>Base Price / Night (₹)
                                            <input
                                                type="number"
                                                min="0"
                                                style={fieldStyle}
                                                value={tier.pricePerNight ?? ''}
                                                onChange={(e) => handlePaxRateChange(index, 'pricePerNight', e.target.value)}
                                            />
                                        </label>

                                        <label style={labelStyle}>Extra Pax Rate (₹)
                                            <input
                                                type="number"
                                                min="0"
                                                style={fieldStyle}
                                                value={tier.extraPaxRate ?? ''}
                                                onChange={(e) => handlePaxRateChange(index, 'extraPaxRate', e.target.value)}
                                            />
                                        </label>

                                        <button
                                            type="button"
                                            onClick={() => handleRemovePaxTier(index)}
                                            title="Delete Tier"
                                            style={{
                                                background: 'rgba(239, 68, 68, 0.15)',
                                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                                color: '#ef4444',
                                                padding: '0.6rem 0.8rem',
                                                borderRadius: '4px',
                                                cursor: 'pointer',
                                                marginTop: '4px'
                                            }}
                                        >
                                            ✕
                                        </button>
                                    </div>
                                ))}

                                {(!form.paxRates || form.paxRates.length === 0) && (
                                    <p style={{ color: '#666', fontSize: '0.85rem', fontStyle: 'italic', margin: '0.5rem 0' }}>
                                        No pax pricing slabs configured. Click "+ Add Pax Tier" to create one.
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* SUBMIT BUTTON */}
                        <button type="submit" disabled={saving} style={{
                            alignSelf: 'flex-start', background: '#cca35e', border: 'none', color: '#0f0f11', fontWeight: 'bold',
                            padding: '0.75rem 2rem', borderRadius: '6px', cursor: saving ? 'not-allowed' : 'pointer', fontSize: '0.95rem', opacity: saving ? 0.7 : 1
                        }}>
                            {saving ? 'Saving Settings…' : 'Save Settings & Pricing'}
                        </button>
                    </form>
                )}
            </div>

            <style>{`
                @media (max-width: 900px) {
                    .settings-main { margin-left: 0 !important; padding: 1.25rem !important; max-width: 100% !important; }
                }
            `}</style>
        </div>
    );
};

export default AdminSettings;
