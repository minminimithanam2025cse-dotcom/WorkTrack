import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, Building2, Edit3, Plus, Trash2, Users } from 'lucide-react';
import GlassCard from '../../components/GlassCard';
import SearchBar from '../../components/SearchBar';
import Modal from '../../components/Modal';
import {
  createDepartment,
  deleteDepartment,
  getDepartments,
  updateDepartment
} from '../../services/departmentService';
import { getAllUsers, getManagers } from '../../services/userService';

const TINTS = ['peach', 'lavender', 'mint', 'aqua', 'rose'];

function Departments() {
  const [departments, setDepartments] = useState([]);
  const [users, setUsers] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    manager: '',
    status: 'active'
  });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [deptList, userList, mgrList] = await Promise.all([
        getDepartments(),
        getAllUsers(),
        getManagers()
      ]);
      setDepartments(Array.isArray(deptList) ? deptList : []);
      setUsers(Array.isArray(userList) ? userList : []);
      setManagers(Array.isArray(mgrList) ? mgrList : []);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load departments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredDepartments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return departments.filter((d) => {
      if (!q) return true;
      return `${d.name} ${d.description} ${d.manager?.name || ''}`.toLowerCase().includes(q);
    });
  }, [departments, searchQuery]);

  const openCreateModal = () => {
    setEditingDept(null);
    setFormData({ name: '', description: '', manager: '', status: 'active' });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingDept(dept);
    setFormData({
      name: dept.name || '',
      description: dept.description || '',
      manager: dept.manager?._id || '',
      status: dept.status || 'active'
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.name.trim() || !formData.description.trim()) {
      return setFormError('Department name and description are required');
    }

    setSaving(true);
    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        manager: formData.manager || null,
        status: formData.status
      };
      if (editingDept) {
        await updateDepartment(editingDept._id, payload);
      } else {
        await createDepartment(payload);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err.message || 'Failed to save department');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (dept) => {
    if (!window.confirm(`Delete department "${dept.name}"?`)) return;
    try {
      await deleteDepartment(dept._id);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete department');
    }
  };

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
            <Building2 size={14} />
            Organization Structure
          </span>
          <h1>Departments Management</h1>
          <p>
            Create and organize company departments, assign department leads, and monitor team
            headcount across every unit.
          </p>
          <div className="wt-hero-actions">
            <button type="button" className="btn-primary" onClick={openCreateModal}>
              <Plus size={17} />
              <span>Add Department</span>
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
              left: 22,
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
            <div className="profile-3d-id-card illustration-object">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div className="chip-icon-dot chip-icon-dot--mint" style={{ width: 42, height: 42, borderRadius: 14 }}>
                  <Building2 size={20} />
                </div>
                <div>
                  <strong>Org Structure</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-navy-muted)' }}>
                    {departments.length} Departments
                  </div>
                </div>
              </div>
              <div className="collab-task-item">
                <span>Assigned Members</span>
                <strong>{users.filter((u) => u.department).length}</strong>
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
        <div className="section-header-row">
          <h2>All Departments ({filteredDepartments.length})</h2>
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search departments..."
          />
        </div>

        {loading ? (
          <p style={{ fontWeight: 600 }}>Loading departments...</p>
        ) : filteredDepartments.length === 0 ? (
          <p style={{ padding: '20px 0' }}>No departments found.</p>
        ) : (
          <div className="dept-card-grid">
            {filteredDepartments.map((dept, index) => {
              const memberCount = users.filter(
                (u) => (u.department?._id || u.department) === dept._id
              ).length;
              return (
                <GlassCard key={dept._id} tint={TINTS[index % TINTS.length]} hoverable>
                  <div className="section-header-row" style={{ marginBottom: 10 }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{dept.name}</h3>
                    <span className={`status-badge status-badge--${dept.status}`}>
                      {dept.status}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.88rem', marginBottom: 14 }}>{dept.description}</p>

                  <div className="collab-task-item" style={{ marginBottom: 14 }}>
                    <span>Lead Manager</span>
                    <strong>{dept.manager?.name || 'Unassigned'}</strong>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', fontWeight: 700 }}>
                      <Users size={15} color="#7955D9" />
                      {memberCount} member{memberCount === 1 ? '' : 's'}
                    </span>

                    <div className="table-actions">
                      <button
                        type="button"
                        className="wt-soft-icon-btn"
                        title="Edit department"
                        onClick={() => openEditModal(dept)}
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        type="button"
                        className="wt-soft-icon-btn wt-soft-icon-btn--danger"
                        title="Delete department"
                        onClick={() => handleDelete(dept)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </GlassCard>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingDept ? 'Edit Department' : 'Create Department'}
        subtitle="Manage department metadata and lead manager."
      >
        {formError && (
          <div className="auth-alert auth-alert--error">
            <AlertCircle size={18} />
            <span>{formError}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSave}>
          <div className="form-field">
            <label>Department Name</label>
            <div className="input-wrapper">
              <input
                type="text"
                style={{ paddingLeft: 14 }}
                value={formData.name}
                onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Engineering"
              />
            </div>
          </div>

          <div className="form-field">
            <label>Description</label>
            <textarea
              className="wt-textarea"
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
              placeholder="Department responsibilities..."
            />
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label>Department Manager</label>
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
            <span>{saving ? 'Saving...' : editingDept ? 'Update Department' : 'Create Department'}</span>
          </button>
        </form>
      </Modal>
    </>
  );
}

export default Departments;
