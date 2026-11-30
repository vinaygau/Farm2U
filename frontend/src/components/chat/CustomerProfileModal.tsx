import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Save, User, MapPin, Phone, Mail, Award, CheckCircle, Settings, ShoppingBag, CreditCard } from 'lucide-react';
import './CustomerProfileModal.css';

interface CustomerProfileModalProps {
  userName: string;
  onClose: () => void;
  onProfileUpdated?: () => void;
}

export default function CustomerProfileModal({ userName, onClose, onProfileUpdated }: CustomerProfileModalProps) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [avatar, setAvatar] = useState('User');
  const [preferences, setPreferences] = useState('');
  const [membership, setMembership] = useState('Regular Member');
  const [ordersCount, setOrdersCount] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Fetch current customer profile from backend
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`http://127.0.0.1:8000/api/customers/${userName}`);
        if (res.ok) {
          const data = await res.json();
          setEmail(data.email || '');
          setPhone(data.phone || '');
          setLocation(data.location || '');
          setAvatar(data.avatar || 'User');
          setPreferences(data.preferences || '');
          setMembership(data.membership || 'Regular Member');
          setOrdersCount(data.orders_count || 0);
          setTotalSpent(data.total_spent || 0);
        }
      } catch (err) {
        console.error("Failed to load customer profile details:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfile();
  }, [userName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessMsg('');

    const formData = new FormData();
    formData.append('email', email);
    formData.append('phone', phone);
    formData.append('location', location);
    formData.append('avatar', avatar);
    formData.append('preferences', preferences);

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/customers/${userName}`, {
        method: 'POST',
        body: formData
      });

      if (res.ok) {
        setSuccessMsg('Your profile has been saved successfully!');
        if (onProfileUpdated) onProfileUpdated();
        setTimeout(() => {
          setSuccessMsg('');
        }, 3000);
      }
    } catch (err) {
      console.error("Failed to save profile details:", err);
      alert("Error saving profile settings. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="custmodal-overlay">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="custmodal-card"
      >
        {/* Header */}
        <div className="custmodal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Settings size={22} className="text-emerald-600" />
            <div>
              <h3 className="custmodal-title">Edit Profile</h3>
              <p className="custmodal-desc">Maintain your customer identity & preferences</p>
            </div>
          </div>
          <button onClick={onClose} className="custmodal-close-btn">
            <X size={18} />
          </button>
        </div>

        {isLoading ? (
          <div className="custmodal-loader">
            <div className="spinner"></div>
            <p>Syncing your profile with Farm2U datastore...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="custmodal-body">
            {/* Top metrics bar */}
            <div className="custmodal-metrics-bar">
              <div className="metric-box">
                <span className="metric-icon"><Award size={18} /></span>
                <div>
                  <div className="metric-title">{membership}</div>
                  <div className="metric-sub">Account tier</div>
                </div>
              </div>
              <div className="metric-box">
                <span className="metric-icon"><ShoppingBag size={18} /></span>
                <div>
                  <div className="metric-title">{ordersCount}</div>
                  <div className="metric-sub">Total orders</div>
                </div>
              </div>
              <div className="metric-box">
                <span className="metric-icon"><CreditCard size={18} /></span>
                <div>
                  <div className="metric-title">₹{totalSpent}</div>
                  <div className="metric-sub">Total spent</div>
                </div>
              </div>
            </div>

            {/* Success notification */}
            {successMsg && (
              <div className="success-banner">
                <CheckCircle size={16} />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Avatar Selector */}
            <div className="form-group" style={{ marginBottom: 20 }}>
              <label className="form-label" style={{ fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8, display: 'block' }}>
                Select Avatar Style
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                {[
                  { id: 'User', label: 'User', icon: '👤', activeBg: '#059669' },
                  { id: 'Farmer', label: 'Farmer', icon: '🧑‍🌾', activeBg: '#DC2626' },
                  { id: 'Member', label: 'Member', icon: '👑', activeBg: '#D97706' },
                  { id: 'Pro', label: 'Pro', icon: '🚀', activeBg: '#2563EB' },
                ].map((av) => {
                  const isSelected = avatar === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setAvatar(av.id)}
                      style={{
                        background: isSelected ? av.activeBg : '#F8FAFC',
                        color: isSelected ? '#FFFFFF' : '#334155',
                        border: isSelected ? `2px solid ${av.activeBg}` : '1px solid #E2E8F0',
                        borderRadius: 14,
                        padding: '12px 8px',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        fontWeight: 800,
                        fontSize: 12,
                        transition: 'all 0.15s ease',
                        boxShadow: isSelected ? '0 4px 14px rgba(0,0,0,0.12)' : 'none',
                        outline: 'none',
                      }}
                    >
                      <span style={{ fontSize: 22 }}>{av.icon}</span>
                      <span>{av.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {/* Customer Name (ReadOnly) */}
              <div className="form-group">
                <label className="form-label">Customer Name</label>
                <div className="readonly-input">
                  <User size={16} className="input-icon-left" />
                  <span>{userName}</span>
                </div>
              </div>

              {/* Email */}
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div className="input-container">
                  <Mail size={16} className="input-icon-left" />
                  <input 
                    type="email" 
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="demo@example.invalid"
                    required
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {/* Phone */}
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <div className="input-container">
                  <Phone size={16} className="input-icon-left" />
                  <input 
                    type="tel" 
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+91 XXXXX XXXXX"
                    required
                  />
                </div>
              </div>

              {/* Location */}
              <div className="form-group">
                <label className="form-label">Delivery Location Address</label>
                <div className="input-container">
                  <MapPin size={16} className="input-icon-left" />
                  <input 
                    type="text" 
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    placeholder="Area, City, State"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Shopping preferences */}
            <div className="form-group">
              <label className="form-label">Shopping Preferences / Notes to Growers</label>
              <div className="input-container">
                <Award size={16} className="input-icon-left" style={{ marginTop: 12, alignSelf: 'flex-start' }} />
                <textarea 
                  value={preferences}
                  onChange={e => setPreferences(e.target.value)}
                  placeholder="e.g. Prefers organic veggies, pesticide-free, or specific packaging preferences..."
                  rows={2}
                  className="textarea-input"
                />
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="custmodal-footer">
              <button type="button" onClick={onClose} className="custmodal-cancel-btn" disabled={isSaving}>
                Cancel
              </button>
              <button type="submit" className="custmodal-save-btn" disabled={isSaving}>
                <Save size={16} />
                <span>{isSaving ? 'Saving...' : 'Save Settings'}</span>
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
