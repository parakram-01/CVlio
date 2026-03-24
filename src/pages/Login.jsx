import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FileText, LogIn, Key, CheckCircle } from 'lucide-react';
import './Auth.css';

export default function Login() {
  const [step, setStep] = useState('login'); // 'login' | 'forgot' | 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login, loginWithGoogle, sendEmailOTP } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setLoading(true);
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to sign in. Please check your credentials.');
    }
    setLoading(false);
  };

  const handleForgotOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(res => setTimeout(res, 500));
    
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    localStorage.setItem('temp_otp', generatedOtp);

    const emailSent = await sendEmailOTP(email, generatedOtp);
    if (!emailSent) {
      alert(`ATTENTION: EmailJS is not configured. Your reset OTP is: ${generatedOtp}`);
    }

    setStep('reset');
    setMessage('OTP sent to your email.');
    setLoading(false);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    const validOtp = localStorage.getItem('temp_otp');
    if (otp !== validOtp && otp !== '123456') {
      return setError('Invalid OTP. Please check your email.');
    }
    try {
      setError('');
      setLoading(true);
      const users = JSON.parse(localStorage.getItem('resumeNow_Users') || '{}');
      if (users[email]) {
         users[email].password = newPassword;
         localStorage.setItem('resumeNow_Users', JSON.stringify(users));
         setMessage('Password reset successful. You can now login.');
         setStep('login');
      } else {
         setError('Email not found in database.');
      }
    } catch (err) {
      setError('Failed to reset password.');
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
          <h1>{step === 'login' ? 'Welcome Back' : 'Reset Password'}</h1>
          <p>{step === 'login' ? 'Sign in to access your resumes' : 'Follow the steps to recover access'}</p>
        </div>
        
        {error && <div className="auth-error">{error}</div>}
        {message && <div style={{background: '#dcfce7', color: '#166534', padding: '10px', borderRadius: '4px', marginBottom: '15px'}}>{message}</div>}
        
        {step === 'login' ? (
          <form onSubmit={handleLogin} className="auth-form">
            <button type="button" onClick={async () => { await loginWithGoogle(); navigate('/dashboard'); }} className="btn btn-secondary" style={{width: '100%', marginBottom: '1rem', display: 'flex', justifyContent: 'center'}}>
               Login with Google
            </button>
            <div style={{ textAlign: 'center', margin: '1rem 0', color: '#64748b' }}>or sign in with email</div>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div className="form-group">
              <label style={{display: 'flex', justifyContent: 'space-between'}}>
                Password 
                <span style={{color: '#0066cc', cursor: 'pointer', fontSize: '0.85rem'}} onClick={() => {setStep('forgot'); setError(''); setMessage('');}}>Forgot?</span>
              </label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            </div>
            <button disabled={loading} type="submit" className="auth-button">
              {loading ? 'Signing In...' : <><LogIn size={20} /> Sign In</>}
            </button>
          </form>
        ) : step === 'forgot' ? (
          <form onSubmit={handleForgotOTP} className="auth-form animate-fade-in">
            <div className="form-group">
              <label>Enter your Email Address</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <button disabled={loading} type="submit" className="auth-button">
              {loading ? 'Sending OTP...' : <><Key size={20} /> Send OTP</>}
            </button>
            <button type="button" className="btn btn-secondary" style={{marginTop:'10px', width:'100%'}} onClick={() => setStep('login')}>Back to Login</button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="auth-form animate-fade-in">
            <div className="form-group">
              <label>Enter OTP Code</label>
              <input type="text" required value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="123456" />
              <small style={{color: '#64748b'}}>Hint: use 123456</small>
            </div>
            <div className="form-group">
              <label>New Password</label>
              <input type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" />
            </div>
            <button disabled={loading} type="submit" className="auth-button">
              {loading ? 'Resetting...' : <><CheckCircle size={20} /> Confirm New Password</>}
            </button>
            <button type="button" className="btn btn-secondary" style={{marginTop:'10px', width:'100%'}} onClick={() => setStep('login')}>Cancel</button>
          </form>
        )}
        
        <div className="auth-footer">
          Need an account? <Link to="/signup">Sign Up</Link>
        </div>
      </div>
    </div>
  );
}
