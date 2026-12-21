import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Building2,
  CalendarCheck2,
  CalendarOff,
  CheckSquare,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  User,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import { getRoleDashboardPath, useAuth } from '../context/AuthContext';

const ROLE_NAV_CONFIG = {
  admin: [
    { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    {
      label: 'People',
      icon: Users,
      children: [
        { label: 'Employees', to: '/admin/employees', icon: Users },
        { label: 'Managers', to: '/admin/managers', icon: UserCheck },
        { label: 'Departments', to: '/admin/departments', icon: Building2 }
      ]
    },
    {
      label: 'Operations',
      icon: CheckSquare,
      children: [
        { label: 'Tasks', to: '/admin/tasks', icon: CheckSquare },
        { label: 'Attendance', to: '/admin/attendance', icon: CalendarCheck2 },
        { label: 'Leaves', to: '/admin/leaves', icon: CalendarOff }
      ]
    },
    { label: 'Notifications', to: '/notifications', icon: Bell }
  ],
  manager: [
    { label: 'Dashboard', to: '/manager/dashboard', icon: LayoutDashboard },
    { label: 'My Team', to: '/manager/team', icon: Users },
    { label: 'Assign Tasks', to: '/manager/assign-tasks', icon: CheckSquare },
    { label: 'Task Progress', to: '/manager/task-progress', icon: CalendarCheck2 },
    { label: 'Leave Approvals', to: '/manager/leave-approvals', icon: CalendarOff }
  ],
  employee: [
    { label: 'Dashboard', to: '/employee/dashboard', icon: LayoutDashboard },
    { label: 'My Tasks', to: '/employee/tasks', icon: CheckSquare },
    { label: 'My Attendance', to: '/employee/attendance', icon: CalendarCheck2 },
    { label: 'Apply Leave', to: '/employee/apply-leave', icon: CalendarOff },
    { label: 'Notifications', to: '/notifications', icon: Bell }
  ]
};

function TopNavbar({ unreadCount = 0, recentNotifications = [] }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const navRef = useRef(null);

  const [openMenu, setOpenMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const role = user?.role || 'employee';
  const navItems = ROLE_NAV_CONFIG[role] || ROLE_NAV_CONFIG.employee;

  // Close popovers on route change
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [location.pathname]);

  // Close popovers when clicking outside
  useEffect(() => {
    const handleOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const quickJumpTargets = useMemo(() => {
    const flattened = [];
    navItems.forEach((item) => {
      if (item.children) {
        item.children.forEach((child) => flattened.push(child));
      } else {
        flattened.push(item);
      }
    });
    flattened.push({ label: 'My Profile', to: '/profile', icon: User });
    if (!flattened.some((x) => x.to === '/notifications')) {
      flattened.push({ label: 'Notifications', to: '/notifications', icon: Bell });
    }
    return flattened;
  }, [navItems]);

  const filteredTargets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return quickJumpTargets.filter((item) => item.label.toLowerCase().includes(q));
  }, [quickJumpTargets, searchQuery]);

  const initials = useMemo(() => {
    const name = user?.name || 'WT';
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
  }, [user?.name]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    if (filteredTargets.length > 0) {
      navigate(filteredTargets[0].to);
    } else {
      navigate(`/notifications?q=${encodeURIComponent(q)}`);
    }
    setSearchQuery('');
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="wt-navbar-outer" ref={navRef}>
      <nav className="wt-navbar" aria-label="Primary WorkTrack Navigation">
        {/* Left: Logo & Brand */}
        <Link to={getRoleDashboardPath(role)} className="wt-nav-brand">
          <span className="wt-nav-logo">W</span>
          <span className="wt-nav-brand-text">
            <span className="wt-nav-title">WorkTrack</span>
            <span className="wt-nav-role-tag">{role}</span>
          </span>
        </Link>

        {/* Middle: Horizontal Role-Based Navigation Links */}
        <div className="wt-nav-links">
          {navItems.map((item) => {
            const Icon = item.icon;
            if (item.children) {
              const isChildActive = item.children.some((c) => location.pathname === c.to);
              const isOpen = openMenu === item.label;
              return (
                <div key={item.label} className="wt-nav-dropdown">
                  <button
                    type="button"
                    className={`wt-nav-dropdown-btn ${
                      isChildActive ? 'wt-nav-dropdown-btn--active' : ''
                    }`}
                    onClick={() => setOpenMenu(isOpen ? null : item.label)}
                    aria-expanded={isOpen}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                    <ChevronDown size={14} />
                  </button>

                  {isOpen && (
                    <div className="wt-dropdown-panel">
                      {item.children.map((child) => {
                        const ChildIcon = child.icon;
                        const active = location.pathname === child.to;
                        return (
                          <Link
                            key={child.to}
                            to={child.to}
                            className={`wt-dropdown-item ${active ? 'wt-dropdown-item--active' : ''}`}
                          >
                            <ChildIcon size={16} />
                            <span>{child.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `wt-nav-link ${isActive ? 'wt-nav-link--active' : ''}`
                }
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Right: Search, Bell, Profile Dropdown, Mobile Menu */}
        <div className="wt-nav-actions">
          <div className="wt-nav-search-wrap">
            <form className="wt-nav-search-box" onSubmit={handleSearchSubmit}>
              <Search size={15} style={{ color: 'var(--color-deep-purple)', flexShrink: 0 }} />
              <input
                type="text"
                placeholder="Quick jump or search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Quick navigation search"
              />
            </form>

            {searchQuery.trim() && (
              <div className="wt-nav-search-results">
                {filteredTargets.length > 0 ? (
                  filteredTargets.map((target) => {
                    const TargetIcon = target.icon;
                    return (
                      <button
                        key={target.to}
                        type="button"
                        className="wt-dropdown-item"
                        onClick={() => {
                          navigate(target.to);
                          setSearchQuery('');
                        }}
                      >
                        <TargetIcon size={15} />
                        <span>{target.label}</span>
                      </button>
                    );
                  })
                ) : (
                  <button
                    type="button"
                    className="wt-dropdown-item"
                    onClick={() => {
                      navigate(`/notifications?q=${encodeURIComponent(searchQuery.trim())}`);
                      setSearchQuery('');
                    }}
                  >
                    <Search size={15} />
                    <span>Search notifications for &ldquo;{searchQuery.trim()}&rdquo;</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Notification Bell */}
          <div className="wt-nav-dropdown">
            <button
              type="button"
              className="wt-icon-pill-btn"
              onClick={() => setOpenMenu(openMenu === 'bell' ? null : 'bell')}
              aria-label="Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="wt-bell-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
              )}
            </button>

            {openMenu === 'bell' && (
              <div className="wt-notif-popover">
                <div className="wt-notif-popover-header">
                  <strong style={{ fontSize: '0.9rem' }}>Notifications</strong>
                  <span className="status-badge status-badge--pending">{unreadCount} unread</span>
                </div>

                {recentNotifications.length === 0 ? (
                  <p style={{ fontSize: '0.84rem', padding: '12px 4px', textAlign: 'center' }}>
                    You are all caught up!
                  </p>
                ) : (
                  recentNotifications.slice(0, 4).map((item) => (
                    <div
                      key={item._id}
                      className={`wt-notif-popover-item ${
                        !item.isRead ? 'wt-notif-popover-item--unread' : ''
                      }`}
                      onClick={() => navigate('/notifications')}
                    >
                      <div style={{ fontSize: '0.83rem', fontWeight: 700, color: 'var(--color-navy)' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--color-navy-muted)', marginTop: 2 }}>
                        {item.message}
                      </div>
                    </div>
                  ))
                )}

                <Link
                  to="/notifications"
                  className="arrow-button"
                  style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
                >
                  <span>View All Notifications</span>
                  <span className="arrow-icon">
                    <ArrowRight size={14} />
                  </span>
                </Link>
              </div>
            )}
          </div>

          {/* Profile Avatar & Dropdown */}
          <div className="wt-nav-dropdown">
            <button
              type="button"
              className="wt-profile-trigger"
              onClick={() => setOpenMenu(openMenu === 'profile' ? null : 'profile')}
              aria-expanded={openMenu === 'profile'}
            >
              <span className="wt-avatar-circle">{initials}</span>
              <span className="wt-profile-name">{user?.name || 'User'}</span>
              <ChevronDown size={14} />
            </button>

            {openMenu === 'profile' && (
              <div className="wt-dropdown-panel wt-dropdown-panel--right">
                <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(121,85,217,0.12)' }}>
                  <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--color-navy)' }}>
                    {user?.name}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--color-navy-muted)' }}>
                    {user?.email}
                  </div>
                </div>

                <Link
                  to="/profile"
                  className={`wt-dropdown-item ${
                    location.pathname === '/profile' ? 'wt-dropdown-item--active' : ''
                  }`}
                >
                  <User size={16} />
                  <span>My Profile</span>
                </Link>

                <Link
                  to="/notifications"
                  className={`wt-dropdown-item ${
                    location.pathname === '/notifications' ? 'wt-dropdown-item--active' : ''
                  }`}
                >
                  <Bell size={16} />
                  <span>Notifications</span>
                </Link>

                <button
                  type="button"
                  className="wt-dropdown-item wt-dropdown-item--danger"
                  onClick={handleLogout}
                >
                  <LogOut size={16} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>

          {/* Responsive Top Mobile Toggle */}
          <button
            type="button"
            className="wt-mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </nav>

      {/* Top-Down Mobile Menu (Never a left sidebar) */}
      {mobileOpen && (
        <div className="wt-mobile-dropdown">
          {quickJumpTargets.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`wt-dropdown-item ${active ? 'wt-dropdown-item--active' : ''}`}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            className="wt-dropdown-item wt-dropdown-item--danger"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </header>
  );
}

export default TopNavbar;
