import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CheckCircle2,
  Info,
  Mail,
  Phone,
  Save,
  User
} from 'lucide-react';
import GlassCard from '../../components/GlassCard';
import { getMyProfile, updateUserById } from '../../services/userService';
import { getRoleDashboardPath, useAuth } from '../../context/AuthContext';

function Profile() {
  const { user, updateUserState } = useAuth();

  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let isMounted = true;
    async function loadProfile() {
      try {
        const data = await getMyProfile();
        if (!isMounted) return;
        setProfile(data);
        setFormData({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || ''
        });
      } catch (err) {
        if (isMounted) setErrorMsg(err.message || 'Unable to load profile');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadProfile();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({ x, y });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    if (errorMsg) setErrorMsg('');
    if (successMsg) setSuccessMsg('');
  };

  const validate = () => {
    const errors = {};
    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedPhone = formData.phone.trim();

    if (!trimmedName || trimmedName.length < 3 || trimmedName.length > 30) {
      errors.name = 'Name must be between 3 and 30 characters';
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!trimmedPhone || !/^[0-9+\-\s]{7,15}$/.test(trimmedPhone)) {
      errors.phone = 'Please enter a valid mobile number';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!validate()) return;

    const targetId = profile?._id || user?.id;
    if (!targetId) return;

    setSaving(true);
    try {
      const response = await updateUserById(targetId, {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim()
      });
      const updated = response?.data || response;
      setProfile(updated);
      updateUserState(updated);
      setSuccessMsg(response?.message || 'Profile updated successfully!');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const initials = (profile?.name || user?.name || 'WT')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <>
      {/* Hero with 3D User Workspace Illustration */}
      <section className="wt-page-hero">
        <div className="wt-page-hero-copy">
          <span className="auth-eyebrow">
            <BadgeCheck size={14} />
            Personal Workspace Identity
          </span>
          <h1>My Profile &amp; Account Details</h1>
          <p>
            Manage your contact details and inspect your organization role, reporting manager,
            and assigned department synced directly from WorkTrack.
          </p>
          <div className="wt-hero-actions">
            <Link to={getRoleDashboardPath(user?.role)} className="arrow-button">
              <span>Back to Dashboard</span>
              <span className="arrow-icon">
                <ArrowRight size={15} />
              </span>
            </Link>
          </div>
        </div>

        <div
          className="wt-hero-3d-stage"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setParallax({ x: 0, y: 0 })}
        >
          <div
            className="parallax-layer"
            style={{
              top: 14,
              left: 20,
              transform: `translate3d(${parallax.x * 20}px, ${parallax.y * 16}px, 0)`
            }}
          >
            <div className="sphere-3d sphere-3d--coral illustration-object" style={{ width: 52, height: 52 }} />
          </div>

          <div
            className="parallax-layer"
            style={{
              bottom: 14,
              right: 22,
              transform: `translate3d(${parallax.x * -22}px, ${parallax.y * -14}px, 0)`
            }}
          >
            <div className="sphere-3d sphere-3d--mint illustration-object" style={{ width: 56, height: 56 }} />
          </div>

          <div
            className="parallax-layer"
            style={{
              transform: `translate3d(${parallax.x * 12}px, ${parallax.y * 10}px, 0) rotateY(${parallax.x * 7}deg) rotateX(${parallax.y * -7}deg)`
            }}
          >
            <div className="profile-3d-id-card illustration-object">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div
                  className="collab-avatar-3d collab-avatar-3d--1"
                  style={{ width: 46, height: 46, marginLeft: 0 }}
                >
                  {initials}
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.96rem', color: 'var(--color-navy)' }}>
                    {profile?.name || user?.name || 'Loading...'}
                  </div>
                  <span className="status-badge status-badge--active">
                    {profile?.role || user?.role}
                  </span>
                </div>
              </div>
              <div className="collab-task-item">
                <span>Department</span>
                <strong>{profile?.department?.name || 'Unassigned'}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <GlassCard>
          <p style={{ fontWeight: 600 }}>Loading your profile details...</p>
        </GlassCard>
      ) : (
        <div className="profile-grid">
          {/* Edit Contact Form */}
          <GlassCard tint="peach">
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 6 }}>
              Update Contact Information
            </h2>
            <p style={{ fontSize: '0.88rem', marginBottom: 18 }}>
              Keep your name, email, and mobile number up to date.
            </p>

            {errorMsg && (
              <div className="auth-alert auth-alert--error" role="alert">
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="auth-alert auth-alert--success" role="status">
                <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
                <span>{successMsg}</span>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label htmlFor="profile-name">Full Name</label>
                <div className={`input-wrapper ${fieldErrors.name ? 'input-wrapper--error' : ''}`}>
                  <span className="input-icon">
                    <User size={18} />
                  </span>
                  <input
                    id="profile-name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                  />
                </div>
                {fieldErrors.name && <span className="field-error-text">{fieldErrors.name}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="profile-email">Email Address</label>
                <div className={`input-wrapper ${fieldErrors.email ? 'input-wrapper--error' : ''}`}>
                  <span className="input-icon">
                    <Mail size={18} />
                  </span>
                  <input
                    id="profile-email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@company.com"
                  />
                </div>
                {fieldErrors.email && <span className="field-error-text">{fieldErrors.email}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="profile-phone">Mobile Number</label>
                <div className={`input-wrapper ${fieldErrors.phone ? 'input-wrapper--error' : ''}`}>
                  <span className="input-icon">
                    <Phone size={18} />
                  </span>
                  <input
                    id="profile-phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Mobile number"
                  />
                </div>
                {fieldErrors.phone && <span className="field-error-text">{fieldErrors.phone}</span>}
              </div>

              <div>
                <button type="submit" className="btn-primary" disabled={saving}>
                  <Save size={17} />
                  <span>{saving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
                  <span className="arrow-icon">
                    <ArrowRight size={17} />
                  </span>
                </button>
              </div>
            </form>
          </GlassCard>

          {/* Organization & Role Read-Only Details */}
          <GlassCard tint="lavender">
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: 6 }}>
              Organization Assignment
            </h2>
            <p style={{ fontSize: '0.88rem' }}>
              WorkTrack role and department mappings assigned by your administrator.
            </p>

            <div className="profile-info-list">
              <div className="profile-info-tile">
                <span>Role</span>
                <strong style={{ textTransform: 'capitalize' }}>
                  <Briefcase size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                  {profile?.role || '-'}
                </strong>
              </div>

              <div className="profile-info-tile">
                <span>Employee ID</span>
                <strong>{profile?.employeeId || 'Not assigned'}</strong>
              </div>

              <div className="profile-info-tile">
                <span>Department</span>
                <strong>
                  <Building2 size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                  {profile?.department?.name || 'Unassigned'}
                </strong>
              </div>

              <div className="profile-info-tile">
                <span>Reporting Manager</span>
                <strong>{profile?.manager?.name || 'Not assigned'}</strong>
              </div>

              <div className="profile-info-tile">
                <span>Account Status</span>
                <span className={`status-badge status-badge--${profile?.status || 'active'}`}>
                  {profile?.status || 'active'}
                </span>
              </div>

              <div className="profile-info-tile">
                <span>Joined On</span>
                <strong>
                  {profile?.createdAt
                    ? new Date(profile.createdAt).toLocaleDateString()
                    : '-'}
                </strong>
              </div>
            </div>

            <div className="auth-alert auth-alert--info" style={{ marginTop: 18, marginBottom: 0 }}>
              <Info size={18} style={{ flexShrink: 0 }} />
              <span>
                Password changes and role/department reassignments are restricted by the backend
                and handled by Administrators.
              </span>
            </div>
          </GlassCard>
        </div>
      )}
    </>
  );
}

export default Profile;
