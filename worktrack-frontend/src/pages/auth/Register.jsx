import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
  Users
} from 'lucide-react';
import CloudBackground from '../../components/CloudBackground';
import { useAuth } from '../../context/AuthContext';

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [apiError, setApiError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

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
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedPhone = formData.phone.trim();

    if (!trimmedName) {
      errors.name = 'Please enter your full name';
    } else if (trimmedName.length < 3 || trimmedName.length > 30) {
      errors.name = 'Name must be between 3 and 30 characters';
    }

    if (!trimmedEmail) {
      errors.email = 'Please enter your email address';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!trimmedPhone) {
      errors.phone = 'Please enter your mobile number';
    } else if (!/^[0-9+\-\s]{7,15}$/.test(trimmedPhone)) {
      errors.phone = 'Please enter a valid mobile number';
    }

    if (!formData.password) {
      errors.password = 'Please enter a password';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must contain at least 8 characters';
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (formData.confirmPassword !== formData.password) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.acceptTerms) {
      errors.acceptTerms = 'Please accept the workspace terms to continue';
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
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password
      });

      navigate('/login', {
        replace: true,
        state: {
          registeredMessage: 'Employee account created successfully! Please sign in with your credentials.'
        }
      });
    } catch (err) {
      setApiError(err.message || 'Registration failed. Please verify your details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <CloudBackground />

      <main className="auth-shell auth-shell--register">
        {/* Left: Glassmorphism Employee Register Form */}
        <section className="auth-form-panel">
          <div className="auth-header">
            <span className="auth-eyebrow">
              <ShieldCheck size={14} />
              Employee Onboarding Portal
            </span>
            <h1>Create your employee account</h1>
            <p>
              Public signup registers Employee accounts only. Admin and Manager accounts are
              provisioned by organization administrators.
            </p>
          </div>

          {apiError && (
            <div className="auth-alert auth-alert--error" role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{apiError}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="register-name">Full Name</label>
              <div className={`input-wrapper ${fieldErrors.name ? 'input-wrapper--error' : ''}`}>
                <span className="input-icon">
                  <User size={18} />
                </span>
                <input
                  id="register-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>
              {fieldErrors.name && <span className="field-error-text">{fieldErrors.name}</span>}
            </div>

            <div className="form-row-2">
              <div className="form-field">
                <label htmlFor="register-email">Work Email</label>
                <div className={`input-wrapper ${fieldErrors.email ? 'input-wrapper--error' : ''}`}>
                  <span className="input-icon">
                    <Mail size={18} />
                  </span>
                  <input
                    id="register-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@company.com"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
                {fieldErrors.email && <span className="field-error-text">{fieldErrors.email}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="register-phone">Mobile Number</label>
                <div className={`input-wrapper ${fieldErrors.phone ? 'input-wrapper--error' : ''}`}>
                  <span className="input-icon">
                    <Phone size={18} />
                  </span>
                  <input
                    id="register-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="e.g. 9876543210"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
                {fieldErrors.phone && <span className="field-error-text">{fieldErrors.phone}</span>}
              </div>
            </div>

            <div className="form-row-2">
              <div className="form-field">
                <label htmlFor="register-password">Password</label>
                <div
                  className={`input-wrapper ${fieldErrors.password ? 'input-wrapper--error' : ''}`}
                >
                  <span className="input-icon">
                    <Lock size={18} />
                  </span>
                  <input
                    id="register-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Min 8 characters"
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

              <div className="form-field">
                <label htmlFor="register-confirm">Confirm Password</label>
                <div
                  className={`input-wrapper ${
                    fieldErrors.confirmPassword ? 'input-wrapper--error' : ''
                  }`}
                >
                  <span className="input-icon">
                    <Lock size={18} />
                  </span>
                  <input
                    id="register-confirm"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Re-enter password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <span className="field-error-text">{fieldErrors.confirmPassword}</span>
                )}
              </div>
            </div>

            <div className="form-field">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={formData.acceptTerms}
                  onChange={handleChange}
                />
                <span>I agree to WorkTrack workspace usage policies and privacy guidelines.</span>
              </label>
              {fieldErrors.acceptTerms && (
                <span className="field-error-text">{fieldErrors.acceptTerms}</span>
              )}
            </div>

            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              <span>{isSubmitting ? 'Creating account...' : 'Register as Employee'}</span>
              <span className="arrow-icon">
                <ArrowRight size={18} />
              </span>
            </button>
          </form>

          <div className="auth-footer">
            <span>Already have a WorkTrack account?</span>
            <Link to="/login" className="arrow-button">
              <span>Back to Sign In</span>
              <span className="arrow-icon">
                <ArrowRight size={15} />
              </span>
            </Link>
          </div>
        </section>

        {/* Right: 3D People & Team Collaboration Illustration */}
        <section
          className="auth-visual-panel auth-visual-panel--register"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          aria-label="WorkTrack 3D Team Collaboration Illustration"
        >
          <div className="brand-pill">
            <span className="brand-logo-mark">W</span>
            <span className="brand-name">WorkTrack Teams</span>
          </div>

          <div className="illustration-stage">
            {/* Mint 3D Sphere */}
            <div
              className="parallax-layer"
              style={{
                top: '18px',
                left: '26px',
                transform: `translate3d(${parallax.x * -22}px, ${parallax.y * 18}px, 0)`
              }}
            >
              <div className="sphere-3d sphere-3d--mint illustration-object" />
            </div>

            {/* Coral 3D Sphere */}
            <div
              className="parallax-layer"
              style={{
                bottom: '22px',
                right: '24px',
                transform: `translate3d(${parallax.x * 24}px, ${parallax.y * -18}px, 0)`
              }}
            >
              <div className="sphere-3d sphere-3d--coral illustration-object" />
            </div>

            {/* Aqua 3D Sphere */}
            <div
              className="parallax-layer"
              style={{
                top: '28px',
                right: '36px',
                transform: `translate3d(${parallax.x * 16}px, ${parallax.y * 20}px, 0)`
              }}
            >
              <div className="sphere-3d sphere-3d--aqua illustration-object" />
            </div>

            {/* Central 3D Collaboration Card */}
            <div
              className="parallax-layer"
              style={{
                transform: `translate3d(${parallax.x * 14}px, ${parallax.y * 12}px, 0) rotateY(${parallax.x * 6}deg) rotateX(${parallax.y * -6}deg)`
              }}
            >
              <div className="collab-3d-card illustration-object">
                <div className="collab-avatars">
                  <div className="collab-avatar-3d collab-avatar-3d--1">AK</div>
                  <div className="collab-avatar-3d collab-avatar-3d--2">MR</div>
                  <div className="collab-avatar-3d collab-avatar-3d--3">SP</div>
                </div>

                <div className="collab-task-item">
                  <span>Daily Check-In</span>
                  <span className="collab-status-pill collab-status-pill--mint">Checked In</span>
                </div>
                <div className="collab-task-item">
                  <span>Sprint Deliverables</span>
                  <span className="collab-status-pill collab-status-pill--peach">In Progress</span>
                </div>
                <div className="collab-task-item">
                  <span>Leave Balance</span>
                  <span className="collab-status-pill collab-status-pill--mint">Synced</span>
                </div>
              </div>
            </div>

            {/* Floating Collaboration Chip */}
            <div
              className="parallax-layer"
              style={{
                bottom: '24px',
                left: '14px',
                transform: `translate3d(${parallax.x * -24}px, ${parallax.y * -14}px, 0)`
              }}
            >
              <div className="floating-stat-chip illustration-object">
                <span className="chip-icon-dot chip-icon-dot--mint">
                  <Users size={15} />
                </span>
                <span>Seamless Team Flow</span>
              </div>
            </div>

            <div
              className="parallax-layer"
              style={{
                top: '68px',
                left: '14px',
                transform: `translate3d(${parallax.x * 20}px, ${parallax.y * -16}px, 0)`
              }}
            >
              <div className="floating-stat-chip illustration-object">
                <span className="chip-icon-dot">
                  <CheckCircle2 size={15} />
                </span>
                <span>Employee Role Ready</span>
              </div>
            </div>
          </div>

          <div className="visual-copy">
            <h2>Collaborate, track progress, and grow together.</h2>
            <p>
              Join your organization on WorkTrack to manage daily check-ins, assigned tasks,
              and leave requests effortlessly.
            </p>
            <div className="visual-highlights">
              <span className="highlight-pill">Instant Onboarding</span>
              <span className="highlight-pill">My Tasks &amp; Attendance</span>
              <span className="highlight-pill">Leave Requests</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Register;
