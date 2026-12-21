import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck2,
  CalendarOff,
  CheckCircle2,
  CheckSquare,
  Clock,
  Sparkles,
  Users
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import GlassCard from '../../components/GlassCard';
import StatCard from '../../components/StatCard';
import {
  getManagerDashboard,
  getTeamLeaves,
  getTeamMembers,
  getTeamTasks
} from '../../services/managerService';
import { useAuth } from '../../context/AuthContext';

const PIE_COLORS = ['#FF746C', '#9DD9EC', '#34B38A'];

function ManagerDashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [team, setTeam] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      setLoading(true);
      setErrorMsg('');
      try {
        const [dash, teamList, taskList, leaveList] = await Promise.all([
          getManagerDashboard(),
          getTeamMembers(),
          getTeamTasks(),
          getTeamLeaves()
        ]);
        if (!isMounted) return;
        setSummary(dash);
        setTeam(Array.isArray(teamList) ? teamList : []);
        setTasks(Array.isArray(taskList) ? taskList : []);
        setLeaves(Array.isArray(leaveList) ? leaveList : []);
      } catch (err) {
        if (isMounted) setErrorMsg(err.message || 'Failed to load manager dashboard');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  const taskSummary = summary?.taskSummary || {
    total: tasks.length,
    pending: 0,
    inProgress: 0,
    completed: 0
  };

  const completionRate = useMemo(() => {
    if (!taskSummary.total) return 0;
    return Math.round((taskSummary.completed / taskSummary.total) * 100);
  }, [taskSummary]);

  const taskPieData = useMemo(
    () => [
      { name: 'Pending', value: taskSummary.pending },
      { name: 'In Progress', value: taskSummary.inProgress },
      { name: 'Completed', value: taskSummary.completed }
    ],
    [taskSummary]
  );

  const memberProductivityData = useMemo(() => {
    return team.slice(0, 6).map((member) => {
      const assigned = tasks.filter((t) =>
        (t.assignedTo || []).some((a) => (a._id || a) === member._id)
      );
      const completed = assigned.filter((t) => t.status === 'completed').length;
      return {
        name: member.name.split(' ')[0],
        assigned: assigned.length,
        completed
      };
    });
  }, [team, tasks]);

  const pendingLeaves = useMemo(
    () => leaves.filter((l) => l.status === 'pending').slice(0, 5),
    [leaves]
  );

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
            <Sparkles size={14} />
            Manager Leadership Hub
          </span>
          <h1>Hello, {user?.name || 'Manager'}</h1>
          <p>
            Coordinate your team of {summary?.teamCount ?? team.length} members, track{' '}
            {taskSummary.total} assigned tasks, and review {summary?.pendingLeavesCount ?? 0}{' '}
            pending leave requests.
          </p>
          <div className="wt-hero-actions">
            <Link to="/manager/assign-tasks" className="btn-primary">
              <CheckSquare size={17} />
              <span>Assign New Task</span>
              <span className="arrow-icon">
                <ArrowRight size={17} />
              </span>
            </Link>
            <Link to="/manager/leave-approvals" className="arrow-button">
              <span>Leave Approvals</span>
              <span className="arrow-icon">
                <ArrowRight size={15} />
              </span>
            </Link>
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
              transform: `translate3d(${parallax.x * 22}px, ${parallax.y * 16}px, 0)`
            }}
          >
            <div className="sphere-3d sphere-3d--mint illustration-object" style={{ width: 52, height: 52 }} />
          </div>
          <div
            className="parallax-layer"
            style={{
              bottom: 18,
              right: 22,
              transform: `translate3d(${parallax.x * -20}px, ${parallax.y * -16}px, 0)`
            }}
          >
            <div className="sphere-3d sphere-3d--coral illustration-object" style={{ width: 48, height: 48 }} />
          </div>
          <div
            className="parallax-layer"
            style={{
              transform: `translate3d(${parallax.x * 12}px, ${parallax.y * 10}px, 0) rotateY(${parallax.x * 6}deg) rotateX(${parallax.y * -6}deg)`
            }}
          >
            <div className="workspace-3d-card illustration-object" style={{ width: 250 }}>
              <div className="workspace-card-top">
                <strong style={{ fontSize: '0.84rem' }}>Team Productivity</strong>
                <span className="workspace-pill-tag">{completionRate}% Done</span>
              </div>
              <div className="workspace-bars" style={{ height: 74 }}>
                <div className="workspace-bar" />
                <div className="workspace-bar" />
                <div className="workspace-bar" />
                <div className="workspace-bar" />
              </div>
              <div className="workspace-mini-row">
                <div className="workspace-mini-chip">{summary?.teamCount ?? team.length} Members</div>
                <div className="workspace-mini-chip workspace-mini-chip--mint">
                  {summary?.todayAttendanceCount ?? 0} Present Today
                </div>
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

      <div className="stat-grid">
        <StatCard
          icon={Users}
          label="Team Members"
          value={loading ? '...' : summary?.teamCount ?? team.length}
          subtitle={`${summary?.todayAttendanceCount ?? 0} checked in today`}
          tone="lavender"
        />
        <StatCard
          icon={CheckSquare}
          label="Assigned Tasks"
          value={loading ? '...' : taskSummary.total}
          subtitle={`${taskSummary.inProgress} in progress`}
          tone="aqua"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed Tasks"
          value={loading ? '...' : taskSummary.completed}
          subtitle={`${completionRate}% completion rate`}
          tone="mint"
        />
        <StatCard
          icon={Clock}
          label="Pending Tasks & Leaves"
          value={loading ? '...' : `${taskSummary.pending} / ${summary?.pendingLeavesCount ?? 0}`}
          subtitle="Tasks pending / Leave requests"
          tone="peach"
        />
      </div>

      <div className="dashboard-grid-2">
        <GlassCard tint="lavender">
          <div className="section-header-row">
            <div>
              <h2>Team Member Workload</h2>
              <p style={{ fontSize: '0.84rem' }}>Assigned vs completed tasks per member</p>
            </div>
            <Link to="/manager/task-progress" className="arrow-button">
              <span>Progress View</span>
              <span className="arrow-icon"><ArrowRight size={14} /></span>
            </Link>
          </div>
          <div className="chart-box">
            {memberProductivityData.length === 0 ? (
              <p style={{ paddingTop: 40, textAlign: 'center' }}>No team members assigned yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={memberProductivityData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(121,85,217,0.12)" />
                  <XAxis dataKey="name" tick={{ fill: '#172554', fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="assigned" name="Assigned" fill="#9DD9EC" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="completed" name="Completed" fill="#D9468F" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>

        <GlassCard tint="peach">
          <div className="section-header-row">
            <div>
              <h2>Task Status Distribution</h2>
              <p style={{ fontSize: '0.84rem' }}>Team progress overview</p>
            </div>
            <CalendarCheck2 size={20} color="#D9468F" />
          </div>
          <div className="chart-box">
            {taskSummary.total === 0 ? (
              <p style={{ paddingTop: 40, textAlign: 'center' }}>No team tasks created yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={taskPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={92}
                    paddingAngle={4}
                  >
                    {taskPieData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>
      </div>

      <div className="dashboard-grid-2">
        <GlassCard tint="rose">
          <div className="section-header-row">
            <div>
              <h2>Pending Leave Approvals</h2>
              <p style={{ fontSize: '0.84rem' }}>Team requests waiting for your decision</p>
            </div>
            <Link to="/manager/leave-approvals" className="arrow-button">
              <span>Review</span>
              <span className="arrow-icon"><ArrowRight size={14} /></span>
            </Link>
          </div>
          <div className="mini-list">
            {pendingLeaves.length === 0 ? (
              <p style={{ padding: '14px 0' }}>No pending leave requests in your team.</p>
            ) : (
              pendingLeaves.map((leave) => (
                <div key={leave._id} className="mini-list-item">
                  <div>
                    <strong style={{ fontSize: '0.92rem' }}>
                      {leave.employee?.name || 'Employee'}
                    </strong>
                    <p style={{ fontSize: '0.8rem' }}>
                      {leave.leaveType} &bull; {leave.totalDays} day(s) &bull;{' '}
                      {new Date(leave.fromDate).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="status-badge status-badge--pending">{leave.status}</span>
                </div>
              ))
            )}
          </div>
        </GlassCard>

        <GlassCard tint="mint">
          <div className="section-header-row">
            <div>
              <h2>Recent Team Tasks</h2>
              <p style={{ fontSize: '0.84rem' }}>Latest tasks assigned to your team</p>
            </div>
            <CalendarOff size={20} color="#28B487" />
          </div>
          <div className="mini-list">
            {tasks.length === 0 ? (
              <p style={{ padding: '14px 0' }}>No recent team tasks.</p>
            ) : (
              tasks.slice(0, 5).map((task) => (
                <div key={task._id} className="mini-list-item">
                  <div>
                    <strong style={{ fontSize: '0.92rem' }}>{task.title}</strong>
                    <p style={{ fontSize: '0.8rem' }}>
                      Due {new Date(task.dueDate).toLocaleDateString()} &bull;{' '}
                      {(task.assignedTo || []).map((u) => u.name).join(', ') || 'Unassigned'}
                    </p>
                  </div>
                  <span className={`status-badge status-badge--${task.status}`}>
                    {task.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </GlassCard>
      </div>
    </>
  );
}

export default ManagerDashboard;
