import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  CalendarCheck2,
  CalendarOff,
  CheckCircle2,
  CheckSquare,
  Clock,
  Sparkles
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
  checkInToday,
  checkOutToday,
  getEmployeeDashboard,
  getMyNotifications,
  getMyTasks
} from '../../services/employeeService';
import { useAuth } from '../../context/AuthContext';

const PIE_COLORS = ['#FF746C', '#9DD9EC', '#34B38A'];

function EmployeeDashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [attendanceBusy, setAttendanceBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [dash, myTasks, myNotifs] = await Promise.all([
        getEmployeeDashboard(),
        getMyTasks(),
        getMyNotifications()
      ]);
      setDashboard(dash);
      setTasks(Array.isArray(myTasks) ? myTasks : []);
      setNotifications(Array.isArray(myNotifs) ? myNotifs : []);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load employee dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const taskSummary = dashboard?.taskSummary || {
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0
  };
  const attendanceSummary = dashboard?.attendanceSummary || {
    present: 0,
    late: 0,
    halfDay: 0,
    absent: 0,
    totalHours: 0,
    today: null
  };
  const leaveSummary = dashboard?.leaveSummary || {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  };

  const taskPieData = useMemo(
    () => [
      { name: 'Pending', value: taskSummary.pending },
      { name: 'In Progress', value: taskSummary.inProgress },
      { name: 'Completed', value: taskSummary.completed }
    ],
    [taskSummary.pending, taskSummary.inProgress, taskSummary.completed]
  );

  const attendanceChartData = useMemo(
    () => [
      { label: 'Present', count: attendanceSummary.present },
      { label: 'Late', count: attendanceSummary.late },
      { label: 'Half-Day', count: attendanceSummary.halfDay },
      { label: 'Absent', count: attendanceSummary.absent }
    ],
    [
      attendanceSummary.present,
      attendanceSummary.late,
      attendanceSummary.halfDay,
      attendanceSummary.absent
    ]
  );

  const upcomingDeadlines = useMemo(
    () => tasks.filter((t) => t.status !== 'completed').slice(0, 5),
    [tasks]
  );

  const handleQuickCheckIn = async () => {
    setAttendanceBusy(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const res = await checkInToday();
      setStatusMsg(res?.message || 'Checked in successfully!');
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Unable to check in');
    } finally {
      setAttendanceBusy(false);
    }
  };

  const handleQuickCheckOut = async () => {
    setAttendanceBusy(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const res = await checkOutToday();
      setStatusMsg(res?.message || 'Checked out successfully!');
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Unable to check out');
    } finally {
      setAttendanceBusy(false);
    }
  };

  const todayRecord = attendanceSummary.today;
  const canCheckIn = !todayRecord;
  const canCheckOut = Boolean(todayRecord?.checkIn && !todayRecord?.checkOut);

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
            Employee Productivity Portal
          </span>
          <h1>Welcome, {dashboard?.profile?.name || user?.name || 'Team Member'}</h1>
          <p>
            Stay on top of your {taskSummary.total} assigned tasks, daily attendance check-ins,
            and leave applications.
          </p>

          <div className="wt-hero-actions">
            {canCheckIn && (
              <button
                type="button"
                className="btn-primary"
                onClick={handleQuickCheckIn}
                disabled={attendanceBusy}
              >
                <Clock size={17} />
                <span>{attendanceBusy ? 'Checking in...' : 'Check In Now'}</span>
                <span className="arrow-icon">
                  <ArrowRight size={17} />
                </span>
              </button>
            )}

            {canCheckOut && (
              <button
                type="button"
                className="btn-primary"
                onClick={handleQuickCheckOut}
                disabled={attendanceBusy}
              >
                <Clock size={17} />
                <span>{attendanceBusy ? 'Checking out...' : 'Check Out Now'}</span>
                <span className="arrow-icon">
                  <ArrowRight size={17} />
                </span>
              </button>
            )}

            <Link to="/employee/tasks" className="arrow-button">
              <span>View My Tasks</span>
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
              transform: `translate3d(${parallax.x * -22}px, ${parallax.y * -16}px, 0)`
            }}
          >
            <div className="sphere-3d sphere-3d--mint illustration-object" style={{ width: 54, height: 54 }} />
          </div>
          <div
            className="parallax-layer"
            style={{
              transform: `translate3d(${parallax.x * 12}px, ${parallax.y * 10}px, 0) rotateY(${parallax.x * 6}deg) rotateX(${parallax.y * -6}deg)`
            }}
          >
            <div className="workspace-3d-card illustration-object" style={{ width: 250 }}>
              <div className="workspace-card-top">
                <strong style={{ fontSize: '0.84rem' }}>Today&apos;s Status</strong>
                <span className="workspace-pill-tag">
                  {todayRecord?.checkOut
                    ? 'Day Done'
                    : todayRecord?.checkIn
                      ? 'Checked In'
                      : 'Not Checked In'}
                </span>
              </div>
              <div className="workspace-mini-row" style={{ marginBottom: 10 }}>
                <div className="workspace-mini-chip">
                  {attendanceSummary.totalHours} hrs/mo
                </div>
                <div className="workspace-mini-chip workspace-mini-chip--mint">
                  {taskSummary.completed} Done
                </div>
              </div>
              <div className="collab-task-item">
                <span>Unread Alerts</span>
                <strong>{dashboard?.unreadNotifications ?? 0}</strong>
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
      {statusMsg && (
        <div className="auth-alert auth-alert--success">
          <CheckCircle2 size={18} />
          <span>{statusMsg}</span>
        </div>
      )}

      <div className="stat-grid">
        <StatCard
          icon={CheckSquare}
          label="My Assigned Tasks"
          value={loading ? '...' : taskSummary.total}
          subtitle={`${taskSummary.pending} pending, ${taskSummary.inProgress} active`}
          tone="peach"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed Tasks"
          value={loading ? '...' : taskSummary.completed}
          subtitle="Keep up the momentum"
          tone="mint"
        />
        <StatCard
          icon={CalendarCheck2}
          label="Month Attendance"
          value={loading ? '...' : `${attendanceSummary.present} days`}
          subtitle={`${attendanceSummary.totalHours} total hours logged`}
          tone="aqua"
        />
        <StatCard
          icon={CalendarOff}
          label="Leave Requests"
          value={loading ? '...' : leaveSummary.total}
          subtitle={`${leaveSummary.approved} approved, ${leaveSummary.pending} pending`}
          tone="lavender"
        />
      </div>

      <div className="dashboard-grid-2">
        <GlassCard tint="peach">
          <div className="section-header-row">
            <div>
              <h2>My Task Progress</h2>
              <p style={{ fontSize: '0.84rem' }}>Pending vs In Progress vs Completed</p>
            </div>
            <Link to="/employee/tasks" className="arrow-button">
              <span>My Tasks</span>
              <span className="arrow-icon"><ArrowRight size={14} /></span>
            </Link>
          </div>
          <div className="chart-box">
            {taskSummary.total === 0 ? (
              <p style={{ paddingTop: 40, textAlign: 'center' }}>No tasks assigned to you yet.</p>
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

        <GlassCard tint="mint">
          <div className="section-header-row">
            <div>
              <h2>Monthly Attendance Summary</h2>
              <p style={{ fontSize: '0.84rem' }}>This month&apos;s presence breakdown</p>
            </div>
            <Link to="/employee/attendance" className="arrow-button">
              <span>History</span>
              <span className="arrow-icon"><ArrowRight size={14} /></span>
            </Link>
          </div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(40,180,135,0.16)" />
                <XAxis dataKey="label" tick={{ fill: '#172554', fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="Days" fill="#28B487" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      <div className="dashboard-grid-2">
        <GlassCard>
          <div className="section-header-row">
            <div>
              <h2>Upcoming Deadlines</h2>
              <p style={{ fontSize: '0.84rem' }}>Your open tasks ordered by due date</p>
            </div>
          </div>
          <div className="mini-list">
            {upcomingDeadlines.length === 0 ? (
              <p style={{ padding: '14px 0' }}>No upcoming deadlines!</p>
            ) : (
              upcomingDeadlines.map((task) => (
                <div key={task._id} className="mini-list-item">
                  <div>
                    <strong style={{ fontSize: '0.92rem' }}>{task.title}</strong>
                    <p style={{ fontSize: '0.8rem' }}>
                      Due {new Date(task.dueDate).toLocaleDateString()} &bull;{' '}
                      {task.department?.name || 'General'}
                    </p>
                  </div>
                  <span className={`status-badge status-badge--${task.priority}`}>
                    {task.priority}
                  </span>
                </div>
              ))
            )}
          </div>
        </GlassCard>

        <GlassCard tint="lavender">
          <div className="section-header-row">
            <div>
              <h2>Recent Notifications</h2>
              <p style={{ fontSize: '0.84rem' }}>Latest alerts sent to you</p>
            </div>
            <Link to="/notifications" className="arrow-button">
              <span>All Alerts</span>
              <span className="arrow-icon"><ArrowRight size={14} /></span>
            </Link>
          </div>
          <div className="mini-list">
            {notifications.length === 0 ? (
              <p style={{ padding: '14px 0' }}>No notifications yet.</p>
            ) : (
              notifications.slice(0, 5).map((notif) => (
                <div key={notif._id} className="mini-list-item">
                  <div>
                    <strong style={{ fontSize: '0.9rem' }}>
                      <Bell size={13} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                      {notif.title}
                    </strong>
                    <p style={{ fontSize: '0.8rem' }}>{notif.message}</p>
                  </div>
                  <span
                    className={`status-badge ${
                      notif.isRead ? 'status-badge--approved' : 'status-badge--pending'
                    }`}
                  >
                    {notif.isRead ? 'Read' : 'New'}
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

export default EmployeeDashboard;
