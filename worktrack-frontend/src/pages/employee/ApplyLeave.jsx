import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowRight, CalendarOff, CheckCircle2, Info, Trash2 } from 'lucide-react';
import GlassCard from '../../components/GlassCard';
import DataTable from '../../components/DataTable';
import { getMyLeaves } from '../../services/employeeService';
import { applyLeave, deleteLeave } from '../../services/leaveService';

function ApplyLeave() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const [formData, setFormData] = useState(() => {
    const today = new Date().toISOString().split('T')[0];
    return {
      leaveType: 'casual',
      fromDate: today,
      toDate: today,
      reason: ''
    };
  });

  const loadLeaves = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await getMyLeaves();
      setLeaves(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load leave applications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeaves();
  }, [loadLeaves]);

  const previewDays = useMemo(() => {
    if (!formData.fromDate || !formData.toDate) return 0;
    const start = new Date(formData.fromDate);
    const end = new Date(formData.toDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return 0;
    return Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;
  }, [formData.fromDate, formData.toDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!formData.fromDate || !formData.toDate) {
      return setErrorMsg('Please select start and end dates');
    }
    if (new Date(formData.toDate) < new Date(formData.fromDate)) {
      return setErrorMsg('End date cannot be earlier than start date');
    }
    if (formData.reason.trim().length < 5) {
      return setErrorMsg('Reason must contain at least 5 characters');
    }

    setSubmitting(true);
    try {
      const res = await applyLeave({
        leaveType: formData.leaveType,
        fromDate: formData.fromDate,
        toDate: formData.toDate,
        reason: formData.reason.trim()
      });
      setSuccessMsg(res?.message || 'Leave application submitted!');
      setFormData((prev) => ({ ...prev, reason: '' }));
      await loadLeaves();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit leave request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async (leaveId) => {
    if (!window.confirm('Withdraw this pending leave request?')) return;
    try {
      await deleteLeave(leaveId);
      await loadLeaves();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to withdraw leave');
    }
  };

  const columns = [
    {
      key: 'leaveType',
      label: 'Type',
      render: (r) => <span className="status-badge status-badge--general">{r.leaveType}</span>
    },
    {
      key: 'dates',
      label: 'Dates',
      render: (r) =>
        `${new Date(r.fromDate).toLocaleDateString()} - ${new Date(r.toDate).toLocaleDateString()} (${r.totalDays}d)`
    },
    { key: 'reason', label: 'Reason' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <span className={`status-badge status-badge--${r.status}`}>{r.status}</span>
    },
    {
      key: 'reviewComment',
      label: 'Review Note',
      render: (r) => r.reviewComment || (r.reviewedBy?.name ? `Reviewed by ${r.reviewedBy.name}` : '-')
    },
    {
      key: 'actions',
      label: 'Withdraw',
      render: (r) =>
        r.status === 'pending' ? (
          <button
            type="button"
            className="wt-soft-icon-btn wt-soft-icon-btn--danger"
            title="Withdraw pending leave"
            onClick={() => handleWithdraw(r._id)}
          >
            <Trash2 size={15} />
          </button>
        ) : (
          '-'
        )
    }
  ];

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setParallax({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2
    });
  };

  return (
    <>
      <section className="wt-page-hero">
        <div className="wt-page-hero-copy">
          <span className="auth-eyebrow">
            <CalendarOff size={14} />
            Time-Off Portal
          </span>
          <h1>Apply for Leave</h1>
          <p>
            Submit casual, sick, earned, or emergency leave requests and track approval status
            from your manager or administrator.
          </p>
        </div>

        <div
          className="wt-hero-3d-stage"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setParallax({ x: 0, y: 0 })}
        >
          <div
            className="parallax-layer"
            style={{
              top: 16,
              left: 20,
              transform: `translate3d(${parallax.x * 20}px, ${parallax.y * 16}px, 0)`
            }}
          >
            <div className="sphere-3d sphere-3d--aqua illustration-object" style={{ width: 52, height: 52 }} />
          </div>
          <div
            className="parallax-layer"
            style={{
              transform: `translate3d(${parallax.x * 12}px, ${parallax.y * 10}px, 0)`
            }}
          >
            <div className="collab-3d-card illustration-object" style={{ width: 245 }}>
              <div className="collab-task-item">
                <span>Approved Leaves</span>
                <span className="collab-status-pill collab-status-pill--mint">
                  {leaves.filter((l) => l.status === 'approved').length}
                </span>
              </div>
              <div className="collab-task-item">
                <span>Pending</span>
                <span className="collab-status-pill collab-status-pill--peach">
                  {leaves.filter((l) => l.status === 'pending').length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {errorMsg && (
        <div className="auth-alert auth-alert--error">
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="auth-alert auth-alert--success">
          <CheckCircle2 size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="profile-grid">
        <GlassCard tint="peach">
          <h2 style={{ fontSize: '1.22rem', fontWeight: 800, marginBottom: 12 }}>
            New Leave Request
          </h2>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label>Leave Type</label>
              <select
                className="wt-select"
                value={formData.leaveType}
                onChange={(e) => setFormData((p) => ({ ...p, leaveType: e.target.value }))}
              >
                <option value="casual">Casual Leave</option>
                <option value="sick">Sick Leave</option>
                <option value="earned">Earned Leave</option>
                <option value="emergency">Emergency Leave</option>
              </select>
            </div>

            <div className="form-row-2">
              <div className="form-field">
                <label>Start Date</label>
                <div className="input-wrapper">
                  <input
                    type="date"
                    style={{ paddingLeft: 14 }}
                    value={formData.fromDate}
                    onChange={(e) => setFormData((p) => ({ ...p, fromDate: e.target.value }))}
                  />
                </div>
              </div>
              <div className="form-field">
                <label>End Date</label>
                <div className="input-wrapper">
                  <input
                    type="date"
                    style={{ paddingLeft: 14 }}
                    value={formData.toDate}
                    onChange={(e) => setFormData((p) => ({ ...p, toDate: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <div className="collab-task-item">
              <span>Calculated Leave Duration</span>
              <strong>{previewDays} day(s)</strong>
            </div>

            <div className="form-field">
              <label>Reason</label>
              <textarea
                className="wt-textarea"
                rows={3}
                value={formData.reason}
                onChange={(e) => setFormData((p) => ({ ...p, reason: e.target.value }))}
                placeholder="Explain the reason for your leave (min 5 characters)..."
              />
            </div>

            <button type="submit" className="btn-primary" disabled={submitting}>
              <span>{submitting ? 'Submitting...' : 'Submit Leave Request'}</span>
              <span className="arrow-icon">
                <ArrowRight size={17} />
              </span>
            </button>
          </form>

          <div className="auth-alert auth-alert--info" style={{ marginTop: 16, marginBottom: 0 }}>
            <Info size={18} style={{ flexShrink: 0 }} />
            <span>
              The current backend tracks applied, pending, approved, and rejected leave history
              without a fixed annual leave quota balance.
            </span>
          </div>
        </GlassCard>

        <GlassCard tint="lavender">
          <h2 style={{ fontSize: '1.22rem', fontWeight: 800, marginBottom: 14 }}>
            Previous Leave Applications ({leaves.length})
          </h2>
          {loading ? (
            <p style={{ fontWeight: 600 }}>Loading your leave history...</p>
          ) : (
            <DataTable
              columns={columns}
              data={leaves}
              emptyMessage="You have not applied for any leaves yet."
            />
          )}
        </GlassCard>
      </div>
    </>
  );
}

export default ApplyLeave;
