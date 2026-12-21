import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, CheckSquare, Trash2 } from 'lucide-react';
import GlassCard from '../../components/GlassCard';
import DataTable from '../../components/DataTable';
import { getTeamMembers, getTeamTasks } from '../../services/managerService';
import { createTask, deleteTask } from '../../services/taskService';
import { getDepartments } from '../../services/departmentService';

function AssignTasks() {
  const [team, setTeam] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const [formData, setFormData] = useState(() => {
    const today = new Date().toISOString().split('T')[0];
    return {
      title: '',
      description: '',
      assignedTo: [],
      department: '',
      priority: 'medium',
      status: 'pending',
      startDate: today,
      dueDate: today
    };
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [teamList, deptList, taskList] = await Promise.all([
        getTeamMembers(),
        getDepartments(),
        getTeamTasks()
      ]);
      setTeam(Array.isArray(teamList) ? teamList : []);
      setDepartments(Array.isArray(deptList) ? deptList : []);
      setTasks(Array.isArray(taskList) ? taskList : []);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load task assignment data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleAssignee = (empId) => {
    setFormData((prev) => ({
      ...prev,
      assignedTo: prev.assignedTo.includes(empId)
        ? prev.assignedTo.filter((id) => id !== empId)
        : [...prev.assignedTo, empId]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (formData.title.trim().length < 3 || !formData.description.trim()) {
      return setErrorMsg('Task title (min 3 chars) and description are required');
    }
    if (formData.assignedTo.length === 0) {
      return setErrorMsg('Please select at least one team member');
    }
    if (!formData.startDate || !formData.dueDate) {
      return setErrorMsg('Start date and due date are required');
    }
    if (new Date(formData.dueDate) < new Date(formData.startDate)) {
      return setErrorMsg('Due date cannot be earlier than start date');
    }

    setSubmitting(true);
    try {
      const res = await createTask({
        title: formData.title.trim(),
        description: formData.description.trim(),
        assignedTo: formData.assignedTo,
        department: formData.department || null,
        priority: formData.priority,
        status: formData.status,
        startDate: formData.startDate,
        dueDate: formData.dueDate
      });
      setSuccessMsg(res?.message || 'Task assigned successfully and employees notified!');
      setFormData((prev) => ({
        ...prev,
        title: '',
        description: '',
        assignedTo: []
      }));
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to assign task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await deleteTask(taskId);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete task');
    }
  };

  const columns = [
    { key: 'title', label: 'Task Title', render: (r) => <strong>{r.title}</strong> },
    {
      key: 'assignedTo',
      label: 'Assignees',
      render: (r) => (r.assignedTo || []).map((u) => u.name).join(', ') || '-'
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (r) => <span className={`status-badge status-badge--${r.priority}`}>{r.priority}</span>
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <span className={`status-badge status-badge--${r.status}`}>{r.status}</span>
    },
    {
      key: 'dueDate',
      label: 'Due Date',
      render: (r) => new Date(r.dueDate).toLocaleDateString()
    },
    {
      key: 'actions',
      label: 'Delete',
      render: (r) => (
        <button
          type="button"
          className="wt-soft-icon-btn wt-soft-icon-btn--danger"
          onClick={() => handleDelete(r._id)}
          title="Delete task"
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
            <CheckSquare size={14} />
            Task Delegation
          </span>
          <h1>Assign Tasks to Team</h1>
          <p>
            Create actionable work items, select assignees from your team, set priority and due
            dates, and automatically send task notifications.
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
              transform: `translate3d(${parallax.x * -22}px, ${parallax.y * 16}px, 0)`
            }}
          >
            <div className="sphere-3d sphere-3d--coral illustration-object" style={{ width: 50, height: 50 }} />
          </div>
          <div
            className="parallax-layer"
            style={{
              transform: `translate3d(${parallax.x * 12}px, ${parallax.y * 10}px, 0)`
            }}
          >
            <div className="collab-3d-card illustration-object" style={{ width: 245 }}>
              <div className="collab-task-item">
                <span>Team Assignees</span>
                <strong>{team.length}</strong>
              </div>
              <div className="collab-task-item">
                <span>Active Tasks</span>
                <span className="collab-status-pill collab-status-pill--peach">{tasks.length}</span>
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
          <h2 style={{ fontSize: '1.22rem', fontWeight: 800, marginBottom: 14 }}>
            New Task Assignment
          </h2>
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label>Task Title</label>
              <div className="input-wrapper">
                <input
                  type="text"
                  style={{ paddingLeft: 14 }}
                  value={formData.title}
                  onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Enter task title"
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
                placeholder="Describe deliverables..."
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

            <div className="form-field">
              <label>Select Team Assignees ({formData.assignedTo.length} selected)</label>
              <div className="multi-select-box">
                {team.length === 0 ? (
                  <span style={{ fontSize: '0.82rem', color: 'var(--color-navy-muted)' }}>
                    No team members available
                  </span>
                ) : (
                  team.map((emp) => {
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

            <button type="submit" className="btn-primary" disabled={submitting}>
              <span>{submitting ? 'Assigning...' : 'Assign Task'}</span>
              <span className="arrow-icon">
                <ArrowRight size={17} />
              </span>
            </button>
          </form>
        </GlassCard>

        <GlassCard tint="lavender">
          <h2 style={{ fontSize: '1.22rem', fontWeight: 800, marginBottom: 14 }}>
            Assigned Team Tasks ({tasks.length})
          </h2>
          {loading ? (
            <p style={{ fontWeight: 600 }}>Loading tasks...</p>
          ) : (
            <DataTable columns={columns} data={tasks} emptyMessage="No team tasks assigned yet." />
          )}
        </GlassCard>
      </div>
    </>
  );
}

export default AssignTasks;
