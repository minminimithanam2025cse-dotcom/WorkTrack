import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Mail, Phone, Users } from 'lucide-react';
import GlassCard from '../../components/GlassCard';
import SearchBar from '../../components/SearchBar';
import { getTeamAttendance, getTeamMembers, getTeamTasks } from '../../services/managerService';

const TINTS = ['peach', 'lavender', 'mint', 'aqua', 'rose'];

function MyTeam() {
  const [team, setTeam] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let isMounted = true;
    async function loadTeam() {
      setLoading(true);
      setErrorMsg('');
      try {
        const todayStr = new Date().toISOString().split('T')[0];
        const [teamList, taskList, attList] = await Promise.all([
          getTeamMembers(),
          getTeamTasks(),
          getTeamAttendance({ date: todayStr })
        ]);
        if (!isMounted) return;
        setTeam(Array.isArray(teamList) ? teamList : []);
        setTasks(Array.isArray(taskList) ? taskList : []);
        setAttendance(Array.isArray(attList) ? attList : []);
      } catch (err) {
        if (isMounted) setErrorMsg(err.message || 'Failed to load team members');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadTeam();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredTeam = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return team.filter((member) => {
      if (!q) return true;
      return `${member.name} ${member.email} ${member.employeeId || ''} ${member.department?.name || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [team, searchQuery]);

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
            My Direct Team &amp; Department
          </span>
          <h1>My Team</h1>
          <p>
            View team member profiles, today&apos;s attendance status, and individual task
            completion progress.
          </p>
          <div className="wt-hero-actions">
            <Link to="/manager/assign-tasks" className="btn-primary">
              <span>Assign Task to Team</span>
              <span className="arrow-icon">
                <ArrowRight size={17} />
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
              top: 14,
              left: 20,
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
            <div className="collab-3d-card illustration-object" style={{ width: 250 }}>
              <div className="collab-avatars">
                <div className="collab-avatar-3d collab-avatar-3d--1">T1</div>
                <div className="collab-avatar-3d collab-avatar-3d--2">T2</div>
                <div className="collab-avatar-3d collab-avatar-3d--3">T3</div>
              </div>
              <div className="collab-task-item">
                <span>Team Size</span>
                <strong>{team.length} Members</strong>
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
          <h2>Team Directory ({filteredTeam.length})</h2>
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search team members..."
          />
        </div>

        {loading ? (
          <p style={{ fontWeight: 600 }}>Loading your team...</p>
        ) : filteredTeam.length === 0 ? (
          <p style={{ padding: '20px 0' }}>No team members found.</p>
        ) : (
          <div className="dept-card-grid">
            {filteredTeam.map((member, index) => {
              const memberTasks = tasks.filter((t) =>
                (t.assignedTo || []).some((a) => (a._id || a) === member._id)
              );
              const doneCount = memberTasks.filter((t) => t.status === 'completed').length;
              const pct = memberTasks.length
                ? Math.round((doneCount / memberTasks.length) * 100)
                : 0;
              const todayAtt = attendance.find(
                (a) => (a.employee?._id || a.employee) === member._id
              );

              return (
                <GlassCard key={member._id} tint={TINTS[index % TINTS.length]} hoverable>
                  <div className="section-header-row" style={{ marginBottom: 10 }}>
                    <div>
                      <h3 style={{ fontSize: '1.08rem', fontWeight: 800 }}>{member.name}</h3>
                      <span style={{ fontSize: '0.78rem', color: 'var(--color-navy-muted)' }}>
                        {member.employeeId || 'Employee'} &bull;{' '}
                        {member.department?.name || 'No Dept'}
                      </span>
                    </div>
                    <span
                      className={`status-badge status-badge--${
                        todayAtt?.status || member.status || 'active'
                      }`}
                    >
                      {todayAtt ? `Today: ${todayAtt.status}` : member.status}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.84rem', marginBottom: 14 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Mail size={14} color="#7955D9" />
                      {member.email}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Phone size={14} color="#D9468F" />
                      {member.phone}
                    </span>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, marginBottom: 6 }}>
                      <span>Task Completion</span>
                      <span>
                        {doneCount}/{memberTasks.length} ({pct}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </GlassCard>
    </>
  );
}

export default MyTeam;
