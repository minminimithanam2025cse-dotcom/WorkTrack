import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckSquare, Edit3, Plus, Trash2 } from 'lucide-react';
import GlassCard from '../../components/GlassCard';
import SearchBar from '../../components/SearchBar';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import { createTask, deleteTask, getTasks, updateTask } from '../../services/taskService';
import { getEmployees } from '../../services/userService';
import { getDepartments } from '../../services/departmentService';

const EMPTY_TASK = {
  title: '',
  description: '',
  assignedTo: [],
  department: '',
  priority: 'medium',
  status: 'pending',
  startDate: '',
  dueDate: ''
};

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState(EMPTY_TASK);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [taskList, empList, deptList] = await Promise.all([
        getTasks(),
        getEmployees(),
        getDepartments()
      ]);
      setTasks(Array.isArray(taskList) ? taskList : []);
      setEmployees(Array.isArray(empList) ? empList : []);
      setDepartments(Array.isArray(deptList) ? deptList : []);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (statusFilter !== 'all' && task.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
      if (q) {
        const assignees = (task.assignedTo || []).map((a) => a.name).join(' ');
        const hay = `${task.title} ${task.description} ${assignees} ${task.department?.name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, searchQuery, statusFilter, priorityFilter]);

  const openCreateModal = () => {
    setEditingTask(null);
    const todayStr = new Date().toISOString().split('T')[0];
    setFormData({ ...EMPTY_TASK, startDate: todayStr, dueDate: todayStr });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title || '',
      description: task.description || '',
      assignedTo: (task.assignedTo || []).map((e) => e._id || e),
      department: task.department?._id || '',
      priority: task.priority || 'medium',
      status: task.status || 'pending',
      startDate: task.startDate ? new Date(task.startDate).toISOString().split('T')[0] : '',
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''
    });
    setFormError('');
    setModalOpen(true);
  };

  const toggleAssignee = (empId) => {
    setFormData((prev) => ({
      ...prev,
      assignedTo: prev.assignedTo.includes(empId)
        ? prev.assignedTo.filter((id) => id !== empId)
        : [...prev.assignedTo, empId]
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    if (formData.title.trim().length < 3 || !formData.description.trim()) {
      return setFormError('Title (min 3 chars) and description are required');
    }
    if (!formData.startDate || !formData.dueDate) {
      return setFormError('Start date and due date are required');
    }
    if (new Date(formData.dueDate) < new Date(formData.startDate)) {
      return setFormError('Due date cannot be earlier than start date');
    }

    setSaving(true);
    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        assignedTo: formData.assignedTo,
        department: formData.department || null,
        priority: formData.priority,
        status: formData.status,
        startDate: formData.startDate,
        dueDate: formData.dueDate
      };

      if (editingTask) {
        await updateTask(editingTask._id, payload);
      } else {
        await createTask(payload);
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err.message || 'Failed to save task');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try {
      await deleteTask(task._id);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete task');
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Task',
      render: (row) => (
        <div>
          <strong>{row.title}</strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--color-navy-muted)' }}>
            {row.department?.name || 'General'}
          </div>
        </div>
      )
    },
    {
      key: 'assignedTo',
      label: 'Assignees',
      render: (row) =>
        (row.assignedTo || []).length > 0
          ? row.assignedTo.map((u) => u.name).join(', ')
          : 'Unassigned'
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (row) => (
        <span className={`status-badge status-badge--${row.priority}`}>{row.priority}</span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <span className={`status-badge status-badge--${row.status}`}>{row.status}</span>
      )
    },
    {
      key: 'dueDate',
      label: 'Due Date',
      render: (row) => (row.dueDate ? new Date(row.dueDate).toLocaleDateString() : '-')
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="table-actions">
          <button
            type="button"
            className="wt-soft-icon-btn"
            title="Edit task"
            onClick={() => openEditModal(row)}
          >
            <Edit3 size={15} />
          </button>
          <button
            type="button"
            className="wt-soft-icon-btn wt-soft-icon-btn--danger"
            title="Delete task"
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
            <CheckSquare size={14} />
            Operations &amp; Deliverables
          </span>
          <h1>Task Management</h1>
          <p>
            Create tasks, assign multiple team members, set priority levels, and monitor
            real-time completion across departments.
          </p>
          <div className="wt-hero-actions">
            <button type="button" className="btn-primary" onClick={openCreateModal}>
              <Plus size={17} />
              <span>Create Task</span>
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
              left: 20,
              transform: `translate3d(${parallax.x * 20}px, ${parallax.y * 16}px, 0)`
            }}
          >
            <div className="sphere-3d sphere-3d--coral illustration-object" style={{ width: 48, height: 48 }} />
          </div>
          <div
            className="parallax-layer"
            style={{
              transform: `translate3d(${parallax.x * 12}px, ${parallax.y * 10}px, 0)`
            }}
          >
            <div className="collab-3d-card illustration-object" style={{ width: 250 }}>
              <div className="collab-task-item">
                <span>Pending</span>
                <span className="collab-status-pill collab-status-pill--peach">
                  {tasks.filter((t) => t.status === 'pending').length}
                </span>
              </div>
              <div className="collab-task-item">
                <span>In Progress</span>
                <strong>{tasks.filter((t) => t.status === 'in-progress').length}</strong>
              </div>
              <div className="collab-task-item">
                <span>Completed</span>
                <span className="collab-status-pill collab-status-pill--mint">
                  {tasks.filter((t) => t.status === 'completed').length}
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
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            <select
              className="wt-select"
              style={{ width: 'auto' }}
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="all">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search tasks or assignees..."
          />
        </div>

        {loading ? (
          <p style={{ fontWeight: 600 }}>Loading tasks...</p>
        ) : (
          <DataTable columns={columns} data={filteredTasks} emptyMessage="No tasks found." />
        )}
      </GlassCard>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? 'Edit Task' : 'Create New Task'}
        subtitle="Assign tasks and notify team members automatically."
        maxWidth={600}
      >
        {formError && (
          <div className="auth-alert auth-alert--error">
            <AlertCircle size={18} />
            <span>{formError}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSave}>
          <div className="form-field">
            <label>Task Title</label>
            <div className="input-wrapper">
              <input
                type="text"
                style={{ paddingLeft: 14 }}
                value={formData.title}
                onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Prepare Q4 Analytics Report"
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
            />
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label>Department</label>
              <select
                className="wt-select"
                value={formData.department}
                onChange={(e) => setFormData((p) => ({ ...p, department: e.target.value }))}
              >
                <option value="">General</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Priority</label>
              <select
                className="wt-select"
                value={formData.priority}
                onChange={(e) => setFormData((p) => ({ ...p, priority: e.target.value }))}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label>Start Date</label>
              <div className="input-wrapper">
                <input
                  type="date"
                  style={{ paddingLeft: 14 }}
                  value={formData.startDate}
                  onChange={(e) => setFormData((p) => ({ ...p, startDate: e.target.value }))}
                />
              </div>
            </div>
            <div className="form-field">
              <label>Due Date</label>
              <div className="input-wrapper">
                <input
                  type="date"
                  style={{ paddingLeft: 14 }}
                  value={formData.dueDate}
                  onChange={(e) => setFormData((p) => ({ ...p, dueDate: e.target.value }))}
                />
              </div>
            </div>
          </div>

          {editingTask && (
            <div className="form-field">
              <label>Status</label>
              <select
                className="wt-select"
                value={formData.status}
                onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value }))}
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          )}

          <div className="form-field">
            <label>Assign Employees ({formData.assignedTo.length} selected)</label>
            <div className="multi-select-box">
              {employees.length === 0 ? (
                <span style={{ fontSize: '0.82rem', color: 'var(--color-navy-muted)' }}>
                  No employees available
                </span>
              ) : (
                employees.map((emp) => {
                  const selected = formData.assignedTo.includes(emp._id);
                  return (
                    <button
                      key={emp._id}
                      type="button"
                      className={`assignee-chip ${selected ? 'assignee-chip--selected' : ''}`}
                      onClick={() => toggleAssignee(emp._id)}
                    >
                      {emp.name}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={saving}>
            <span>{saving ? 'Saving...' : editingTask ? 'Update Task' : 'Create Task'}</span>
          </button>
        </form>
      </Modal>
    </>
  );
}

export default Tasks;
