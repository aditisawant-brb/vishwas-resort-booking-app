import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  User, 
  ChevronDown, 
  UploadCloud, 
  Lock, 
  ShieldCheck, 
  ChevronRight,
  HelpCircle,
  CreditCard,
  Book,
  FileText,
  Car,
  Check
} from 'lucide-react';
import { api } from './api';

export default function GuestDetails() {
  const navigate = useNavigate();
  const location = useLocation();

  // 1. Load initial state from localStorage if it exists, otherwise use empty fallbacks
  const [formData, setFormData] = useState(() => {
    const savedData = localStorage.getItem('vishwas_guest_details');
    if (savedData) {
      try {
        return JSON.parse(savedData);
      } catch (e) {
        console.error("Error parsing stored guest details", e);
      }
    }
    
    // Fallback if nothing is stored yet
    const registeredUser = location.state?.user || {};
    return {
      title: registeredUser.title || '',
      firstName: registeredUser.firstName || '',
      lastName: registeredUser.lastName || '',
      email: registeredUser.email || '',
      phone: registeredUser.phone || ''
    };
  });

  const [selectedId, setSelectedId] = useState(() => {
    return localStorage.getItem('vishwas_selected_id') || 'Aadhar Card';
  });
  
  const [uploadedFile, setUploadedFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/v1/profile/details').then(response => {
      const profile = response.data || response;
      setFormData(current => ({ ...current, ...profile, phone: profile.phoneNumber || current.phone || '' }));
    }).catch(() => setError('Unable to load your saved profile. You can still enter the details below.'));
  }, []);

  // 2. Persist form adjustments directly to localStorage as the user types
  useEffect(() => {
    localStorage.setItem('vishwas_guest_details', JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    localStorage.setItem('vishwas_selected_id', selectedId);
  }, [selectedId]);

  // 3. Fallback sync in case data comes down from a new router transition stream
  useEffect(() => {
    const registeredUser = location.state?.user;
    if (registeredUser && Object.keys(registeredUser).length > 0) {
      setFormData(prev => {
        // Only overwrite if current local storage values are empty
        if (!prev.firstName && !prev.lastName) {
          return {
            title: registeredUser.title || '',
            firstName: registeredUser.firstName || '',
            lastName: registeredUser.lastName || '',
            email: registeredUser.email || '',
            phone: registeredUser.phone || ''
          };
        }
        return prev;
      });
    }
  }, [location.state]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setUploadedFile(e.target.files[0]);
    }
  };

  const isFormComplete = 
    formData.title.trim() !== '' &&
    formData.firstName.trim() !== '' &&
    formData.lastName.trim() !== '' &&
    formData.email.trim() !== '' &&
    formData.phone.trim() !== '' &&
    uploadedFile !== null;

  const handleContinue = async () => {
    if (!isFormComplete || saving) return;
    try {
      setSaving(true);
      setError('');
      const document = new FormData();
      document.append('title', formData.title);
      document.append('firstName', formData.firstName);
      document.append('lastName', formData.lastName);
      document.append('country', formData.country || 'in');
      document.append('phoneCode', formData.phoneCode || '+91');
      document.append('phoneNumber', formData.phone);
      document.append('idType', selectedId);
      document.append('idDocument', uploadedFile);
      await api('/api/v1/bookings/initiate-guest-details', { method: 'POST', body: document });
      navigate('/guest/plan-your-stay', { state: { user: formData } });
    } catch (requestError) {
      setError(requestError.message || 'Unable to save your verification document.');
    } finally {
      setSaving(false);
    }
  };

  const idOptions = [
    { name: 'Aadhar Card', icon: CreditCard },
    { name: 'Passport', icon: Book },
    { name: 'PAN Card', icon: FileText },
    { name: "Driver's License", icon: Car },
  ];

  return (
    <div className="gd-page-wrapper">
      <style>{guestDetailsCSS}</style>
      <div className="gd-overlay"></div>

      <div className="gd-content-layer">
        <main className="gd-main">
          
          <div className="gd-header">
            <div className="gd-progress">
              <span className="gd-step-text">Step 1 <span>of 4</span></span>
              <div className="gd-step-bars">
                <div className="gd-bar gd-bar-active"></div>
                <div className="gd-bar"></div>
                <div className="gd-bar"></div>
                <div className="gd-bar"></div>
              </div>
            </div>
            <h1 className="gd-title">Welcome, {formData.firstName || 'Guest'}</h1>
            <p className="gd-subtitle">Let's confirm your details to begin your journey at Vishwas Resort.</p>
          </div>
          {error && <p className="gd-help-text" role="alert">{error}</p>}

          <div className="gd-grid">
            
            {/* Column 1: Guest Details */}
            <div className="gd-glass-card gd-col-4">
              <div className="gd-card-header">
                <div className="gd-icon-box"><User size={20} /></div>
                <h2>Guest Details</h2>
              </div>

              <div className="gd-form">
                <div className="gd-form-group">
                  <label>Title</label>
                  <div className="gd-input-wrapper">
                    <select 
                      name="title" 
                      value={formData.title} 
                      onChange={handleInputChange} 
                      className="gd-input"
                    >
                      <option value="" style={{color: 'black'}}>Select Title</option>
                      <option value="mr" style={{color: 'black'}}>Mr.</option>
                      <option value="mrs" style={{color: 'black'}}>Mrs.</option>
                      <option value="ms" style={{color: 'black'}}>Ms.</option>
                    </select>
                    <ChevronDown size={18} className="gd-select-icon" />
                  </div>
                </div>

                <div className="gd-form-group">
                  <label>First Name</label>
                  <input 
                    type="text" 
                    name="firstName"
                    value={formData.firstName} 
                    onChange={handleInputChange} 
                    placeholder="Enter first name" 
                    className="gd-input" 
                  />
                </div>

                <div className="gd-form-group">
                  <label>Last Name</label>
                  <input 
                    type="text" 
                    name="lastName"
                    value={formData.lastName} 
                    onChange={handleInputChange} 
                    placeholder="Enter last name" 
                    className="gd-input" 
                  />
                </div>

                <div className="gd-form-group">
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    name="email"
                    value={formData.email} 
                    onChange={handleInputChange} 
                    placeholder="Enter your email" 
                    className="gd-input" 
                  />
                </div>
              </div>
            </div>

            {/* Column 2: ID & Verification */}
            <div className="gd-glass-card gd-col-5 gd-flex-col">
              <div className="gd-card-header">
                <div className="gd-icon-box"><ShieldCheck size={20} /></div>
                <h2>Verification & ID</h2>
              </div>

              <div className="gd-form gd-flex-grow">
                <div className="gd-form-group">
                  <label>Mobile Number</label>
                  <div className="gd-flex-row">
                    <div className="gd-input-wrapper gd-w-indian">
                      <span className="gd-static-prefix">🇮🇳 +91</span>
                    </div>
                    <input 
                      type="tel" 
                      name="phone"
                      value={formData.phone} 
                      onChange={handleInputChange} 
                      placeholder="Enter 10-digit number" 
                      className="gd-input gd-flex-1" 
                      maxLength={10}
                    />
                  </div>
                </div>

                <div className="gd-divider">
                  <div className="gd-line"></div>
                  <span>DOCUMENT UPLOAD</span>
                  <div className="gd-line"></div>
                </div>

                <div className="gd-form-group">
                  <p className="gd-help-text">Please select and upload a valid government issued identification card.</p>
                  
                  <div className="gd-id-card-grid">
                    {idOptions.map((doc) => {
                      const Icon = doc.icon;
                      const isSelected = selectedId === doc.name;
                      
                      return (
                        <div 
                          key={doc.name} 
                          className={`gd-id-card ${isSelected ? 'gd-id-card-active' : ''}`}
                          onClick={() => setSelectedId(doc.name)}
                        >
                          <Icon size={18} className={isSelected ? 'gd-icon-active' : 'gd-icon-inactive'} />
                          <span>{doc.name}</span>
                          
                          {isSelected && (
                            <div className="gd-check-circle">
                              <Check size={11} strokeWidth={3} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <label htmlFor="file-upload" className="gd-upload-box">
                    <input 
                      type="file" 
                      id="file-upload" 
                      className="gd-hidden-input" 
                      accept=".jpg,.jpeg,.png,.pdf" 
                      onChange={handleFileChange} 
                    />
                    <div className="gd-upload-icon"><UploadCloud size={28} /></div>
                    <p className="gd-upload-title">
                      {uploadedFile ? `Selected: ${uploadedFile.name}` : `Click to Upload ${selectedId}`}
                    </p>
                    <p className="gd-upload-sub">Supported: JPG, PNG, PDF (Max 5MB)</p>
                  </label>
                </div>

                <div className="gd-secure-text">
                  <Lock size={14} />
                  <span>End-to-End Encrypted & Secure Connection</span>
                </div>
              </div>
            </div>

            {/* Column 3: Journey Tracker */}
            <div className="gd-col-3 gd-flex-col gd-gap">
              <div className="gd-glass-card gd-tracker-card">
                <h3>Your Journey</h3>
                <div className="gd-tracker-list">
                  <div className="gd-tracker-line"></div>
                  
                  <div className="gd-tracker-item">
                    <div className="gd-tracker-dot gd-dot-active">1</div>
                    <div>
                      <h4>Guest Details</h4>
                      <p>In Progress</p>
                    </div>
                  </div>

                  <div className="gd-tracker-item gd-opacity">
                    <div className="gd-tracker-dot">2</div>
                    <div className="gd-tracker-item-spread">
                      <h4>Trip & Group Details</h4>
                      <HelpCircle size={16} />
                    </div>
                  </div>

                  <div className="gd-tracker-item gd-opacity">
                    <div className="gd-tracker-dot">3</div>
                    <div className="gd-tracker-item-spread">
                      <h4>Dining Plan</h4>
                    </div>
                  </div>

                  <div className="gd-tracker-item gd-opacity">
                    <div className="gd-tracker-dot">4</div>
                    <div>
                      <h4>Summary & Payment</h4>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="gd-footer">
            <button 
              onClick={handleContinue} 
              className={`gd-btn-submit ${!isFormComplete ? 'gd-btn-disabled' : ''}`}
              disabled={!isFormComplete}
            >
              <span>{saving ? 'SAVING...' : 'SAVE & CONTINUE'}</span>
              <ChevronRight size={20} strokeWidth={3} />
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------
// CSS Constants Style Map 
// ----------------------------------------------------------------------
const guestDetailsCSS = `
  .gd-page-wrapper {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: system-ui, -apple-system, sans-serif;
    min-height: 100vh;
    width: 100%;
    position: relative;
    background-image: url('/src/assets/night_time.jpg');
    background-size: cover;
    background-position: center;
    background-attachment: fixed;
    color: #ffffff;
  }

  .gd-page-wrapper * { box-sizing: border-box; }

  .gd-overlay {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.75);
    z-index: 0;
    pointer-events: none;
  }

  .gd-content-layer {
    position: relative;
    z-index: 10;
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }

  .gd-main {
    max-width: 1280px;
    margin: 0 auto;
    padding: 2rem 1rem;
    width: 100%;
    flex: 1;
  }

  @media (min-width: 768px) {
    .gd-main { padding: 3rem 1.5rem; }
  }

  .gd-header { margin-bottom: 2.5rem; }

  .gd-progress {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1rem;
  }

  .gd-step-text {
    color: #e2b764;
    font-size: 0.875rem;
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  .gd-step-text span {
    color: rgba(255, 255, 255, 0.6);
    font-weight: normal;
  }

  .gd-step-bars { display: flex; gap: 0.5rem; }

  .gd-bar {
    width: 3rem; 
    height: 4px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 4px;
  }

  .gd-bar-active {
    background: #e2b764;
    box-shadow: 0 0 8px rgba(226, 183, 100, 0.6);
  }

  .gd-title {
    font-family: Georgia, serif;
    font-size: 2rem;
    margin: 0 0 0.5rem 0;
    color: #f4efe8;
  }

  @media (min-width: 768px) {
    .gd-title { font-size: 2.5rem; }
  }

  .gd-subtitle {
    color: rgba(255, 255, 255, 0.7);
    font-size: 1.1rem;
    margin: 0;
  }

  .gd-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 2rem;
  }

  @media (min-width: 1024px) {
    .gd-grid { grid-template-columns: repeat(12, 1fr); }
    .gd-col-4 { grid-column: span 4; }
    .gd-col-5 { grid-column: span 5; }
    .gd-col-3 { grid-column: span 3; }
  }

  .gd-glass-card {
    background: rgba(0, 0, 0, 0.55);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 1.5rem;
    padding: 1.5rem;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  }

  @media (min-width: 768px) {
    .gd-glass-card { padding: 2rem; }
  }

  .gd-flex-col { display: flex; flex-direction: column; }
  .gd-flex-grow { flex-grow: 1; }

  .gd-card-header {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 2rem;
  }

  .gd-icon-box {
    padding: 0.75rem;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 0.75rem;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #e2b764;
  }

  .gd-card-header h2 {
    font-family: Georgia, serif;
    font-size: 1.25rem;
    margin: 0;
    color: #f4efe8;
    font-weight: normal;
  }

  .gd-form-group { margin-bottom: 1.25rem; }

  .gd-form-group label {
    display: block;
    font-size: 0.75rem;
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: rgba(255, 255, 255, 0.5);
    margin-bottom: 0.5rem;
  }

  .gd-input-wrapper { position: relative; }

  .gd-input {
    width: 100%;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 0.5rem;
    padding: 0.75rem 1rem;
    color: #ffffff;
    font-size: 1rem;
    outline: none;
    transition: all 0.3s;
    appearance: none;
  }

  .gd-input:focus { border-color: #e2b764; background: rgba(255, 255, 255, 0.1); }

  .gd-select-icon {
    position: absolute;
    right: 1rem;
    top: 50%;
    transform: translateY(-50%);
    color: rgba(255, 255, 255, 0.5);
    pointer-events: none;
  }

  .gd-w-indian {
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.15);
    border-radius: 0.5rem;
    display: flex;
    align-items: center;
    padding: 0 0.75rem;
    white-space: nowrap;
  }

  .gd-static-prefix {
    font-size: 0.95rem;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.8);
  }

  .gd-flex-1 { flex: 1; }
  .gd-flex-row { display: flex; gap: 0.75rem; }

  .gd-divider {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin: 1.5rem 0;
  }

  .gd-line {
    flex: 1;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  }

  .gd-divider span {
    font-size: 0.75rem;
    font-weight: bold;
    color: rgba(255, 255, 255, 0.4);
    letter-spacing: 1px;
  }

  .gd-help-text {
    font-size: 0.875rem;
    color: rgba(255, 255, 255, 0.6);
    margin-bottom: 1.25rem;
  }

  .gd-id-card-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1rem;
    margin-bottom: 1.5rem;
  }

  @media(min-width: 480px) {
    .gd-id-card-grid { grid-template-columns: 1fr 1fr; }
  }

  .gd-id-card {
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 0.75rem;
    padding: 1rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    cursor: pointer;
    transition: all 0.2s ease;
    position: relative;
  }

  .gd-id-card-active {
    background: rgba(226, 183, 100, 0.1);
    border-color: #e2b764;
  }

  .gd-id-card span {
    font-size: 0.875rem;
    font-weight: 600;
  }

  .gd-icon-inactive { color: rgba(255, 255, 255, 0.4); }
  .gd-icon-active { color: #e2b764; }

  .gd-check-circle {
    position: absolute;
    top: -6px;
    right: -6px;
    background: #e2b764;
    color: #000;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .gd-hidden-input { display: none; }

  .gd-upload-box {
    display: block;
    border: 2px dashed rgba(255, 255, 255, 0.2);
    background: rgba(255, 255, 255, 0.02);
    border-radius: 1rem;
    padding: 2rem;
    text-align: center;
    cursor: pointer;
    transition: all 0.3s;
  }

  .gd-upload-box:hover {
    background: rgba(255, 255, 255, 0.05);
    border-color: #e2b764;
  }

  .gd-upload-icon {
    color: #e2b764;
    margin-bottom: 0.75rem;
  }

  .gd-upload-title {
    margin: 0 0 0.25rem 0;
    font-weight: 500;
    word-break: break-all;
  }

  .gd-upload-sub {
    margin: 0;
    font-size: 0.75rem;
    color: rgba(255, 255, 255, 0.4);
  }

  .gd-secure-text {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    color: #4ade80;
    font-size: 0.75rem;
    margin-top: auto;
    padding-top: 1rem;
  }

  .gd-gap { gap: 1.5rem; }
  
  .gd-tracker-card h3 {
    font-family: Georgia, serif;
    font-size: 1.25rem;
    margin: 0 0 1.5rem 0;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }

  .gd-tracker-list { position: relative; padding-left: 0.5rem; }

  .gd-tracker-line {
    position: absolute;
    left: 15px;
    top: 10px;
    bottom: 20px;
    width: 2px;
    background: rgba(255, 255, 255, 0.1);
  }

  .gd-tracker-item {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: flex-start;
    gap: 1rem;
    margin-bottom: 2rem;
  }

  .gd-tracker-item:last-child { margin-bottom: 0; }
  .gd-opacity { opacity: 0.5; }

  .gd-tracker-dot {
    width: 1.5rem;
    height: 1.5rem;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.75rem;
    font-weight: bold;
    box-shadow: 0 0 0 4px rgba(0, 0, 0, 0.5);
    flex-shrink: 0;
  }

  .gd-dot-active { background: #e2b764; color: #000; }

  .gd-tracker-item h4 { margin: 0; font-size: 0.875rem; color: #fff; }

  .gd-tracker-item p {
    margin: 0.25rem 0 0 0;
    font-size: 0.75rem;
    color: #e2b764;
    font-weight: 600;
  }

  .gd-tracker-item-spread {
    display: flex;
    justify-content: space-between;
    width: 100%;
    padding-right: 1rem;
  }

  .gd-footer {
    display: flex;
    justify-content: flex-end;
    margin-top: 3rem;
    padding-bottom: 4rem;
  }

  .gd-btn-submit {
    background: #e2b764;
    color: #000;
    border: none;
    padding: 1rem 2.5rem;
    border-radius: 0.75rem;
    font-weight: bold;
    font-size: 0.875rem;
    text-transform: uppercase;
    letter-spacing: 1px;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    cursor: pointer;
    transition: all 0.3s;
    width: 100%;
    justify-content: center;
  }

  @media(min-width: 480px) {
    .gd-btn-submit { width: auto; }
  }

  .gd-btn-submit:not(.gd-btn-disabled):hover {
    background: #d1a550;
    transform: translateY(-2px);
  }

  .gd-btn-disabled {
    background: rgba(255, 255, 255, 0.15) !important;
    color: rgba(255, 255, 255, 0.35) !important;
    cursor: not-allowed !important;
  }
`;
