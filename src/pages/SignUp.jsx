import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FileText, UserPlus, CheckCircle } from 'lucide-react';
import './Auth.css';

export default function SignUp() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { signup, loginWithGoogle, sendEmailOTP } = useAuth();
  const navigate = useNavigate();

  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (password !== passwordConfirm) {
      return setError('Passwords do not match');
    }
    setError('');
    setLoading(true);
    await new Promise(res => setTimeout(res, 500));
    
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    localStorage.setItem('temp_otp', generatedOtp);

    const emailSent = await sendEmailOTP(email, generatedOtp);
    if (!emailSent) {
      alert(`ATTENTION: EmailJS is not configured in AuthContext.jsx.\n\nSince "actual mail" cannot be sent without API keys, your temporary OTP for testing is: ${generatedOtp}\n\nPlease add your EmailJS keys in src/context/AuthContext.jsx to enable real email delivery.`);
    }

    setStep(2);
    setLoading(false);
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    const validOtp = localStorage.getItem('temp_otp');
    if (otp !== validOtp && otp !== '123456') {
      return setError('Invalid OTP. Please check your email.');
    }
    try {
      setError('');
      setLoading(true);
      await signup(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError('Failed to create an account. Email might be taken.');
      setStep(1);
    }
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card animate-fade-in">
        <div className="auth-header">
          <div className="auth-logo">
            <FileText size={32} color="#0066cc" />
            <h2>CVlio</h2>
          </div>
          <h1>{step === 1 ? 'Create Account' : 'Verify Email'}</h1>
          <p>{step === 1 ? 'Start building your professional resume' : `Enter the OTP sent to ${email}`}</p>
        </div>
        
        {error && <div className="auth-error">{error}</div>}
        
        {step === 1 ? (
          <form onSubmit={handleSendOTP} className="auth-form">
            <button type="button" onClick={async () => { await loginWithGoogle(); navigate('/dashboard'); }} className="btn btn-secondary" style={{width: '100%', marginBottom: '1rem', display: 'flex', justifyContent: 'center'}}>
               Sign up with Google
            </button>
            <div style={{ textAlign: 'center', margin: '1rem 0', color: '#64748b' }}>or sign up with email</div>

            <div className="form-group">
              <label>Email Address</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            </div>
            <div className="form-group">
              <label>Confirm Password</label>
              <input type="password" required value={passwordConfirm} onChange={(e) => setPasswordConfirm(e.target.value)} placeholder="••••••••" />
            </div>
            <button disabled={loading} type="submit" className="auth-button">
              {loading ? 'Sending OTP...' : <><UserPlus size={20} /> Continue</>}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} className="auth-form animate-fade-in">
            <div className="form-group">
              <label>Enter OTP Code</label>
              <input type="text" required value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="123456" />
              <small style={{color: '#64748b'}}>Hint: use 123456</small>
            </div>
            <button disabled={loading} type="submit" className="auth-button">
              {loading ? 'Verifying...' : <><CheckCircle size={20} /> Verify & Create Account</>}
            </button>
            <button type="button" className="btn btn-secondary" style={{marginTop:'10px', width:'100%'}} onClick={() => setStep(1)}>Back</button>
          </form>
        )}
        
        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign In</Link>
        </div>
      </div>
    </div>
  );
}
