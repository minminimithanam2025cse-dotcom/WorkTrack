import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CalendarOff, Check, Trash2, X } from 'lucide-react';
import GlassCard from '../../components/GlassCard';
import SearchBar from '../../components/SearchBar';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import { deleteLeave, getLeaves, updateLeave } from '../../services/leaveService';

function Leaves() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewAction, setReviewAction] = useState('approved');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadLeaves = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await getLeaves();
      setLeaves(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load leave requests');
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
      if (typeFilter !== 'all' && item.leaveType !== typeFilter) return false;
      if (q) {
        const hay = `${item.employee?.name || ''} ${item.employee?.email || ''} ${item.reason || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [leaves, statusFilter, typeFilter, searchQuery]);

  const openReviewModal = (leave, action) => {
    setReviewTarget(leave);
    setReviewAction(action);
    setReviewComment(leave.reviewComment || '');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;

    setSubmittingReview(true);
    try {
      await updateLeave(reviewTarget._id, {
        status: reviewAction,
        reviewComment: reviewComment.trim()
      });
      setReviewTarget(null);
      await loadLeaves();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update leave status');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDelete = async (leave) => {
    if (!window.confirm('Delete this leave record?')) return;
    try {
      await deleteLeave(leave._id);
      await loadLeaves();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete leave');
    }
  };

  const columns = [
    {
      key: 'employee',
      label: 'Employee',
      render: (row) => (
        <div>
          <strong>{row.employee?.name || 'Employee'}</strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--color-navy-muted)' }}>
            {row.employee?.employeeId || row.employee?.email || ''}
          </div>
        </div>
      )
    },
    {
      key: 'leaveType',
      label: 'Type',
      render: (row) => (
        <span className="status-badge status-badge--general">{row.leaveType}</span>
      )
    },
    {
      key: 'dates',
      label: 'Dates',
      render: (row) =>
        `${new Date(row.fromDate).toLocaleDateString()} - ${new Date(row.toDate).toLocaleDateString()} (${row.totalDays}d)`
    },
    { key: 'reason', label: 'Reason' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <span className={`status-badge status-badge--${row.status}`}>{row.status}</span>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <button
            type="button"
            className="wt-soft-icon-btn"
            title="Approve leave"
            onClick={() => openReviewModal(row, 'approved')}
          >
            <Check size={15} />
          </button>
          <button
            type="button"
            className="wt-soft-icon-btn wt-soft-icon-btn--danger"
            title="Reject leave"
            onClick={() => openReviewModal(row, 'rejected')}
          >
            <X size={15} />
          </button>
          <button
            type="button"
            className="wt-soft-icon-btn wt-soft-icon-btn--danger"
            title="Delete leave"
            onClick={() => handleDelete(row)}
          >
            <Trash2 size={15} />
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
            Leave &amp; Time-Off Control
          </span>
          <h1>Leave Management</h1>
          <p>
            Inspect all organization leave requests, approve or reject applications with review
            comments, and notify employees automatically.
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
              left: 22,
              transform: `translate3d(${parallax.x * 20}px, ${parallax.y * 16}px, 0)`
            }}
          >
            <div className="sphere-3d sphere-3d--coral illustration-object" style={{ width: 52, height: 52 }} />
          </div>
          <div
            className="parallax-layer"
            style={{
              transform: `translate3d(${parallax.x * 12}px, ${parallax.y * 10}px, 0)`
            }}
          >
            <div className="collab-3d-card illustration-object" style={{ width: 245 }}>
              <div className="collab-task-item">
                <span>Pending Review</span>
                <span className="collab-status-pill collab-status-pill--peach">
                  {leaves.filter((l) => l.status === 'pending').length}
                </span>
              </div>
              <div className="collab-task-item">
                <span>Approved</span>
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

      <GlassCard>
        <div className="notif-toolbar" style={{ marginBottom: 18 }}>
          <div className="notif-filter-pills">
            <select
              className="wt-select"
              style={{ width: 'auto' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>

            <select
              className="wt-select"
              style={{ width: 'auto' }}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="casual">Casual</option>
              <option value="sick">Sick</option>
              <option value="earned">Earned</option>
              <option value="emergency">Emergency</option>
            </select>
          </div>

          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search employee or reason..."
          />
        </div>

        {loading ? (
          <p style={{ fontWeight: 600 }}>Loading leave requests...</p>
        ) : (
          <DataTable
            columns={columns}
            data={filteredLeaves}
            emptyMessage="No leave requests match your filter."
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
            <label>Review Comment (Optional)</label>
            <textarea
              className="wt-textarea"
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Add an optional note for the employee..."
            />
          </div>

          <button type="submit" className="btn-primary" disabled={submittingReview}>
            <span>
              {submittingReview
                ? 'Updating...'
                : reviewAction === 'approved'
                  ? 'Confirm Approval'
                  : 'Confirm Rejection'}
            </span>
          </button>
        </form>
      </Modal>
    </>
  );
}

export default Leaves;
