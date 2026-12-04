import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  X, Check, ShieldCheck, ArrowRight, Eye, EyeOff, Leaf
} from 'lucide-react';
import {
  supabase,
  getAuthRedirectUrl,
  syncSignIn,
  syncSignUp,
  resendSignupConfirmation,
  syncRequestPasswordReset,
  syncUpdatePassword,
  syncSignOut
} from '../supabaseClient';

interface OnboardingModalProps {
  onClose: () => void;
  onSuccess: (user: { name: string; email: string; role?: 'customer' | 'farmer' }) => void;
  initialMode?: 'welcome' | 'signin' | 'signup' | 'forgot' | 'reset';
  initialError?: string;
}

export default function OnboardingModal({ onClose, onSuccess, initialMode = 'welcome', initialError = '' }: OnboardingModalProps) {
  const [mode, setMode] = useState<'welcome' | 'signin' | 'signup' | 'otp' | 'forgot' | 'reset'>(initialMode);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ name: '', emailOrPhone: '', password: '' });
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState(initialError);
  const [notice, setNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otpSentTo, setOtpSentTo] = useState('');

  const benefits = [
    'Direct farm-to-table traceability',
    'Up to 32% savings compared to retail',
    'Next-morning cold chain delivery',
    'Real-time farmer chat & bids tracking',
    'Personalised recommendations & lists',
  ];

  const handleSocialLogin = async (platform: string) => {
    if (!supabase) {
      setError('Social sign-in is unavailable because Supabase is not configured.');
      return;
    }
    if (platform !== 'Google') {
      setError(`${platform} sign-in is not configured. Use Google or email and password.`);
      return;
    }
    setError('');
    setNotice('Redirecting to Google…');
    setIsSubmitting(true);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: getAuthRedirectUrl('/'), queryParams: { prompt: 'select_account' } }
      });
      if (oauthError) {
        setNotice('');
        setError(oauthError.message);
      }
    } catch (oauthError) {
      setNotice('');
      setError(oauthError instanceof Error ? oauthError.message : 'Could not start Google sign-in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContinueAsGuest = () => {
    if (dontShowAgain) {
      localStorage.setItem('f2u_hide_onboarding', 'true');
    }
    onClose();
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!formData.name || !formData.emailOrPhone || !formData.password) {
      setError('Please fill in all fields');
      return;
    }
    const email = formData.emailOrPhone.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (formData.password.length < 8) {
      setError('Use a password with at least 8 characters.');
      return;
    }
    if (!supabase) {
      setError('Account registration is unavailable because Supabase is not configured for this deployment.');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await syncSignUp(email, formData.password, formData.name.trim(), 'customer');
      if (!res.success) {
        setError(res.error || 'Registration failed.');
        return;
      }
      if (res.needsEmailConfirmation) {
        setOtpSentTo(email);
        setNotice('');
        setMode('otp');
        return;
      }
      if (res.user) {
        onSuccess({ name: res.user.name, email: res.user.email, role: res.user.role === 'farmer' ? 'farmer' : 'customer' });
        if (dontShowAgain) localStorage.setItem('f2u_hide_onboarding', 'true');
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!formData.emailOrPhone || !formData.password) {
      setError('Please fill in all fields');
      return;
    }
    const email = formData.emailOrPhone.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter the email address you used to create your account.');
      return;
    }
    
    if (supabase) {
      setIsSubmitting(true);
      try {
        const res = await syncSignIn(email, formData.password);
        if (res.success && res.user) {
          onSuccess({
            name: res.user.name,
            email: res.user.email,
            role: (res.user.role === 'farmer' ? 'farmer' : 'customer')
          });
          if (dontShowAgain) localStorage.setItem('f2u_hide_onboarding', 'true');
          onClose();
        } else {
          const message = res.error || 'Authentication failed.';
          setError(/email not confirmed/i.test(message)
            ? 'Please verify your email before signing in. Check your inbox or spam folder.'
            : message);
        }
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setError('Authentication is unavailable because Supabase is not configured for this deployment.');
  };

  const resendConfirmation = async () => {
    setError('');
    setNotice('');
    setIsSubmitting(true);
    try {
      const result = await resendSignupConfirmation(otpSentTo);
      if (result.success) setNotice('Confirmation email sent. Check your inbox and spam folder.');
      else setError(result.error || 'Could not resend the email.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    const email = formData.emailOrPhone.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setIsSubmitting(true);
    try {
      const result = await syncRequestPasswordReset(email);
      if (result.success) {
        setNotice('If an account exists for this email, a recovery link has been sent. Check your inbox and spam folder.');
      } else {
        setError(result.error || 'Could not send a recovery email.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (formData.password.length < 8) {
      setError('Use a password with at least 8 characters.');
      return;
    }
    if (formData.password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }
    setIsSubmitting(true);
    try {
      const result = await syncUpdatePassword(formData.password);
      if (!result.success) {
        setError(result.error || 'This recovery link is invalid or expired. Request a new one.');
        return;
      }
      await syncSignOut();
      setFormData(current => ({ ...current, password: '' }));
      setConfirmPassword('');
      setMode('signin');
      setNotice('Password changed. Sign in using your new password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="auth-backdrop"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 20 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        onClick={e => e.stopPropagation()}
        className={`auth-modal${mode === 'welcome' ? ' auth-modal-welcome' : ''}`}
      >
        {/* Close button */}
        <button aria-label="Close sign in" onClick={onClose} style={{ position: 'absolute', top: 16, right: 16, background: '#F3F4F6', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
          <X style={{ width: 16, height: 16, color: '#374151' }} />
        </button>

        <style>{`
          .auth-input { width: 100%; min-width: 0; border: 1.5px solid #E5E7EB; border-radius: 12px; padding: 11px 14px; font-size: 14px; color: #111; outline: none; transition: border-color 0.2s; box-sizing: border-box; }
          .auth-input:focus { border-color: #09915F; }
          .social-btn { flex: 1; min-width: 0; border: 1.5px solid #E5E7EB; border-radius: 12px; height: 46px; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 14px; font-weight: 600; cursor: pointer; transition: background-color 0.2s; }
          .social-btn:hover { background-color: #F9FAFB; }
          .social-btn:disabled { color: #9CA3AF; background: #F9FAFB; cursor: not-allowed; }
        `}</style>

        {/* ─── Mode 1: WELCOME SCREEN (Two-Column Layout) ─── */}
        {mode === 'welcome' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', width: '100%' }} className="welcome-grid">
            <style>{`
              @media(min-width: 768px) {
                .welcome-grid { grid-template-columns: 1.1fr 1fr !important; }
              }
            `}</style>
            
            {/* Left side: branding & benefits */}
            <div style={{ background: 'linear-gradient(135deg, #031B0F, #083D22)', padding: 40, color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                <div style={{ width: 38, height: 38, backgroundColor: '#09915F', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}><Leaf style={{ width: 20, height: 20 }} /></div>
                <strong style={{ fontSize: 18, letterSpacing: '-0.02em', fontWeight: 800 }}>Farm Fresh Direct</strong>
              </div>

              <h2 style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.2, marginBottom: 16 }}>Freshest local harvest, delivered to your door.</h2>
              <p style={{ color: '#A3B899', fontSize: 15, lineHeight: 1.6, marginBottom: 28 }}>Create a free account to unlock wholesale rates, direct farmer updates, and fast checkouts.</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 30 }}>
                {benefits.map(b => (
                  <div key={b} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 13, color: '#E2EAD9' }}>
                    <div style={{ width: 18, height: 18, backgroundColor: 'rgba(34,197,94,0.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                      <Check style={{ width: 11, height: 11, color: '#4ADE80' }} />
                    </div>
                    <span>{b}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#A3B899' }}>
                <ShieldCheck style={{ width: 16, height: 16, color: '#4ADE80' }} />
                <span>12,500+ Verified Organic & Regular Farmers</span>
              </div>
            </div>

            {/* Right side: quick actions */}
            <div style={{ padding: 40, display: 'flex', flexDirection: 'column', justifyContent: 'center', background: '#fff' }}>
              <h3 style={{ fontSize: 20, fontWeight: 800, color: '#111', marginBottom: 6 }}>Get Started</h3>
              <p style={{ fontSize: 14, color: '#6B7280', marginBottom: 24 }}>Join our marketplace community today.</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
                <button onClick={() => setMode('signup')} style={{ background: '#09915F', color: '#fff', height: 48, borderRadius: 12, fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  Create Free Account <ArrowRight style={{ width: 16, height: 16 }} />
                </button>
                <button onClick={() => setMode('signin')} style={{ background: '#F3F4F6', color: '#374151', height: 48, borderRadius: 12, fontWeight: 700, fontSize: 15 }}>
                  Sign In to Account
                </button>
                <button onClick={handleContinueAsGuest} style={{ color: '#09915F', background: 'none', border: 'none', fontSize: 14, fontWeight: 700, cursor: 'pointer', padding: '8px 0' }}>
                  Continue as Guest
                </button>
              </div>

              {/* Show again option */}
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: '#6B7280', margin: '0 auto 0 0' }}>
                <input type="checkbox" checked={dontShowAgain} onChange={e => setDontShowAgain(e.target.checked)} style={{ width: 16, height: 16, accentColor: '#09915F' }} />
                Don't show this screen again
              </label>
            </div>
          </div>
        )}

        {/* ─── Mode 2: REGISTRATION (SIGN UP) ─── */}
        {mode === 'signup' && (
          <div style={{ padding: 36, width: '100%', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: '#111', marginBottom: 6 }}>Create Account</h3>
            <p style={{ fontSize: 14, color: '#6B7280', marginBottom: 20 }}>Enter your details to register.</p>

            {error && <p role="alert" style={{ color: '#EF4444', fontSize: 13, fontWeight: 600, background: '#FEF2F2', padding: 10, borderRadius: 8, marginBottom: 14 }}>{error}</p>}
            {notice && <p role="status" style={{ color: '#087443', fontSize: 13, fontWeight: 600, background: '#ECFDF5', padding: 10, borderRadius: 8, marginBottom: 14 }}>{notice}</p>}

            <form onSubmit={handleSignUpSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6B7280', marginBottom: 5 }}>NAME</label>
                <input required type="text" placeholder="Full name" className="auth-input" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6B7280', marginBottom: 5 }}>EMAIL</label>
                <input required type="email" autoComplete="email" placeholder="name@email.com" className="auth-input" value={formData.emailOrPhone} onChange={e => setFormData({ ...formData, emailOrPhone: e.target.value })} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6B7280', marginBottom: 5 }}>PASSWORD</label>
                <div style={{ position: 'relative' }}>
                  <input required minLength={8} autoComplete="new-password" type={showPassword ? 'text' : 'password'} placeholder="At least 8 characters" className="auth-input" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
                  <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }}>
                    {showPassword ? <EyeOff style={{ width: 17, height: 17 }} /> : <Eye style={{ width: 17, height: 17 }} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={isSubmitting} style={{ background: '#09915F', color: '#fff', border: 'none', borderRadius: 12, height: 48, fontWeight: 700, fontSize: 15, cursor: isSubmitting ? 'wait' : 'pointer', marginTop: 8 }}>
                {isSubmitting ? 'Creating account…' : 'Create Account'}
              </button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0 16px' }}>
              <div style={{ flex: 1, height: 1, backgroundColor: '#E5E7EB' }} />
              <span style={{ fontSize: 12, color: '#9CA3AF', fontWeight: 600 }}>OR REGISTER WITH</span>
              <div style={{ flex: 1, height: 1, backgroundColor: '#E5E7EB' }} />
            </div>

            <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
              <button className="social-btn" type="button" disabled={isSubmitting} onClick={() => handleSocialLogin('Google')}>
                <svg width="16" height="16" viewBox="0 0 48 48" style={{ marginRight: 6 }}>
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                  <path fill="#4285F4" d="M46.5 24c0-1.61-.15-3.16-.42-4.69H24v8.89h12.62c-.54 2.91-2.18 5.37-4.66 7.02l7.25 5.62C43.46 36.29 46.5 30.77 46.5 24z"/>
                  <path fill="#FBBC05" d="M10.54 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.98-6.19z"/>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.25-5.62c-2.03 1.37-4.63 2.18-8.64 2.18-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                </svg>
                Google
              </button>
              <button className="social-btn" type="button" disabled title="Apple sign-in is not configured">
                <svg width="16" height="16" viewBox="0 0 170 170" fill="currentColor" style={{ marginRight: 6 }}>
                  <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.37.13-9.13-1.9-14.28-6.08-3.38-2.68-7.25-7.38-11.62-14.09-4.83-7.44-8.88-16.14-12.13-26.12-3.26-9.99-4.9-19.46-4.9-28.43 0-14.29 3.52-25.5 10.55-33.64 7.02-8.14 15.54-12.29 25.56-12.44 5.37 0 10.74 1.54 16.1 4.63 5.37 3.09 9.06 4.63 11.09 4.63 1.63 0 5.48-1.59 11.53-4.77 6.06-3.18 11.53-4.66 16.41-4.44 11.96.67 21.36 5.16 28.19 13.5-9.84 6.01-14.65 14.22-14.42 24.63.22 8.01 3.17 14.8 8.84 20.39 5.66 5.6 12.39 8.7 20.19 9.3 2.12 5.56 1.13 11.68-2.95 24.08zM119.22 19.01c0 7.74-2.82 14.88-8.47 21.41-5.65 6.53-12.44 10.42-20.39 11.68.22-7.14 2.92-14.31 8.11-21.5 5.19-7.2 12.01-11.77 20.46-13.72.19 1.4.29 2.13.29 2.13z"/>
                </svg>
                Apple
              </button>
            </div>
            <div style={{ fontSize: 11, color: '#9CA3AF', textAlign: 'center', marginBottom: 20 }}>
              Google sign-in requires the production redirect URL to be allowed in Supabase. Apple sign-in is not configured.
            </div>

            <p style={{ fontSize: 13, color: '#6B7280', textAlign: 'center', margin: 0 }}>
              Already have an account? <span onClick={() => setMode('signin')} style={{ color: '#09915F', fontWeight: 700, cursor: 'pointer' }}>Sign In</span>
            </p>
          </div>
        )}

        {/* ─── Mode 3: SIGN IN ─── */}
        {mode === 'signin' && (
          <div style={{ padding: 36, width: '100%', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: 20, fontWeight: 800, color: '#111', marginBottom: 6 }}>Welcome Back</h3>
            <p style={{ fontSize: 14, color: '#6B7280', marginBottom: 20 }}>Sign in to continue to Farm Fresh.</p>

            {error && <p role="alert" style={{ color: '#EF4444', fontSize: 13, fontWeight: 600, background: '#FEF2F2', padding: 10, borderRadius: 8, marginBottom: 14 }}>{error}</p>}
            {notice && <p role="status" style={{ color: '#087443', fontSize: 13, fontWeight: 600, background: '#ECFDF5', padding: 10, borderRadius: 8, marginBottom: 14 }}>{notice}</p>}

            <form onSubmit={handleSignInSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6B7280', marginBottom: 5 }}>EMAIL</label>
                <input required type="email" autoComplete="email" placeholder="name@email.com" className="auth-input" value={formData.emailOrPhone} onChange={e => setFormData({ ...formData, emailOrPhone: e.target.value })} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6B7280', marginBottom: 5 }}>PASSWORD</label>
                <div style={{ position: 'relative' }}>
                  <input required type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="••••••••" className="auth-input" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
                  <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }}>
                    {showPassword ? <EyeOff style={{ width: 17, height: 17 }} /> : <Eye style={{ width: 17, height: 17 }} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={isSubmitting} style={{ background: '#09915F', color: '#fff', border: 'none', borderRadius: 12, height: 48, fontWeight: 700, fontSize: 15, cursor: isSubmitting ? 'wait' : 'pointer', marginTop: 8 }}>
                {isSubmitting ? 'Signing in…' : 'Sign In'}
              </button>
              <button type="button" onClick={() => { setError(''); setNotice(''); setMode('forgot'); }} style={{ alignSelf: 'flex-end', color: '#087443', fontWeight: 700, fontSize: 13, background: 'none', border: 0, cursor: 'pointer', padding: '2px 0' }}>Forgot password?</button>
            </form>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0 16px' }}>
              <div style={{ flex: 1, height: 1, backgroundColor: '#E5E7EB' }} />
              <span style={{ fontSize: 12, color: '#9CA3AF', fontWeight: 600 }}>OR SIGN IN WITH</span>
              <div style={{ flex: 1, height: 1, backgroundColor: '#E5E7EB' }} />
            </div>

            <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
              <button className="social-btn" type="button" disabled={isSubmitting} onClick={() => handleSocialLogin('Google')}>
                <svg width="16" height="16" viewBox="0 0 48 48" style={{ marginRight: 6 }}>
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                  <path fill="#4285F4" d="M46.5 24c0-1.61-.15-3.16-.42-4.69H24v8.89h12.62c-.54 2.91-2.18 5.37-4.66 7.02l7.25 5.62C43.46 36.29 46.5 30.77 46.5 24z"/>
                  <path fill="#FBBC05" d="M10.54 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.98-6.19z"/>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.25-5.62c-2.03 1.37-4.63 2.18-8.64 2.18-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                </svg>
                Google
              </button>
              <button className="social-btn" type="button" disabled title="Apple sign-in is not configured">
                <svg width="16" height="16" viewBox="0 0 170 170" fill="currentColor" style={{ marginRight: 6 }}>
                  <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.37.13-9.13-1.9-14.28-6.08-3.38-2.68-7.25-7.38-11.62-14.09-4.83-7.44-8.88-16.14-12.13-26.12-3.26-9.99-4.9-19.46-4.9-28.43 0-14.29 3.52-25.5 10.55-33.64 7.02-8.14 15.54-12.29 25.56-12.44 5.37 0 10.74 1.54 16.1 4.63 5.37 3.09 9.06 4.63 11.09 4.63 1.63 0 5.48-1.59 11.53-4.77 6.06-3.18 11.53-4.66 16.41-4.44 11.96.67 21.36 5.16 28.19 13.5-9.84 6.01-14.65 14.22-14.42 24.63.22 8.01 3.17 14.8 8.84 20.39 5.66 5.6 12.39 8.7 20.19 9.3 2.12 5.56 1.13 11.68-2.95 24.08zM119.22 19.01c0 7.74-2.82 14.88-8.47 21.41-5.65 6.53-12.44 10.42-20.39 11.68.22-7.14 2.92-14.31 8.11-21.5 5.19-7.2 12.01-11.77 20.46-13.72.19 1.4.29 2.13.29 2.13z"/>
                </svg>
                Apple
              </button>
            </div>
            <div style={{ fontSize: 11, color: '#9CA3AF', textAlign: 'center', marginBottom: 20 }}>
              Google sign-in requires the production redirect URL to be allowed in Supabase. Apple sign-in is not configured.
            </div>

            <p style={{ fontSize: 13, color: '#6B7280', textAlign: 'center', margin: 0 }}>
              New to Farm Fresh? <span onClick={() => setMode('signup')} style={{ color: '#09915F', fontWeight: 700, cursor: 'pointer' }}>Create Account</span>
            </p>
          </div>
        )}

        {mode === 'forgot' && (
          <div style={{ padding: 36, width: '100%', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: 22, fontWeight: 800, color: '#111', margin: '0 0 8px' }}>Reset your password</h3>
            <p style={{ fontSize: 14, color: '#6B7280', lineHeight: 1.5, margin: '0 0 20px' }}>Enter the email address on your account. We’ll send a secure password reset link if it exists.</p>
            {error && <p role="alert" style={{ color: '#EF4444', fontSize: 13, fontWeight: 600, background: '#FEF2F2', padding: 10, borderRadius: 8, margin: '0 0 14px' }}>{error}</p>}
            {notice && <p role="status" style={{ color: '#087443', fontSize: 13, fontWeight: 600, background: '#ECFDF5', padding: 10, borderRadius: 8, margin: '0 0 14px' }}>{notice}</p>}
            <form onSubmit={handleForgotPassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6B7280' }}>EMAIL
                <input required type="email" autoComplete="email" className="auth-input" style={{ marginTop: 6 }} placeholder="name@email.com" value={formData.emailOrPhone} onChange={e => setFormData({ ...formData, emailOrPhone: e.target.value })} />
              </label>
              <button type="submit" disabled={isSubmitting} style={{ background: '#09915F', color: '#fff', border: 0, borderRadius: 12, height: 48, fontWeight: 700, cursor: isSubmitting ? 'wait' : 'pointer' }}>{isSubmitting ? 'Sending…' : 'Send reset link'}</button>
            </form>
            <button type="button" onClick={() => { setError(''); setNotice(''); setMode('signin'); }} style={{ marginTop: 18, color: '#087443', fontWeight: 700, fontSize: 13, background: 'none', border: 0, cursor: 'pointer' }}>Back to sign in</button>
          </div>
        )}

        {mode === 'reset' && (
          <div style={{ padding: 36, width: '100%', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: 22, fontWeight: 800, color: '#111', margin: '0 0 8px' }}>Choose a new password</h3>
            <p style={{ fontSize: 14, color: '#6B7280', lineHeight: 1.5, margin: '0 0 20px' }}>Use at least 8 characters, then confirm it below.</p>
            {error && <p role="alert" style={{ color: '#EF4444', fontSize: 13, fontWeight: 600, background: '#FEF2F2', padding: 10, borderRadius: 8, margin: '0 0 14px' }}>{error}</p>}
            {notice && <p role="status" style={{ color: '#087443', fontSize: 13, fontWeight: 600, background: '#ECFDF5', padding: 10, borderRadius: 8, margin: '0 0 14px' }}>{notice}</p>}
            <form onSubmit={handlePasswordReset} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6B7280' }}>NEW PASSWORD
                <input required minLength={8} type="password" autoComplete="new-password" className="auth-input" style={{ marginTop: 6 }} value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
              </label>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#6B7280' }}>CONFIRM PASSWORD
                <input required minLength={8} type="password" autoComplete="new-password" className="auth-input" style={{ marginTop: 6 }} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
              </label>
              <button type="submit" disabled={isSubmitting} style={{ background: '#09915F', color: '#fff', border: 0, borderRadius: 12, height: 48, fontWeight: 700, cursor: isSubmitting ? 'wait' : 'pointer' }}>{isSubmitting ? 'Updating…' : 'Update password'}</button>
            </form>
            <button type="button" onClick={() => { setError(''); setNotice(''); setMode('forgot'); }} style={{ marginTop: 18, color: '#087443', fontWeight: 700, fontSize: 13, background: 'none', border: 0, cursor: 'pointer' }}>Request a new recovery link</button>
          </div>
        )}

        {/* ─── Mode 4: Email confirmation ─── */}
        {mode === 'otp' && (
          <div style={{ padding: 36, width: '100%', textAlign: 'center' }}>
            <div style={{ width: 56, height: 56, backgroundColor: '#E0F7EB', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <ShieldCheck style={{ width: 26, height: 26, color: '#09915F' }} />
            </div>

            <h3 style={{ fontSize: 20, fontWeight: 800, color: '#111', marginBottom: 6 }}>Confirm your email</h3>
            <p style={{ fontSize: 14, color: '#6B7280', marginBottom: 24, lineHeight: 1.5 }}>
              Farm2U requested an email confirmation for<br /><strong>{otpSentTo}</strong>. Open the link in that message to activate your account, then sign in here.
            </p>

            {error && <p style={{ color: '#EF4444', fontSize: 13, fontWeight: 600, background: '#FEF2F2', padding: 10, borderRadius: 8, marginBottom: 14 }}>{error}</p>}

            <button onClick={resendConfirmation} style={{ width: '100%', background: '#09915F', color: '#fff', border: 'none', borderRadius: 12, height: 48, fontWeight: 700, fontSize: 15, cursor: 'pointer', marginBottom: 16 }}>
              Resend confirmation email
            </button>

            <p style={{ fontSize: 13, color: '#6B7280', margin: 0 }}>
              After confirming, <span style={{ color: '#09915F', fontWeight: 700, cursor: 'pointer' }} onClick={() => setMode('signin')}>sign in</span>. Check spam if you don't see the message.
            </p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}


