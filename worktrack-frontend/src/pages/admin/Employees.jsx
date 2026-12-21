import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Edit3, Plus, Trash2, Users } from 'lucide-react';
import GlassCard from '../../components/GlassCard';
import SearchBar from '../../components/SearchBar';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import {
  createUserAccount,
  deleteUserById,
  getEmployees,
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
  manager: '',
  status: 'active'
};

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [managers, setManagers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [empList, mgrList, deptList] = await Promise.all([
        getEmployees(),
        getManagers(),
        getDepartments()
      ]);
      setEmployees(Array.isArray(empList) ? empList : []);
      setManagers(Array.isArray(mgrList) ? mgrList : []);
      setDepartments(Array.isArray(deptList) ? deptList : []);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load employees');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return employees.filter((emp) => {
      if (deptFilter !== 'all' && (emp.department?._id || '') !== deptFilter) return false;
      if (statusFilter !== 'all' && emp.status !== statusFilter) return false;
      if (q) {
        const hay = `${emp.name} ${emp.email} ${emp.employeeId || ''} ${emp.phone || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [employees, searchQuery, deptFilter, statusFilter]);

  const openCreateModal = () => {
    setEditingUser(null);
    setFormData(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (emp) => {
    setEditingUser(emp);
    setFormData({
      name: emp.name || '',
      email: emp.email || '',
      phone: emp.phone || '',
      password: '',
      employeeId: emp.employeeId || '',
      department: emp.department?._id || '',
      manager: emp.manager?._id || '',
      status: emp.status || 'active'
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
      if (editingUser) {
        await updateUserById(editingUser._id, {
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          employeeId: formData.employeeId.trim() || undefined,
          department: formData.department || null,
          manager: formData.manager || null,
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
          role: 'employee',
          employeeId: formData.employeeId.trim() || undefined,
          department: formData.department || null,
          manager: formData.manager || null,
          status: formData.status
        });
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err.message || 'Failed to save employee');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (emp) => {
    if (!window.confirm(`Delete employee "${emp.name}"?`)) return;
    try {
      await deleteUserById(emp._id);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete employee');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Employee',
      render: (row) => (
        <div>
          <strong>{row.name}</strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--color-navy-muted)' }}>{row.email}</div>
        </div>
      )
    },
    { key: 'employeeId', label: 'Emp ID', render: (row) => row.employeeId || '-' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'department',
      label: 'Department',
      render: (row) => row.department?.name || 'Unassigned'
    },
    {
      key: 'manager',
      label: 'Manager',
      render: (row) => row.manager?.name || 'Unassigned'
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
            title="Edit employee"
            onClick={() => openEditModal(row)}
          >
            <Edit3 size={15} />
          </button>
          <button
            type="button"
            className="wt-soft-icon-btn wt-soft-icon-btn--danger"
            title="Delete employee"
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
            <Users size={14} />
            Workforce Directory
          </span>
          <h1>Employees Management</h1>
          <p>
            Search, filter, onboard, assign departments/managers, and manage active employee
            accounts across your organization.
          </p>
          <div className="wt-hero-actions">
            <button type="button" className="btn-primary" onClick={openCreateModal}>
              <Plus size={17} />
              <span>Add Employee</span>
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
              left: 24,
              transform: `translate3d(${parallax.x * 20}px, ${parallax.y * 16}px, 0)`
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
            <div className="collab-3d-card illustration-object" style={{ width: 240 }}>
              <div className="collab-avatars">
                <div className="collab-avatar-3d collab-avatar-3d--1">E1</div>
                <div className="collab-avatar-3d collab-avatar-3d--2">E2</div>
                <div className="collab-avatar-3d collab-avatar-3d--3">E3</div>
              </div>
              <div className="collab-task-item">
                <span>Total Employees</span>
                <strong>{employees.length}</strong>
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

            <select
              className="wt-select"
              style={{ width: 'auto' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search name, email, ID..."
          />
        </div>

        {loading ? (
          <p style={{ fontWeight: 600 }}>Loading employees...</p>
        ) : (
          <DataTable
            columns={columns}
            data={filteredEmployees}
            emptyMessage="No employees match your current filter."
          />
        )}
      </GlassCard>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUser ? 'Edit Employee' : 'Add New Employee'}
        subtitle={
          editingUser
            ? 'Update employee details, department, manager, or status.'
            : 'Create a new employee account.'
        }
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
                  placeholder="Employee name"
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
                  placeholder="e.g. EMP001"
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
                  placeholder="employee@company.com"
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
                  placeholder="Mobile number"
                />
              </div>
            </div>
          </div>

          {!editingUser && (
            <div className="form-field">
              <label>Initial Password (min 8 chars)</label>
              <div className="input-wrapper">
                <input
                  type="password"
                  style={{ paddingLeft: 14 }}
                  value={formData.password}
                  onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Set temporary password"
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
              <label>Reporting Manager</label>
              <select
                className="wt-select"
                value={formData.manager}
                onChange={(e) => setFormData((p) => ({ ...p, manager: e.target.value }))}
              >
                <option value="">Unassigned</option>
                {managers.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label>Account Status</label>
            <select
              className="wt-select"
              value={formData.status}
              onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <button type="submit" className="btn-primary" disabled={saving}>
            <span>{saving ? 'Saving...' : editingUser ? 'Update Employee' : 'Create Employee'}</span>
          </button>
        </form>
      </Modal>
    </>
  );
}

export default Employees;
