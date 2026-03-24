import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock auth persistence
    const savedUser = localStorage.getItem('resumeNowUser');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const signup = async (email, password) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Check if user already registered
    const users = JSON.parse(localStorage.getItem('resumeNow_Users') || '{}');
    if (users[email]) {
      throw new Error('Email already registered');
    }

    const user = { uid: 'user_' + Date.now(), email, password };
    users[email] = user;
    localStorage.setItem('resumeNow_Users', JSON.stringify(users));

    // Sign them in
    localStorage.setItem('resumeNowUser', JSON.stringify({ uid: user.uid, email: user.email }));
    setCurrentUser({ uid: user.uid, email: user.email });
    return user;
  };

  const login = async (email, password) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Verify against mock registry
    const users = JSON.parse(localStorage.getItem('resumeNow_Users') || '{}');
    const existingUser = users[email];

    if (!existingUser) {
      throw new Error('Account not found. Please sign up first.');
    }

    if (existingUser.password !== password) {
      throw new Error('Incorrect password.');
    }

    const sessionUser = { uid: existingUser.uid, email: existingUser.email };
    localStorage.setItem('resumeNowUser', JSON.stringify(sessionUser));
    setCurrentUser(sessionUser);
    return sessionUser;
  };

  const logout = async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    localStorage.removeItem('resumeNowUser');
    setCurrentUser(null);
  };

  const loginWithGoogle = async () => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const sessionUser = { uid: 'user_google_' + Date.now(), email: 'google.account@example.com' };
    localStorage.setItem('resumeNowUser', JSON.stringify(sessionUser));
    setCurrentUser(sessionUser);
    return sessionUser;
  };

  const sendEmailOTP = async (email, otpCode) => {
    try {
      // Real EmailJS integration
      const serviceId = 'YOUR_SERVICE_ID';
      const templateId = 'YOUR_TEMPLATE_ID';
      const publicKey = 'YOUR_PUBLIC_KEY';
      
      if (serviceId === 'YOUR_SERVICE_ID') {
        console.warn('EmailJS keys are missing. Skipping actual email delivery.');
        return false;
      }

      await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
           service_id: serviceId,
           template_id: templateId,
           user_id: publicKey,
           template_params: { to_email: email, otp: otpCode }
        })
      });
      return true;
    } catch (err) {
      console.error('Failed to send email:', err);
      return false;
    }
  };

  const value = {
    currentUser,
    signup,
    login,
    logout,
    loginWithGoogle,
    sendEmailOTP
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
