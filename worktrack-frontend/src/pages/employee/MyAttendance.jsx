import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CalendarCheck2, CheckCircle2, Clock } from 'lucide-react';
import GlassCard from '../../components/GlassCard';
import StatCard from '../../components/StatCard';
import DataTable from '../../components/DataTable';
import {
  checkInToday,
  checkOutToday,
  getMyAttendance
} from '../../services/employeeService';

function MyAttendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const loadAttendance = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await getMyAttendance();
      setRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load attendance history');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAttendance();
  }, [loadAttendance]);

  const todayRecord = useMemo(() => {
    const todayStr = new Date().toLocaleDateString();
    return records.find((r) => new Date(r.date).toLocaleDateString() === todayStr) || null;
  }, [records]);

  const totalHours = useMemo(
    () => Number(records.reduce((sum, r) => sum + (r.workDuration || 0), 0).toFixed(2)),
    [records]
  );

  const filteredRecords = useMemo(() => {
    if (!dateFilter) return records;
    return records.filter(
      (r) => new Date(r.date).toISOString().split('T')[0] === dateFilter
    );
  }, [records, dateFilter]);

  const handleCheckIn = async () => {
    setBusy(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await checkInToday();
      setSuccessMsg(res?.message || 'Checked in successfully!');
      await loadAttendance();
    } catch (err) {
      setErrorMsg(err.message || 'Check-in failed');
    } finally {
      setBusy(false);
    }
  };

  const handleCheckOut = async () => {
    setBusy(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await checkOutToday();
      setSuccessMsg(res?.message || 'Checked out successfully!');
      await loadAttendance();
    } catch (err) {
      setErrorMsg(err.message || 'Check-out failed');
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    {
      key: 'date',
      label: 'Date',
      render: (r) => <strong>{new Date(r.date).toLocaleDateString()}</strong>
    },
    {
      key: 'checkIn',
      label: 'Check In',
      render: (r) =>
        r.checkIn
          ? new Date(r.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : '-'
    },
    {
      key: 'checkOut',
      label: 'Check Out',
      render: (r) =>
        r.checkOut
          ? new Date(r.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          : '-'
    },
    {
      key: 'workDuration',
      label: 'Work Hours',
      render: (r) => `${r.workDuration ?? 0} hrs`
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <span className={`status-badge status-badge--${r.status}`}>{r.status}</span>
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
            <CalendarCheck2 size={14} />
            Daily Check-In &amp; History
          </span>
          <h1>My Attendance</h1>
          <p>
            Mark your daily check-in and check-out and review your logged working hours across
            every workday.
          </p>
          <div className="wt-hero-actions">
            {!todayRecord && (
              <button type="button" className="btn-primary" onClick={handleCheckIn} disabled={busy}>
                <Clock size={17} />
                <span>{busy ? 'Recording...' : 'Check In for Today'}</span>
              </button>
            )}
            {todayRecord && !todayRecord.checkOut && (
              <button type="button" className="btn-primary" onClick={handleCheckOut} disabled={busy}>
                <Clock size={17} />
                <span>{busy ? 'Recording...' : 'Check Out for Today'}</span>
              </button>
            )}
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
              top: 16,
              right: 22,
              transform: `translate3d(${parallax.x * -22}px, ${parallax.y * 16}px, 0)`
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
            <div className="profile-3d-id-card illustration-object">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div className="chip-icon-dot chip-icon-dot--mint" style={{ width: 42, height: 42, borderRadius: 14 }}>
                  <Clock size={20} />
                </div>
                <div>
                  <strong>Today&apos;s Log</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-navy-muted)' }}>
                    {todayRecord?.checkOut
                      ? `Completed (${todayRecord.workDuration} hrs)`
                      : todayRecord?.checkIn
                        ? 'Currently Checked In'
                        : 'Pending Check-In'}
                  </div>
                </div>
              </div>
              <div className="collab-task-item">
                <span>Total Logged</span>
                <strong>{totalHours} hrs</strong>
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

      <div className="stat-grid">
        <StatCard
          icon={CalendarCheck2}
          label="Present Days"
          value={records.filter((r) => r.status === 'present').length}
          tone="mint"
        />
        <StatCard
          icon={Clock}
          label="Late Days"
          value={records.filter((r) => r.status === 'late').length}
          tone="peach"
        />
        <StatCard
          icon={Clock}
          label="Half Days"
          value={records.filter((r) => r.status === 'half-day').length}
          tone="aqua"
        />
        <StatCard
          icon={CheckCircle2}
          label="Total Hours"
          value={`${totalHours} hrs`}
          tone="lavender"
        />
      </div>

      <GlassCard>
        <div className="section-header-row">
          <h2>Attendance History</h2>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="date"
              className="wt-select"
              style={{ width: 'auto' }}
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
            {dateFilter && (
              <button
                type="button"
                className="filter-pill-btn"
                onClick={() => setDateFilter('')}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <p style={{ fontWeight: 600 }}>Loading attendance history...</p>
        ) : (
          <DataTable
            columns={columns}
            data={filteredRecords}
            emptyMessage="No attendance records found."
          />
        )}
      </GlassCard>
    </>
  );
}

export default MyAttendance;
