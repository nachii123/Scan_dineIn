import React, { useState } from 'react';
import '../styles/LoginScreen.css';
import { useAuth } from '../context/AuthContext';
import { login, sendOtp, verifyOtp } from '../services/authService';

function LoginScreen({ theme, onNavigateToRegister, onLoginSuccess }) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState('otp');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const { login: authenticateUser } = useAuth();

  const handlePhoneChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length <= 10) {
      setPhoneNumber(value);
    }
  };

  const handleSendOTP = async () => {
    if (phoneNumber.length !== 10) return;
    setLoading(true);
    setError('');
    try {
      await sendOtp(phoneNumber);
      setOtpSent(true);
    } catch (err) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (otp.length !== 6) return;
    setLoading(true);
    setError('');
    try {
      const response = await verifyOtp(phoneNumber, otp, name);
      authenticateUser(response);
      onLoginSuccess();
    } catch (err) {
      setError(err.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    if (email && password) {
      setLoading(true);
      setError('');
      try {
        const response = await login(email, password);
        authenticateUser(response);
        onLoginSuccess();
      } catch (err) {
        setError(err.message || 'Login failed. Please check your credentials.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleGoogleLogin = () => {
    alert('Google login functionality would be integrated here');
  };

  return (
    <div className={`login-container ${theme}-mode`}>
      <div className="background-blur"></div>

      <div className="login-scroll-area">
        <div className="login-content">
          <div className="logo-section">
            <div className="logo">🍽️</div>
            <h1 className="app-name">ScanDine</h1>
            <p className="tagline">Elevate Your Dining Experience</p>
          </div>

          <div className="welcome-banner">
            <div className="offer-icon">🎁</div>
            <div className="offer-content">
              <h3 className="offer-title">WELCOME OFFER</h3>
              <p className="offer-description">Get 10% off on your first order</p>
            </div>
          </div>

          <div className="login-form">
            <div className="login-tabs">
              <button
                className={`tab ${activeTab === 'otp' ? 'active' : ''}`}
                onClick={() => setActiveTab('otp')}
              >
                OTP Login
              </button>
              <button
                className={`tab ${activeTab === 'password' ? 'active' : ''}`}
                onClick={() => setActiveTab('password')}
              >
                Password
              </button>
            </div>

            {activeTab === 'otp' && (
              <div className="tab-content">
                {error && <div className="login-error-banner">{error}</div>}
                {!otpSent ? (
                  <>
                    <label htmlFor="phone" className="form-label">MOBILE NUMBER</label>
                    <div className="phone-input-wrapper">
                      <span className="country-code">+91</span>
                      <input
                        id="phone"
                        type="tel"
                        placeholder="Enter phone number"
                        value={phoneNumber}
                        onChange={handlePhoneChange}
                        maxLength="10"
                        className="phone-input"
                        inputMode="numeric"
                      />
                    </div>
                    <button
                      className="send-otp-btn"
                      onClick={handleSendOTP}
                      disabled={phoneNumber.length !== 10 || loading}
                    >
                      {loading ? 'Sending...' : 'Send OTP'}
                    </button>
                  </>
                ) : (
                  <>
                    <p className="otp-sent-message">OTP sent to +91 {phoneNumber}</p>
                    <label htmlFor="name" className="form-label">YOUR NAME</label>
                    <input
                      id="name"
                      type="text"
                      placeholder="Enter your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="form-input"
                    />
                    <label htmlFor="otp" className="form-label">ENTER OTP</label>
                    <input
                      id="otp"
                      type="text"
                      placeholder="000000"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      maxLength="6"
                      className="form-input otp-input"
                      inputMode="numeric"
                    />
                    <button
                      className="send-otp-btn"
                      onClick={handleVerifyOTP}
                      disabled={otp.length !== 6 || loading}
                    >
                      {loading ? 'Verifying...' : 'Verify OTP'}
                    </button>
                    <button
                      className="resend-otp-btn"
                      onClick={() => {
                        setOtpSent(false);
                        setOtp('');
                        setName('');
                        setError('');
                      }}
                    >
                      Resend OTP
                    </button>
                  </>
                )}
              </div>
            )}

            {activeTab === 'password' && (
              <div className="tab-content">
                {error && <div className="login-error-banner">{error}</div>}
                <label htmlFor="email" className="form-label">EMAIL OR MOBILE</label>
                <input
                  id="email"
                  type="email"
                  placeholder="Enter email or mobile number"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="form-input"
                  inputMode="email"
                />
                <label htmlFor="password" className="form-label">PASSWORD</label>
                <div className="password-input-wrapper">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="form-input"
                  />
                  <button
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
                <a href="#forgot" className="forgot-password">Forgot password?</a>
                <button
                  className="login-btn"
                  onClick={handleEmailLogin}
                  disabled={!email || !password || loading}
                >
                  {loading ? 'Signing In...' : 'Sign In'}
                </button>
              </div>
            )}

            <div className="divider">
              <span>OR CONTINUE WITH</span>
            </div>

            <button className="google-login-btn" onClick={handleGoogleLogin}>
              <svg className="google-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
            </button>

            <p className="signup-text">
              Don't have an account? <button type="button" onClick={onNavigateToRegister} className="link-button">Sign Up</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginScreen;
