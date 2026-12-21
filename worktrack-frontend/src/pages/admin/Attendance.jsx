import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CalendarCheck2, Clock, Plus, Trash2 } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import GlassCard from '../../components/GlassCard';
import SearchBar from '../../components/SearchBar';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import {
  createAttendance,
  deleteAttendance,
  getAttendance
} from '../../services/attendanceService';
import { getEmployees } from '../../services/userService';

function Attendance() {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    employee: '',
    date: new Date().toISOString().split('T')[0],
    status: 'present',
    checkInTime: '09:00',
    checkOutTime: '17:00'
  });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [attList, empList] = await Promise.all([getAttendance(), getEmployees()]);
      setRecords(Array.isArray(attList) ? attList : []);
      setEmployees(Array.isArray(empList) ? empList : []);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load attendance records');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (statusFilter !== 'all' && rec.status !== statusFilter) return false;
      if (dateFilter) {
        const recDay = new Date(rec.date).toISOString().split('T')[0];
        if (recDay !== dateFilter) return false;
      }
      if (q) {
        const hay = `${rec.employee?.name || ''} ${rec.employee?.email || ''} ${rec.employee?.employeeId || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [records, statusFilter, dateFilter, searchQuery]);

  const statusChartData = useMemo(
    () => [
      { status: 'Present', count: records.filter((r) => r.status === 'present').length },
      { status: 'Late', count: records.filter((r) => r.status === 'late').length },
      { status: 'Half-Day', count: records.filter((r) => r.status === 'half-day').length },
      { status: 'Absent', count: records.filter((r) => r.status === 'absent').length }
    ],
    [records]
  );

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!formData.employee || !formData.date) {
      return setFormError('Please select employee and date');
    }

    setSaving(true);
    try {
      const payload = {
        employee: formData.employee,
        date: formData.date,
        status: formData.status
      };
      if (formData.status !== 'absent') {
        if (formData.checkInTime) {
          payload.checkIn = new Date(`${formData.date}T${formData.checkInTime}:00`).toISOString();
        }
        if (formData.checkOutTime) {
          payload.checkOut = new Date(`${formData.date}T${formData.checkOutTime}:00`).toISOString();
        }
      }
      await createAttendance(payload);
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err.message || 'Failed to record attendance');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (rec) => {
    if (!window.confirm('Delete this attendance record?')) return;
    try {
      await deleteAttendance(rec._id);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete attendance');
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
      key: 'date',
      label: 'Date',
      render: (row) => new Date(row.date).toLocaleDateString()
    },
    {
      key: 'checkIn',
      label: 'Check In',
      render: (row) => (row.checkIn ? new Date(row.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-')
    },
    {
      key: 'checkOut',
      label: 'Check Out',
      render: (row) => (row.checkOut ? new Date(row.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-')
    },
    {
      key: 'workDuration',
      label: 'Hours',
      render: (row) => `${row.workDuration ?? 0} hrs`
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <span className={`status-badge status-badge--${row.status}`}>{row.status}</span>
      )
    },
    {
      key: 'actions',
      label: 'Action',
      render: (row) => (
        <button
          type="button"
          className="wt-soft-icon-btn wt-soft-icon-btn--danger"
          title="Delete record"
          onClick={() => handleDelete(row)}
        >
          <Trash2 size={15} />
        </button>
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
            <CalendarCheck2 size={14} />
            Time &amp; Presence Tracking
          </span>
          <h1>Attendance Management</h1>
          <p>
            Review daily employee check-ins, work hours, and attendance distribution across the
            organization.
          </p>
          <div className="wt-hero-actions">
            <button type="button" className="btn-primary" onClick={() => setModalOpen(true)}>
              <Plus size={17} />
              <span>Mark Attendance</span>
            </button>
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
                  <strong>Attendance Log</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-navy-muted)' }}>
                    {records.length} Total Entries
                  </div>
                </div>
              </div>
              <div className="collab-task-item">
                <span>Present Logs</span>
                <span className="collab-status-pill collab-status-pill--mint">
                  {records.filter((r) => r.status === 'present').length}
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

      <GlassCard tint="mint">
        <div className="section-header-row">
          <h2>Attendance Breakdown</h2>
        </div>
        <div className="chart-box" style={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(40,180,135,0.16)" />
              <XAxis dataKey="status" tick={{ fill: '#172554', fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" name="Records" fill="#7955D9" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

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
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="half-day">Half-Day</option>
              <option value="absent">Absent</option>
            </select>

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
                Clear Date
              </button>
            )}
          </div>

          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search employee..."
          />
        </div>

        {loading ? (
          <p style={{ fontWeight: 600 }}>Loading attendance...</p>
        ) : (
          <DataTable
            columns={columns}
            data={filteredRecords}
            emptyMessage="No attendance records match your filter."
          />
        )}
      </GlassCard>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Mark Employee Attendance"
        subtitle="Log attendance for an employee on a selected date."
      >
        {formError && (
          <div className="auth-alert auth-alert--error">
            <AlertCircle size={18} />
            <span>{formError}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleCreate}>
          <div className="form-field">
            <label>Employee</label>
            <select
              className="wt-select"
              value={formData.employee}
              onChange={(e) => setFormData((p) => ({ ...p, employee: e.target.value }))}
            >
              <option value="">Select employee...</option>
              {employees.map((emp) => (
                <option key={emp._id} value={emp._id}>
                  {emp.name} ({emp.employeeId || emp.email})
                </option>
              ))}
            </select>
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label>Date</label>
              <div className="input-wrapper">
                <input
                  type="date"
                  style={{ paddingLeft: 14 }}
                  value={formData.date}
                  onChange={(e) => setFormData((p) => ({ ...p, date: e.target.value }))}
                />
              </div>
            </div>
            <div className="form-field">
              <label>Status</label>
              <select
                className="wt-select"
                value={formData.status}
                onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
              >
                <option value="present">Present</option>
                <option value="late">Late</option>
                <option value="half-day">Half-Day</option>
                <option value="absent">Absent</option>
              </select>
            </div>
          </div>

          {formData.status !== 'absent' && (
            <div className="form-row-2">
              <div className="form-field">
                <label>Check In Time</label>
                <div className="input-wrapper">
                  <input
                    type="time"
                    style={{ paddingLeft: 14 }}
                    value={formData.checkInTime}
                    onChange={(e) => setFormData((p) => ({ ...p, checkInTime: e.target.value }))}
                  />
                </div>
              </div>
              <div className="form-field">
                <label>Check Out Time</label>
                <div className="input-wrapper">
                  <input
                    type="time"
                    style={{ paddingLeft: 14 }}
                    value={formData.checkOutTime}
                    onChange={(e) => setFormData((p) => ({ ...p, checkOutTime: e.target.value }))}
                  />
                </div>
              </div>
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={saving}>
            <span>{saving ? 'Saving...' : 'Save Attendance'}</span>
          </button>
        </form>
      </Modal>
    </>
  );
}

export default Attendance;
