import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, CheckCircle2, ShieldCheck, MapPin, Phone, Mail, Sparkles, ArrowRight, User } from 'lucide-react';

export interface B2BPartnerAccount {
  id: string;
  businessName: string;
  category: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  gstNumber?: string;
  licenseNumber?: string;
  deliveryLocation: string;
  preferredTime: string;
  monthlyBudget: string;
  paymentTerms: string;
  status: 'pending' | 'verified' | 'rejected';
}

interface Props {
  initialCategory?: string;
  onClose: () => void;
  onSuccess: (partner: B2BPartnerAccount) => void;
}

const CATEGORIES = [
  'Hotels', 'Restaurants', 'Resorts', 'Wedding Caterers', 'Event Organizers',
  'Corporate Cafeterias', 'Hospitals', 'Schools & Colleges', 'Cloud Kitchens',
  'Grocery Stores', 'Supermarkets', 'Hostels', 'Food Processing', 'NGOs'
];

export const B2BRegistrationModal: React.FC<Props> = ({ initialCategory, onClose, onSuccess }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [category, setCategory] = useState(initialCategory || 'Restaurants');
  const [businessName, setBusinessName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [preferredTime, setPreferredTime] = useState('06:00 AM - 08:00 AM (Early Morning)');
  const [monthlyBudget, setMonthlyBudget] = useState('₹50,000 - ₹2,000,000');
  const [paymentTerms, setPaymentTerms] = useState('Weekly Settlement (Net 7)');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName || !contactPerson || !phone || !email || !address) return;

    setIsSubmitting(true);

    setTimeout(() => {
      const newAccount: B2BPartnerAccount = {
        id: `B2B-${Math.floor(10000 + Math.random() * 90000)}`,
        businessName,
        category,
        contactPerson,
        phone,
        email,
        address,
        gstNumber: gstNumber || '29AAAAA0000A1Z5',
        licenseNumber: licenseNumber || 'FSSAI-124230009812',
        deliveryLocation: address,
        preferredTime,
        monthlyBudget,
        paymentTerms,
        status: 'verified', // Auto-approved for frictionless onboarding demo
      };
      localStorage.setItem('f2u_b2b_partner', JSON.stringify(newAccount));
      setIsSubmitting(false);
      onSuccess(newAccount);
    }, 1000);
  };

  return (
    <div className="modal-overlay open" onClick={onClose} style={{ zIndex: 1100, background: 'rgba(15,23,42,0.75)', backdropFilter: 'blur(6px)' }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 720,
          background: '#FFFFFF',
          borderRadius: 24,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          overflow: 'hidden',
          border: '1px solid #E2E8F0',
        }}
      >
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
          padding: '24px 32px',
          color: '#FFFFFF',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 900, color: '#38BDF8', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={14} /> Farm Fresh Direct · B2B Enterprise Network
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 900, margin: 0, color: '#FFFFFF' }}>
              {category} Partner Onboarding & Verification
            </h3>
            <p style={{ fontSize: 12, color: '#94A3B8', margin: '4px 0 0' }}>
              Register your business to unlock wholesale bulk pricing, daily automated deliveries, and 12-month supply contracts.
            </p>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', width: 34, height: 34, borderRadius: '50%', color: '#fff', cursor: 'pointer', fontWeight: 900 }}>✕</button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 20 }}>
          
          {step === 1 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Category Selector */}
              <div>
                <label style={{ fontSize: 11, fontWeight: 800, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 8 }}>
                  1. Select Your Business Category
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, maxHeight: 160, overflowY: 'auto', paddingRight: 4 }}>
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      style={{
                        background: category === cat ? '#FFF1F2' : '#F8FAFC',
                        color: category === cat ? '#DC2626' : '#334155',
                        border: category === cat ? '2px solid #DC2626' : '1px solid #E2E8F0',
                        borderRadius: 12,
                        padding: '10px 12px',
                        fontSize: 12,
                        fontWeight: 800,
                        cursor: 'pointer',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <span>{cat}</span>
                      {category === cat && <CheckCircle2 size={14} color="#DC2626" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Business Name & Contact Person */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 800, color: '#475569', display: 'block', marginBottom: 6 }}>Business / Institution Name *</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      value={businessName}
                      onChange={e => setBusinessName(e.target.value)}
                      placeholder="e.g. Royal Orchid Hotel & Spa"
                      required
                      style={{ width: '100%', padding: '10px 14px 10px 36px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                    />
                    <Building2 size={16} color="#94A3B8" style={{ position: 'absolute', left: 12, top: 11 }} />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 11, fontWeight: 800, color: '#475569', display: 'block', marginBottom: 6 }}>Contact Person / Head Chef *</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      value={contactPerson}
                      onChange={e => setContactPerson(e.target.value)}
                      placeholder="e.g. Chef Sanjeev Kapoor"
                      required
                      style={{ width: '100%', padding: '10px 14px 10px 36px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                    />
                    <User size={16} color="#94A3B8" style={{ position: 'absolute', left: 12, top: 11 }} />
                  </div>
                </div>
              </div>

              {/* Phone & Email */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 800, color: '#475569', display: 'block', marginBottom: 6 }}>Phone Number *</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder=""
                      required
                      style={{ width: '100%', padding: '10px 14px 10px 36px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                    />
                    <Phone size={16} color="#94A3B8" style={{ position: 'absolute', left: 12, top: 11 }} />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 11, fontWeight: 800, color: '#475569', display: 'block', marginBottom: 6 }}>Business Email *</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="demo@example.invalid"
                      required
                      style={{ width: '100%', padding: '10px 14px 10px 36px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                    />
                    <Mail size={16} color="#94A3B8" style={{ position: 'absolute', left: 12, top: 11 }} />
                  </div>
                </div>
              </div>

              {/* Business Delivery Address */}
              <div>
                <label style={{ fontSize: 11, fontWeight: 800, color: '#475569', display: 'block', marginBottom: 6 }}>Primary Delivery Address / Receiving Bay *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    placeholder="e.g. Loading Bay 2, 45 MG Road, Local area"
                    required
                    style={{ width: '100%', padding: '10px 14px 10px 36px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                  />
                  <MapPin size={16} color="#94A3B8" style={{ position: 'absolute', left: 12, top: 11 }} />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (businessName && contactPerson && phone && email && address) setStep(2);
                  else alert('Please fill in all required contact and business fields.');
                }}
                style={{
                  background: 'linear-gradient(135deg, #DC2626, #991B1B)',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: 12,
                  padding: '14px',
                  fontWeight: 900,
                  fontSize: 14,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  marginTop: 10,
                  boxShadow: '0 4px 14px rgba(220,38,38,0.3)'
                }}
              >
                Proceed to Procurement Preferences <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              
              {/* GST & License */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 800, color: '#475569', display: 'block', marginBottom: 6 }}>GSTIN Number (Optional for Tax Invoice)</label>
                  <input
                    type="text"
                    value={gstNumber}
                    onChange={e => setGstNumber(e.target.value)}
                    placeholder="29AAAAA0000A1Z5"
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 11, fontWeight: 800, color: '#475569', display: 'block', marginBottom: 6 }}>FSSAI / Trade License (Optional)</label>
                  <input
                    type="text"
                    value={licenseNumber}
                    onChange={e => setLicenseNumber(e.target.value)}
                    placeholder="FSSAI-124230009812"
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* Preferred Time & Monthly Budget */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 800, color: '#475569', display: 'block', marginBottom: 6 }}>Preferred Delivery Window</label>
                  <select
                    value={preferredTime}
                    onChange={e => setPreferredTime(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, outline: 'none', background: '#fff', boxSizing: 'border-box' }}
                  >
                    <option value="05:00 AM - 07:00 AM (Dawn Shift)">05:00 AM - 07:00 AM (Dawn Shift)</option>
                    <option value="06:00 AM - 08:00 AM (Early Morning)">06:00 AM - 08:00 AM (Early Morning)</option>
                    <option value="09:00 AM - 12:00 PM (Mid Morning)">09:00 AM - 12:00 PM (Mid Morning)</option>
                    <option value="03:00 PM - 06:00 PM (Evening Prep)">03:00 PM - 06:00 PM (Evening Prep)</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: 11, fontWeight: 800, color: '#475569', display: 'block', marginBottom: 6 }}>Estimated Monthly Purchase Volume</label>
                  <select
                    value={monthlyBudget}
                    onChange={e => setMonthlyBudget(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1px solid #CBD5E1', fontSize: 13, outline: 'none', background: '#fff', boxSizing: 'border-box' }}
                  >
                    <option value="₹25,000 - ₹50,000">₹25,000 - ₹50,000 / month</option>
                    <option value="₹50,000 - ₹2,000,000">₹50,000 - ₹2,00,000 / month</option>
                    <option value="₹2,00,000 - ₹10,00,000">₹2,00,000 - ₹10,00,000 / month</option>
                    <option value="₹10,00,000+ (Enterprise Bulk)">₹10,00,000+ / month (Enterprise Bulk)</option>
                  </select>
                </div>
              </div>

              {/* Payment Settlement Terms */}
              <div>
                <label style={{ fontSize: 11, fontWeight: 800, color: '#475569', display: 'block', marginBottom: 6 }}>Preferred Billing & Payment Cycle</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                  {['Pay On Delivery (COD/UPI)', 'Weekly Settlement (Net 7)', 'Monthly Credit Line (Net 30)'].map(term => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setPaymentTerms(term)}
                      style={{
                        background: paymentTerms === term ? '#FFF1F2' : '#F8FAFC',
                        color: paymentTerms === term ? '#DC2626' : '#475569',
                        border: paymentTerms === term ? '2px solid #DC2626' : '1px solid #E2E8F0',
                        borderRadius: 10,
                        padding: '10px 8px',
                        fontSize: 11,
                        fontWeight: 800,
                        cursor: 'pointer',
                        textAlign: 'center'
                      }}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              {/* Instant Verification Notice */}
              <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: 12, padding: 14, display: 'flex', gap: 10, alignItems: 'center' }}>
                <Sparkles size={20} color="#059669" />
                <div style={{ fontSize: 11, color: '#065F46', lineHeight: 1.4 }}>
                  <strong>Instant Partner Approval Simulation:</strong> Submitting will instantly approve your <strong>{category}</strong> B2B credentials and grant full access to contract pricing and recurring subscription tools.
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  style={{ flex: 1, background: '#F1F5F9', border: '1px solid #CBD5E1', color: '#475569', padding: '14px', borderRadius: 12, fontWeight: 800, fontSize: 13, cursor: 'pointer' }}
                >
                  ← Back to Details
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    flex: 2,
                    background: 'linear-gradient(135deg, #DC2626 0%, #991B1B 100%)',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: 12,
                    padding: '14px',
                    fontWeight: 900,
                    fontSize: 15,
                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    boxShadow: '0 4px 16px rgba(220,38,38,0.35)'
                  }}
                >
                  {isSubmitting ? 'Verifying Credentials...' : `Complete ${category} Partner Verification →`}
                </button>
              </div>

            </div>
          )}

        </form>
      </motion.div>
    </div>
  );
};
