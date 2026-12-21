import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Edit3, Plus, Trash2, UserCheck } from 'lucide-react';
import GlassCard from '../../components/GlassCard';
import SearchBar from '../../components/SearchBar';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import {
  createUserAccount,
  deleteUserById,
  getManagers,
  updateUserById
} from '../../services/userService';
import { getDepartments } from '../../services/departmentService';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  password: '',
  employeeId: '',
  department: '',
  status: 'active'
};

function Managers() {
  const [managers, setManagers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingManager, setEditingManager] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [mgrList, deptList] = await Promise.all([getManagers(), getDepartments()]);
      setManagers(Array.isArray(mgrList) ? mgrList : []);
      setDepartments(Array.isArray(deptList) ? deptList : []);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load managers');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredManagers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return managers.filter((mgr) => {
      if (deptFilter !== 'all' && (mgr.department?._id || '') !== deptFilter) return false;
      if (q) {
        const hay = `${mgr.name} ${mgr.email} ${mgr.employeeId || ''} ${mgr.department?.name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [managers, searchQuery, deptFilter]);

  const openCreateModal = () => {
    setEditingManager(null);
    setFormData(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (mgr) => {
    setEditingManager(mgr);
    setFormData({
      name: mgr.name || '',
      email: mgr.email || '',
      phone: mgr.phone || '',
      password: '',
      employeeId: mgr.employeeId || '',
      department: mgr.department?._id || '',
      status: mgr.status || 'active'
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    if (formData.name.trim().length < 3) {
      return setFormError('Name must be at least 3 characters');
    }
    if (!formData.email.trim() || !formData.phone.trim()) {
      return setFormError('Email and mobile number are required');
    }

    setSaving(true);
    try {
      if (editingManager) {
        await updateUserById(editingManager._id, {
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          employeeId: formData.employeeId.trim() || undefined,
          department: formData.department || null,
          status: formData.status
        });
      } else {
        if (!formData.password || formData.password.length < 8) {
          setSaving(false);
          return setFormError('Password must be at least 8 characters');
        }
        await createUserAccount({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          password: formData.password,
          role: 'manager',
          employeeId: formData.employeeId.trim() || undefined,
          department: formData.department || null,
          status: formData.status
        });
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err.message || 'Failed to save manager');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (mgr) => {
    if (!window.confirm(`Delete manager "${mgr.name}"?`)) return;
    try {
      await deleteUserById(mgr._id);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete manager');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Manager',
      render: (row) => (
        <div>
          <strong>{row.name}</strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--color-navy-muted)' }}>{row.email}</div>
        </div>
      )
    },
    { key: 'employeeId', label: 'ID', render: (row) => row.employeeId || '-' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'department',
      label: 'Department',
      render: (row) => row.department?.name || 'Unassigned'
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
      label: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <button
            type="button"
            className="wt-soft-icon-btn"
            title="Edit manager"
            onClick={() => openEditModal(row)}
          >
            <Edit3 size={15} />
          </button>
          <button
            type="button"
            className="wt-soft-icon-btn wt-soft-icon-btn--danger"
            title="Delete manager"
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
            <UserCheck size={14} />
            Leadership Directory
          </span>
          <h1>Managers Management</h1>
          <p>
            Provision and manage department leads and team managers who oversee employee tasks,
            attendance, and leave approvals.
          </p>
          <div className="wt-hero-actions">
            <button type="button" className="btn-primary" onClick={openCreateModal}>
              <Plus size={17} />
              <span>Add Manager</span>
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
              top: 14,
              right: 22,
              transform: `translate3d(${parallax.x * -20}px, ${parallax.y * 16}px, 0)`
            }}
          >
            <div className="sphere-3d sphere-3d--lavender illustration-object" style={{ width: 56, height: 56 }} />
          </div>
          <div
            className="parallax-layer"
            style={{
              transform: `translate3d(${parallax.x * 12}px, ${parallax.y * 10}px, 0)`
            }}
          >
            <div className="profile-3d-id-card illustration-object">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div className="chip-icon-dot" style={{ width: 42, height: 42, borderRadius: 14 }}>
                  <UserCheck size={20} />
                </div>
                <div>
                  <strong style={{ fontSize: '0.95rem' }}>Leadership Team</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-navy-muted)' }}>
                    {managers.length} Active Managers
                  </div>
                </div>
              </div>
              <div className="collab-task-item">
                <span>Departments Covered</span>
                <strong>{departments.length}</strong>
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
          <select
            className="wt-select"
            style={{ width: 'auto' }}
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
              </option>
            ))}
          </select>

          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search managers..."
          />
        </div>

        {loading ? (
          <p style={{ fontWeight: 600 }}>Loading managers...</p>
        ) : (
          <DataTable
            columns={columns}
            data={filteredManagers}
            emptyMessage="No managers found."
          />
        )}
      </GlassCard>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingManager ? 'Edit Manager' : 'Add New Manager'}
        subtitle="Admin-provisioned manager account."
      >
        {formError && (
          <div className="auth-alert auth-alert--error">
            <AlertCircle size={18} />
            <span>{formError}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSave}>
          <div className="form-row-2">
            <div className="form-field">
              <label>Full Name</label>
              <div className="input-wrapper">
                <input
                  type="text"
                  style={{ paddingLeft: 14 }}
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
            </div>
            <div className="form-field">
              <label>Employee ID</label>
              <div className="input-wrapper">
                <input
                  type="text"
                  style={{ paddingLeft: 14 }}
                  value={formData.employeeId}
                  onChange={(e) => setFormData((p) => ({ ...p, employeeId: e.target.value }))}
                  placeholder="e.g. MGR001"
                />
              </div>
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label>Email</label>
              <div className="input-wrapper">
                <input
                  type="email"
                  style={{ paddingLeft: 14 }}
                  value={formData.email}
                  onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
            </div>
            <div className="form-field">
              <label>Mobile Number</label>
              <div className="input-wrapper">
                <input
                  type="tel"
                  style={{ paddingLeft: 14 }}
                  value={formData.phone}
                  onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
            </div>
          </div>

          {!editingManager && (
            <div className="form-field">
              <label>Initial Password (min 8 chars)</label>
              <div className="input-wrapper">
                <input
                  type="password"
                  style={{ paddingLeft: 14 }}
                  value={formData.password}
                  onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
                />
              </div>
            </div>
          )}

          <div className="form-row-2">
            <div className="form-field">
              <label>Department</label>
              <select
                className="wt-select"
                value={formData.department}
                onChange={(e) => setFormData((p) => ({ ...p, department: e.target.value }))}
              >
                <option value="">Unassigned</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Status</label>
              <select
                className="wt-select"
                value={formData.status}
                onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={saving}>
            <span>{saving ? 'Saving...' : editingManager ? 'Update Manager' : 'Create Manager'}</span>
          </button>
        </form>
      </Modal>
    </>
  );
}

export default Managers;
