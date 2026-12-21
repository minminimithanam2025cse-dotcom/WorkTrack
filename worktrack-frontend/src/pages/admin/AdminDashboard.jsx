import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CalendarCheck2,
  CalendarOff,
  CheckSquare,
  Laptop,
  Sparkles,
  UserCheck,
  Users
} from 'lucide-react';
import {
  Area,
  AreaChart,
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
import { getAllUsers } from '../../services/userService';
import { getDepartments } from '../../services/departmentService';
import { getTasks } from '../../services/taskService';
import { getAttendance } from '../../services/attendanceService';
import { getLeaves } from '../../services/leaveService';
import { useAuth } from '../../context/AuthContext';

const PIE_COLORS = ['#FF746C', '#9DD9EC', '#34B38A'];

function AdminDashboard() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let isMounted = true;
    async function loadDashboard() {
      setLoading(true);
      setErrorMsg('');
      try {
        const [u, d, t, a, l] = await Promise.all([
          getAllUsers(),
          getDepartments(),
          getTasks(),
          getAttendance(),
          getLeaves()
        ]);
        if (!isMounted) return;
        setUsers(Array.isArray(u) ? u : []);
        setDepartments(Array.isArray(d) ? d : []);
        setTasks(Array.isArray(t) ? t : []);
        setAttendance(Array.isArray(a) ? a : []);
        setLeaves(Array.isArray(l) ? l : []);
      } catch (err) {
        if (isMounted) setErrorMsg(err.message || 'Failed to load admin analytics');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      isMounted = false;
    };
  }, []);

  const employees = useMemo(() => users.filter((u) => u.role === 'employee'), [users]);
  const managers = useMemo(() => users.filter((u) => u.role === 'manager'), [users]);

  const attendanceRate = useMemo(() => {
    if (attendance.length === 0) return 0;
    const presentCount = attendance.filter(
      (a) => a.status === 'present' || a.status === 'late' || a.status === 'half-day'
    ).length;
    return Math.round((presentCount / attendance.length) * 100);
  }, [attendance]);

  const taskStatusData = useMemo(
    () => [
      { name: 'Pending', value: tasks.filter((t) => t.status === 'pending').length },
      { name: 'In Progress', value: tasks.filter((t) => t.status === 'in-progress').length },
      { name: 'Completed', value: tasks.filter((t) => t.status === 'completed').length }
    ],
    [tasks]
  );

  const departmentStats = useMemo(() => {
    return departments.map((dept) => {
      const empCount = users.filter(
        (u) => (u.department?._id || u.department) === dept._id
      ).length;
      const taskCount = tasks.filter(
        (t) => (t.department?._id || t.department) === dept._id
      ).length;
      return {
        id: dept._id,
        name: dept.name,
        employees: empCount,
        tasks: taskCount,
        managerName: dept.manager?.name || 'Unassigned'
      };
    });
  }, [departments, users, tasks]);

  const attendanceTrendData = useMemo(() => {
    const grouped = {};
    attendance.forEach((rec) => {
      const dayKey = new Date(rec.date).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric'
      });
      if (!grouped[dayKey]) {
        grouped[dayKey] = { date: dayKey, present: 0, absent: 0, rawDate: new Date(rec.date) };
      }
      if (rec.status === 'absent') grouped[dayKey].absent += 1;
      else grouped[dayKey].present += 1;
    });
    return Object.values(grouped)
      .sort((a, b) => a.rawDate - b.rawDate)
      .slice(-7);
  }, [attendance]);

  const upcomingTasks = useMemo(() => {
    return tasks
      .filter((t) => t.status !== 'completed')
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);
  }, [tasks]);

  const pendingLeaves = useMemo(
    () => leaves.filter((l) => l.status === 'pending').slice(0, 5),
    [leaves]
  );

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({ x, y });
  };

  return (
    <>
      {/* Welcome & 3D Laptop/Calendar/Charts Hero */}
      <section className="wt-page-hero">
        <div className="wt-page-hero-copy">
          <span className="auth-eyebrow">
            <Sparkles size={14} />
            Admin Command Center
          </span>
          <h1>Welcome back, {user?.name || 'Administrator'}</h1>
          <p>
            Live organization insights across {employees.length} employees, {managers.length}{' '}
            managers, {departments.length} departments, and {tasks.length} tracked tasks.
          </p>
          <div className="wt-hero-actions">
            <Link to="/admin/employees" className="btn-primary">
              <Users size={17} />
              <span>Manage Workforce</span>
              <span className="arrow-icon">
                <ArrowRight size={17} />
              </span>
            </Link>
            <Link to="/admin/tasks" className="arrow-button">
              <span>Manage Tasks</span>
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
            <div className="sphere-3d sphere-3d--coral illustration-object" style={{ width: 52, height: 52 }} />
          </div>

          <div
            className="parallax-layer"
            style={{
              bottom: 18,
              right: 22,
              transform: `translate3d(${parallax.x * -24}px, ${parallax.y * -16}px, 0)`
            }}
          >
            <div className="sphere-3d sphere-3d--lavender illustration-object" style={{ width: 54, height: 54 }} />
          </div>

          <div
            className="parallax-layer"
            style={{
              transform: `translate3d(${parallax.x * 12}px, ${parallax.y * 10}px, 0) rotateY(${parallax.x * 6}deg) rotateX(${parallax.y * -6}deg)`
            }}
          >
            <div className="workspace-3d-card illustration-object" style={{ width: 250 }}>
              <div className="workspace-card-top">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: '0.82rem' }}>
                  <Laptop size={16} color="#D9468F" />
                  Org Pulse
                </span>
                <span className="workspace-pill-tag">{attendanceRate}% Att.</span>
              </div>
              <div className="workspace-bars" style={{ height: 74 }}>
                <div className="workspace-bar" />
                <div className="workspace-bar" />
                <div className="workspace-bar" />
                <div className="workspace-bar" />
              </div>
              <div className="workspace-mini-row">
                <div className="workspace-mini-chip">{departments.length} Depts</div>
                <div className="workspace-mini-chip workspace-mini-chip--mint">
                  {pendingLeaves.length} Pending Leaves
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {errorMsg && (
        <div className="auth-alert auth-alert--error" role="alert">
          <AlertCircle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Top Summary StatCards */}
      <div className="stat-grid">
        <StatCard
          icon={Users}
          label="Total Employees"
          value={loading ? '...' : employees.length}
          subtitle={`${employees.filter((e) => e.status === 'active').length} active accounts`}
          tone="peach"
        />
        <StatCard
          icon={UserCheck}
          label="Total Managers"
          value={loading ? '...' : managers.length}
          subtitle={`${departments.length} departments`}
          tone="lavender"
        />
        <StatCard
          icon={CheckSquare}
          label="Total Tasks"
          value={loading ? '...' : tasks.length}
          subtitle={`${taskStatusData[2].value} completed`}
          tone="aqua"
        />
        <StatCard
          icon={CalendarCheck2}
          label="Attendance Rate"
          value={loading ? '...' : `${attendanceRate}%`}
          subtitle={`${attendance.length} logged records`}
          tone="mint"
        />
      </div>

      {/* Charts Row */}
      <div className="dashboard-grid-2">
        <GlassCard tint="lavender">
          <div className="section-header-row">
            <div>
              <h2>Department Workforce &amp; Tasks</h2>
              <p style={{ fontSize: '0.84rem' }}>Employees and tasks per department</p>
            </div>
            <Building2 size={20} color="#7955D9" />
          </div>

          <div className="chart-box">
            {departmentStats.length === 0 ? (
              <p style={{ paddingTop: 40, textAlign: 'center' }}>No departments created yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentStats}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(121,85,217,0.12)" />
                  <XAxis dataKey="name" tick={{ fill: '#172554', fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="employees" name="Employees" fill="#D9468F" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="tasks" name="Tasks" fill="#7955D9" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>

        <GlassCard tint="peach">
          <div className="section-header-row">
            <div>
              <h2>Task Completion Breakdown</h2>
              <p style={{ fontSize: '0.84rem' }}>Pending vs In Progress vs Completed</p>
            </div>
            <CheckSquare size={20} color="#FF746C" />
          </div>

          <div className="chart-box">
            {tasks.length === 0 ? (
              <p style={{ paddingTop: 40, textAlign: 'center' }}>No tasks available yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={taskStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={92}
                    paddingAngle={4}
                  >
                    {taskStatusData.map((entry, idx) => (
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

      {/* Attendance Trend + Pending Leaves & Upcoming Tasks */}
      <div className="dashboard-grid-2">
        <GlassCard tint="mint">
          <div className="section-header-row">
            <div>
              <h2>Attendance Trends</h2>
              <p style={{ fontSize: '0.84rem' }}>Recent check-in activity across logged days</p>
            </div>
            <Link to="/admin/attendance" className="arrow-button">
              <span>Full Log</span>
              <span className="arrow-icon">
                <ArrowRight size={14} />
              </span>
            </Link>
          </div>

          <div className="chart-box">
            {attendanceTrendData.length === 0 ? (
              <p style={{ paddingTop: 40, textAlign: 'center' }}>No attendance logs yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={attendanceTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(40,180,135,0.16)" />
                  <XAxis dataKey="date" tick={{ fill: '#172554', fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 12 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="present"
                    name="Present / Late / Half-day"
                    stroke="#28B487"
                    fill="#A7EBC9"
                  />
                  <Area type="monotone" dataKey="absent" name="Absent" stroke="#D9468F" fill="#FCE4EC" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>

        <GlassCard tint="rose">
          <div className="section-header-row">
            <div>
              <h2>Pending Leave Requests</h2>
              <p style={{ fontSize: '0.84rem' }}>Requests awaiting administrator/manager review</p>
            </div>
            <Link to="/admin/leaves" className="arrow-button">
              <span>Review All</span>
              <span className="arrow-icon">
                <ArrowRight size={14} />
              </span>
            </Link>
          </div>

          <div className="mini-list">
            {pendingLeaves.length === 0 ? (
              <p style={{ padding: '18px 0' }}>No pending leave requests right now.</p>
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
      </div>

      {/* Upcoming Tasks & Quick Actions */}
      <div className="dashboard-grid-2">
        <GlassCard>
          <div className="section-header-row">
            <div>
              <h2>Upcoming Task Deadlines</h2>
              <p style={{ fontSize: '0.84rem' }}>Open tasks sorted by nearest due date</p>
            </div>
            <Link to="/admin/tasks" className="arrow-button">
              <span>All Tasks</span>
              <span className="arrow-icon">
                <ArrowRight size={14} />
              </span>
            </Link>
          </div>

          <div className="mini-list">
            {upcomingTasks.length === 0 ? (
              <p style={{ padding: '14px 0' }}>All tasks are completed or none created yet.</p>
            ) : (
              upcomingTasks.map((task) => (
                <div key={task._id} className="mini-list-item">
                  <div>
                    <strong style={{ fontSize: '0.92rem' }}>{task.title}</strong>
                    <p style={{ fontSize: '0.8rem' }}>
                      Due {new Date(task.dueDate).toLocaleDateString()} &bull;{' '}
                      {task.department?.name || 'General'}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <span className={`status-badge status-badge--${task.priority}`}>
                      {task.priority}
                    </span>
                    <span className={`status-badge status-badge--${task.status}`}>
                      {task.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </GlassCard>

        <GlassCard tint="aqua">
          <div className="section-header-row">
            <div>
              <h2>Quick Admin Actions</h2>
              <p style={{ fontSize: '0.84rem' }}>Jump straight into any management module</p>
            </div>
            <CalendarOff size={20} color="#2CA5B8" />
          </div>
          <div className="quick-actions-row">
            <Link to="/admin/employees" className="arrow-button">
              <span>Add / Manage Employees</span>
              <span className="arrow-icon"><ArrowRight size={14} /></span>
            </Link>
            <Link to="/admin/managers" className="arrow-button">
              <span>Add / Manage Managers</span>
              <span className="arrow-icon"><ArrowRight size={14} /></span>
            </Link>
            <Link to="/admin/departments" className="arrow-button">
              <span>Manage Departments</span>
              <span className="arrow-icon"><ArrowRight size={14} /></span>
            </Link>
            <Link to="/admin/tasks" className="arrow-button">
              <span>Create &amp; Track Tasks</span>
              <span className="arrow-icon"><ArrowRight size={14} /></span>
            </Link>
            <Link to="/notifications" className="arrow-button">
              <span>Send Announcement</span>
              <span className="arrow-icon"><ArrowRight size={14} /></span>
            </Link>
          </div>
        </GlassCard>
      </div>
    </>
  );
}

export default AdminDashboard;
