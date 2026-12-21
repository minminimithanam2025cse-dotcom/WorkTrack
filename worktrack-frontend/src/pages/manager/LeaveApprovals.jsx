import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CalendarOff, Check, CheckCircle2, X } from 'lucide-react';
import GlassCard from '../../components/GlassCard';
import SearchBar from '../../components/SearchBar';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import { getTeamLeaves, reviewTeamLeave } from '../../services/managerService';

function LeaveApprovals() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [statusFilter, setStatusFilter] = useState('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewAction, setReviewAction] = useState('approved');
  const [reviewComment, setReviewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadLeaves = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await getTeamLeaves();
      setLeaves(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load team leave requests');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeaves();
  }, [loadLeaves]);

  const filteredLeaves = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leaves.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (q) {
        const hay = `${item.employee?.name || ''} ${item.leaveType} ${item.reason || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leaves, statusFilter, searchQuery]);

  const openReview = (leave, action) => {
    setReviewTarget(leave);
    setReviewAction(action);
    setReviewComment(leave.reviewComment || '');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;

    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await reviewTeamLeave(reviewTarget._id, {
        status: reviewAction,
        reviewComment: reviewComment.trim()
      });
      setSuccessMsg(res?.message || `Leave ${reviewAction} successfully!`);
      setReviewTarget(null);
      await loadLeaves();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit leave review');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'employee',
      label: 'Employee',
      render: (r) => (
        <div>
          <strong>{r.employee?.name || 'Employee'}</strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--color-navy-muted)' }}>
            {r.employee?.employeeId || r.employee?.email || ''}
          </div>
        </div>
      )
    },
    {
      key: 'leaveType',
      label: 'Type',
      render: (r) => <span className="status-badge status-badge--general">{r.leaveType}</span>
    },
    {
      key: 'dates',
      label: 'Period',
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
      key: 'actions',
      label: 'Decision',
      render: (r) => (
        <div className="table-actions">
          <button
            type="button"
            className="wt-soft-icon-btn"
            title="Approve leave"
            onClick={() => openReview(r, 'approved')}
          >
            <Check size={15} />
          </button>
          <button
            type="button"
            className="wt-soft-icon-btn wt-soft-icon-btn--danger"
            title="Reject leave"
            onClick={() => openReview(r, 'rejected')}
          >
            <X size={15} />
          </button>
        </div>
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
            Team Time-Off Decisions
          </span>
          <h1>Leave Approvals</h1>
          <p>
            Review leave requests submitted by your team members and approve or reject them with
            automatic employee notifications.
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
              right: 22,
              transform: `translate3d(${parallax.x * -20}px, ${parallax.y * 16}px, 0)`
            }}
          >
            <div className="sphere-3d sphere-3d--mint illustration-object" style={{ width: 52, height: 52 }} />
          </div>
          <div
            className="parallax-layer"
            style={{
              transform: `translate3d(${parallax.x * 12}px, ${parallax.y * 10}px, 0)`
            }}
          >
            <div className="collab-3d-card illustration-object" style={{ width: 245 }}>
              <div className="collab-task-item">
                <span>Pending Requests</span>
                <span className="collab-status-pill collab-status-pill--peach">
                  {leaves.filter((l) => l.status === 'pending').length}
                </span>
              </div>
              <div className="collab-task-item">
                <span>Approved Requests</span>
                <span className="collab-status-pill collab-status-pill--mint">
                  {leaves.filter((l) => l.status === 'approved').length}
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

      <GlassCard>
        <div className="notif-toolbar" style={{ marginBottom: 18 }}>
          <div className="notif-filter-pills">
            {['pending', 'approved', 'rejected', 'all'].map((st) => (
              <button
                key={st}
                type="button"
                className={`filter-pill-btn ${statusFilter === st ? 'filter-pill-btn--active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st.charAt(0).toUpperCase() + st.slice(1)}
              </button>
            ))}
          </div>

          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search employee or reason..."
          />
        </div>

        {loading ? (
          <p style={{ fontWeight: 600 }}>Loading team leaves...</p>
        ) : (
          <DataTable
            columns={columns}
            data={filteredLeaves}
            emptyMessage="No leave requests found for this filter."
          />
        )}
      </GlassCard>

      <Modal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={`${reviewAction === 'approved' ? 'Approve' : 'Reject'} Leave Request`}
        subtitle={
          reviewTarget
            ? `${reviewTarget.employee?.name || 'Employee'} — ${reviewTarget.totalDays} day(s)`
            : ''
        }
      >
        <form className="auth-form" onSubmit={handleReviewSubmit}>
          <div className="form-field">
            <label>Review Comment</label>
            <textarea
              className="wt-textarea"
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Add an optional comment..."
            />
          </div>

          <button type="submit" className="btn-primary" disabled={submitting}>
            <span>
              {submitting
                ? 'Submitting...'
                : reviewAction === 'approved'
                  ? 'Approve Leave'
                  : 'Reject Leave'}
            </span>
          </button>
        </form>
      </Modal>
    </>
  );
}

export default LeaveApprovals;
