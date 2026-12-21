import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, CheckSquare } from 'lucide-react';
import GlassCard from '../../components/GlassCard';
import SearchBar from '../../components/SearchBar';
import DataTable from '../../components/DataTable';
import { getMyTasks, updateMyTaskStatus } from '../../services/employeeService';

function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await getMyTasks();
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load your tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (q) {
        const hay = `${t.title} ${t.description} ${t.department?.name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, statusFilter, priorityFilter, searchQuery]);

  const handleStatusChange = async (taskId, nextStatus) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await updateMyTaskStatus(taskId, nextStatus);
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? { ...t, status: nextStatus } : t))
      );
      setSuccessMsg(res?.message || 'Task status updated!');
    } catch (err) {
      setErrorMsg(err.message || 'Unable to update task status');
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Task',
      render: (r) => (
        <div>
          <strong>{r.title}</strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--color-navy-muted)' }}>
            {r.description}
          </div>
        </div>
      )
    },
    {
      key: 'assignedBy',
      label: 'Assigned By',
      render: (r) => r.assignedBy?.name || 'Manager'
    },
    {
      key: 'department',
      label: 'Department',
      render: (r) => r.department?.name || 'General'
    },
    {
      key: 'priority',
      label: 'Priority',
      render: (r) => <span className={`status-badge status-badge--${r.priority}`}>{r.priority}</span>
    },
    {
      key: 'dueDate',
      label: 'Due Date',
      render: (r) => new Date(r.dueDate).toLocaleDateString()
    },
    {
      key: 'status',
      label: 'My Progress',
      render: (r) => (
        <select
          className="wt-select"
          style={{ width: 'auto', padding: '6px 10px' }}
          value={r.status}
          onChange={(e) => handleStatusChange(r._id, e.target.value)}
        >
          <option value="pending">Pending</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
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
            Personal Deliverables
          </span>
          <h1>My Tasks</h1>
          <p>
            View all tasks assigned to you, check due dates and priorities, and update your
            progress as you complete each milestone.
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
            <div className="sphere-3d sphere-3d--lavender illustration-object" style={{ width: 50, height: 50 }} />
          </div>
          <div
            className="parallax-layer"
            style={{
              transform: `translate3d(${parallax.x * 12}px, ${parallax.y * 10}px, 0)`
            }}
          >
            <div className="collab-3d-card illustration-object" style={{ width: 245 }}>
              <div className="collab-task-item">
                <span>Assigned</span>
                <strong>{tasks.length}</strong>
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
      {successMsg && (
        <div className="auth-alert auth-alert--success">
          <CheckCircle2 size={18} />
          <span>{successMsg}</span>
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
            placeholder="Search my tasks..."
          />
        </div>

        {loading ? (
          <p style={{ fontWeight: 600 }}>Loading your tasks...</p>
        ) : (
          <DataTable columns={columns} data={filteredTasks} emptyMessage="No tasks assigned yet." />
        )}
      </GlassCard>
    </>
  );
}

export default MyTasks;
