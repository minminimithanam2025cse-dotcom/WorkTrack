import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Lock,
  Mail,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import CloudBackground from '../../components/CloudBackground';
import { getRoleDashboardPath, useAuth } from '../../context/AuthContext';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: true
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotInfo, setShowForgotInfo] = useState(false);
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const registeredNotice = location.state?.registeredMessage || '';

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({ x, y });
  };

  const handleMouseLeave = () => {
    setParallax({ x: 0, y: 0 });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) setApiError('');
  };

  const validate = () => {
    const errors = {};
    const trimmedEmail = formData.email.trim();

    if (!trimmedEmail) {
      errors.email = 'Please enter your email address';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      errors.password = 'Please enter your password';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must contain at least 8 characters';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const result = await login({
        email: formData.email.trim(),
        password: formData.password,
        rememberMe: formData.rememberMe
      });
      const targetPath = getRoleDashboardPath(result.user?.role);
      navigate(targetPath, { replace: true });
    } catch (err) {
      setApiError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <CloudBackground />

      <main className="auth-shell">
        {/* Left: 3D Floating Spheres & Abstract Workspace Showcase */}
        <section
          className="auth-visual-panel auth-visual-panel--login"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          aria-label="WorkTrack 3D Workspace Illustration"
        >
          <div className="brand-pill">
            <span className="brand-logo-mark">W</span>
            <span className="brand-name">WorkTrack</span>
          </div>

          <div className="illustration-stage">
            {/* Coral 3D Sphere */}
            <div
              className="parallax-layer"
              style={{
                top: '14px',
                left: '20px',
                transform: `translate3d(${parallax.x * 24}px, ${parallax.y * 20}px, 0) rotate(${parallax.x * 8}deg)`
              }}
            >
              <div className="sphere-3d sphere-3d--coral illustration-object" />
            </div>

            {/* Lavender 3D Sphere */}
            <div
              className="parallax-layer"
              style={{
                top: '28px',
                right: '26px',
                transform: `translate3d(${parallax.x * -18}px, ${parallax.y * 16}px, 0) rotate(${parallax.y * -8}deg)`
              }}
            >
              <div className="sphere-3d sphere-3d--lavender illustration-object" />
            </div>

            {/* Aqua 3D Sphere */}
            <div
              className="parallax-layer"
              style={{
                bottom: '16px',
                left: '44px',
                transform: `translate3d(${parallax.x * 28}px, ${parallax.y * -22}px, 0)`
              }}
            >
              <div className="sphere-3d sphere-3d--aqua illustration-object" />
            </div>

            {/* Central 3D Abstract Workspace Card */}
            <div
              className="parallax-layer"
              style={{
                transform: `translate3d(${parallax.x * 12}px, ${parallax.y * 10}px, 0) rotateY(${parallax.x * 6}deg) rotateX(${parallax.y * -6}deg)`
              }}
            >
              <div className="workspace-3d-card illustration-object">
                <div className="workspace-card-top">
                  <div className="workspace-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="workspace-pill-tag">Live Sync</span>
                </div>

                <div className="workspace-bars">
                  <div className="workspace-bar" />
                  <div className="workspace-bar" />
                  <div className="workspace-bar" />
                  <div className="workspace-bar" />
                </div>

                <div className="workspace-mini-row">
                  <div className="workspace-mini-chip">Tasks Tracked</div>
                  <div className="workspace-mini-chip workspace-mini-chip--mint">On Time</div>
                </div>
              </div>
            </div>

            {/* Floating Stat Chips */}
            <div
              className="parallax-layer"
              style={{
                top: '56px',
                right: '6px',
                transform: `translate3d(${parallax.x * -24}px, ${parallax.y * -14}px, 0)`
              }}
            >
              <div className="floating-stat-chip illustration-object">
                <span className="chip-icon-dot">
                  <TrendingUp size={15} />
                </span>
                <span>Smart Productivity</span>
              </div>
            </div>

            <div
              className="parallax-layer"
              style={{
                bottom: '20px',
                right: '14px',
                transform: `translate3d(${parallax.x * 20}px, ${parallax.y * 18}px, 0)`
              }}
            >
              <div className="floating-stat-chip illustration-object">
                <span className="chip-icon-dot chip-icon-dot--mint">
                  <CheckCircle2 size={15} />
                </span>
                <span>Role-Based Portals</span>
              </div>
            </div>
          </div>

          <div className="visual-copy">
            <h2>Workforce clarity, floating in calm pastel flow.</h2>
            <p>
              Sign in to access your Admin, Manager, or Employee workspace with attendance,
              task progress, and leave tracking in one place.
            </p>
            <div className="visual-highlights">
              <span className="highlight-pill">JWT Secured</span>
              <span className="highlight-pill">Attendance &amp; Leaves</span>
              <span className="highlight-pill">Task Tracking</span>
            </div>
          </div>
        </section>

        {/* Right: Glassmorphism Login Form */}
        <section className="auth-form-panel">
          <div className="auth-header">
            <span className="auth-eyebrow">
              <Sparkles size={14} />
              Welcome back to WorkTrack
            </span>
            <h1>Sign in to your workspace</h1>
            <p>Enter your registered email and password to continue.</p>
          </div>

          {registeredNotice && (
            <div className="auth-alert auth-alert--success" role="status">
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{registeredNotice}</span>
            </div>
          )}

          {apiError && (
            <div className="auth-alert auth-alert--error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{apiError}</span>
            </div>
          )}

          {showForgotInfo && (
            <div className="auth-alert auth-alert--info" role="status">
              <Info size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>
                Self-service password reset is not enabled on this server yet. Please contact your
                WorkTrack Admin to reset your account credentials.
              </span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="login-email">Email Address</label>
              <div className={`input-wrapper ${fieldErrors.email ? 'input-wrapper--error' : ''}`}>
                <span className="input-icon">
                  <Mail size={18} />
                </span>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
              {fieldErrors.email && <span className="field-error-text">{fieldErrors.email}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="login-password">Password</label>
              <div className={`input-wrapper ${fieldErrors.password ? 'input-wrapper--error' : ''}`}>
                <span className="input-icon">
                  <Lock size={18} />
                </span>
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {fieldErrors.password && (
                <span className="field-error-text">{fieldErrors.password}</span>
              )}
            </div>

            <div className="form-options-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                className="text-action-btn"
                onClick={() => setShowForgotInfo((prev) => !prev)}
              >
                Forgot password?
              </button>
            </div>

            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              <span>{isSubmitting ? 'Signing in...' : 'Sign In to WorkTrack'}</span>
              <span className="arrow-icon">
                <ArrowRight size={18} />
              </span>
            </button>
          </form>

          <div className="auth-footer">
            <span>New employee joining the team?</span>
            <Link to="/register" className="arrow-button">
              <span>Create Employee Account</span>
              <span className="arrow-icon">
                <ArrowRight size={15} />
              </span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Login;
