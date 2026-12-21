import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, TrendingUp } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import GlassCard from '../../components/GlassCard';
import SearchBar from '../../components/SearchBar';
import DataTable from '../../components/DataTable';
import { getTeamMembers, getTeamTasks } from '../../services/managerService';
import { updateTask } from '../../services/taskService';

function TeamTaskProgress() {
  const [tasks, setTasks] = useState([]);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [taskList, teamList] = await Promise.all([getTeamTasks(), getTeamMembers()]);
      setTasks(Array.isArray(taskList) ? taskList : []);
      setTeam(Array.isArray(teamList) ? teamList : []);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load team task progress');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (q) {
        const assignees = (t.assignedTo || []).map((a) => a.name).join(' ');
        if (!`${t.title} ${assignees}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [tasks, statusFilter, searchQuery]);

  const memberChartData = useMemo(() => {
    return team.map((member) => {
      const assigned = tasks.filter((t) =>
        (t.assignedTo || []).some((a) => (a._id || a) === member._id)
      );
      return {
        name: member.name.split(' ')[0],
        pending: assigned.filter((t) => t.status === 'pending').length,
        inProgress: assigned.filter((t) => t.status === 'in-progress').length,
        completed: assigned.filter((t) => t.status === 'completed').length
      };
    });
  }, [team, tasks]);

  const handleStatusChange = async (taskId, nextStatus) => {
    try {
      await updateTask(taskId, { status: nextStatus });
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? { ...t, status: nextStatus } : t))
      );
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update task status');
    }
  };

  const columns = [
    { key: 'title', label: 'Task', render: (r) => <strong>{r.title}</strong> },
    {
      key: 'assignedTo',
      label: 'Team Member(s)',
      render: (r) => (r.assignedTo || []).map((u) => u.name).join(', ') || '-'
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
      label: 'Update Status',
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
            <TrendingUp size={14} />
            Delivery Velocity
          </span>
          <h1>Team Task Progress</h1>
          <p>
            Track pending, in-progress, and completed deliverables across every team member and
            update task statuses directly.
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
              left: 24,
              transform: `translate3d(${parallax.x * 20}px, ${parallax.y * 14}px, 0)`
            }}
          >
            <div className="sphere-3d sphere-3d--lavender illustration-object" style={{ width: 52, height: 52 }} />
          </div>
          <div
            className="parallax-layer"
            style={{
              transform: `translate3d(${parallax.x * 12}px, ${parallax.y * 10}px, 0)`
            }}
          >
            <div className="workspace-3d-card illustration-object" style={{ width: 245 }}>
              <div className="workspace-card-top">
                <strong style={{ fontSize: '0.84rem' }}>Sprint Progress</strong>
                <span className="workspace-pill-tag">{tasks.length} Tasks</span>
              </div>
              <div className="workspace-bars" style={{ height: 70 }}>
                <div className="workspace-bar" />
                <div className="workspace-bar" />
                <div className="workspace-bar" />
                <div className="workspace-bar" />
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

      <GlassCard tint="aqua">
        <div className="section-header-row">
          <h2>Member Progress Breakdown</h2>
        </div>
        <div className="chart-box" style={{ height: 240 }}>
          {memberChartData.length === 0 ? (
            <p style={{ paddingTop: 40, textAlign: 'center' }}>No team members found.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={memberChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(44,165,184,0.16)" />
                <XAxis dataKey="name" tick={{ fill: '#172554', fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="pending" name="Pending" fill="#FF746C" radius={[6, 6, 0, 0]} />
                <Bar dataKey="inProgress" name="In Progress" fill="#7955D9" radius={[6, 6, 0, 0]} />
                <Bar dataKey="completed" name="Completed" fill="#34B38A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </GlassCard>

      <GlassCard>
        <div className="notif-toolbar" style={{ marginBottom: 18 }}>
          <div className="notif-filter-pills">
            {['all', 'pending', 'in-progress', 'completed'].map((st) => (
              <button
                key={st}
                type="button"
                className={`filter-pill-btn ${statusFilter === st ? 'filter-pill-btn--active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st === 'all' ? 'All' : st}
              </button>
            ))}
          </div>

          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search tasks..."
          />
        </div>

        {loading ? (
          <p style={{ fontWeight: 600 }}>Loading team tasks...</p>
        ) : (
          <DataTable columns={columns} data={filteredTasks} emptyMessage="No matching tasks found." />
        )}
      </GlassCard>
    </>
  );
}

export default TeamTaskProgress;
