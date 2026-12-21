import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  BellRing,
  Check,
  CheckCheck,
  Plus,
  Trash2
} from 'lucide-react';
import GlassCard from '../../components/GlassCard';
import SearchBar from '../../components/SearchBar';
import Modal from '../../components/Modal';
import {
  createNotification,
  deleteNotification,
  getNotifications,
  markAllNotificationsRead,
  updateNotification
} from '../../services/notificationService';
import { getAllUsers, getEmployees } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';

const TYPE_FILTERS = ['all', 'task', 'attendance', 'leave', 'announcement', 'general'];

function Notifications() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const canSend = user?.role === 'admin' || user?.role === 'manager';

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all | unread | read
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  // Send notification modal (Admin / Manager)
  const [modalOpen, setModalOpen] = useState(false);
  const [recipients, setRecipients] = useState([]);
  const [newNotif, setNewNotif] = useState({
    recipient: '',
    title: '',
    message: '',
    type: 'announcement'
  });
  const [sendError, setSendError] = useState('');
  const [sending, setSending] = useState(false);

  const emitRefresh = () => {
    window.dispatchEvent(new Event('worktrack:notifications-updated'));
  };

  const fetchList = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await getNotifications();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      setErrorMsg(err.message || 'Unable to load notifications');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null) {
      setSearchQuery(qParam);
    }
  }, [searchParams]);

  const openSendModal = async () => {
    setSendError('');
    setModalOpen(true);
    if (recipients.length === 0) {
      try {
        const list = user?.role === 'admin' ? await getAllUsers() : await getEmployees();
        setRecipients(Array.isArray(list) ? list : []);
      } catch (err) {
        setSendError(err.message || 'Failed to load recipients');
      }
    }
  };

  const handleToggleRead = async (item) => {
    try {
      await updateNotification(item._id, { isRead: !item.isRead });
      setNotifications((prev) =>
        prev.map((n) => (n._id === item._id ? { ...n, isRead: !item.isRead } : n))
      );
      emitRefresh();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update notification');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      emitRefresh();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to mark notifications as read');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      emitRefresh();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete notification');
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setSendError('');

    if (!newNotif.recipient) {
      setSendError('Please select a recipient');
      return;
    }
    if (newNotif.title.trim().length < 3) {
      setSendError('Title must be at least 3 characters');
      return;
    }
    if (newNotif.message.trim().length < 5) {
      setSendError('Message must be at least 5 characters');
      return;
    }

    setSending(true);
    try {
      await createNotification({
        recipient: newNotif.recipient,
        title: newNotif.title.trim(),
        message: newNotif.message.trim(),
        type: newNotif.type
      });
      setNewNotif({ recipient: '', title: '', message: '', type: 'announcement' });
      setModalOpen(false);
      await fetchList();
      emitRefresh();
    } catch (err) {
      setSendError(err.message || 'Failed to send notification');
    } finally {
      setSending(false);
    }
  };

  const filteredNotifications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notifications.filter((item) => {
      if (statusFilter === 'unread' && item.isRead) return false;
      if (statusFilter === 'read' && !item.isRead) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (q) {
        const hay = `${item.title} ${item.message} ${item.type} ${item.recipient?.name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [notifications, statusFilter, typeFilter, searchQuery]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({ x, y });
  };

  return (
    <>
      {/* Hero with 3D Notification Bell Illustration */}
      <section className="wt-page-hero">
        <div className="wt-page-hero-copy">
          <span className="auth-eyebrow">
            <BellRing size={14} />
            Notification Center
          </span>
          <h1>Stay synced with every update</h1>
          <p>
            Track task assignments, leave review updates, and team announcements in real time.
            You currently have <strong>{unreadCount}</strong> unread notification
            {unreadCount === 1 ? '' : 's'}.
          </p>

          <div className="wt-hero-actions">
            <button
              type="button"
              className="arrow-button"
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0}
            >
              <CheckCheck size={16} />
              <span>Mark All as Read</span>
              <span className="arrow-icon">
                <ArrowRight size={15} />
              </span>
            </button>

            {canSend && (
              <button type="button" className="btn-primary" onClick={openSendModal}>
                <Plus size={17} />
                <span>Send Notification</span>
              </button>
            )}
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
              right: 26,
              transform: `translate3d(${parallax.x * -22}px, ${parallax.y * 16}px, 0)`
            }}
          >
            <div className="sphere-3d sphere-3d--lavender illustration-object" style={{ width: 52, height: 52 }} />
          </div>

          <div
            className="parallax-layer"
            style={{
              bottom: 18,
              left: 24,
              transform: `translate3d(${parallax.x * 22}px, ${parallax.y * -18}px, 0)`
            }}
          >
            <div className="sphere-3d sphere-3d--aqua illustration-object" style={{ width: 48, height: 48 }} />
          </div>

          <div
            className="parallax-layer"
            style={{
              transform: `translate3d(${parallax.x * 14}px, ${parallax.y * 12}px, 0) rotate(${parallax.x * 8}deg)`
            }}
          >
            <div className="bell-3d-wrap illustration-object">
              <Bell size={48} />
            </div>
          </div>

          <div
            className="parallax-layer"
            style={{
              bottom: 18,
              right: 18,
              transform: `translate3d(${parallax.x * 18}px, ${parallax.y * 14}px, 0)`
            }}
          >
            <div className="floating-stat-chip illustration-object">
              <span className="chip-icon-dot">{unreadCount}</span>
              <span>Unread Alerts</span>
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

      {/* Filter & Search Toolbar */}
      <GlassCard>
        <div className="notif-toolbar">
          <div className="notif-filter-pills">
            {['all', 'unread', 'read'].map((status) => (
              <button
                key={status}
                type="button"
                className={`filter-pill-btn ${
                  statusFilter === status ? 'filter-pill-btn--active' : ''
                }`}
                onClick={() => setStatusFilter(status)}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}

            <select
              className="wt-select"
              style={{ width: 'auto', padding: '8px 14px' }}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by notification type"
            >
              {TYPE_FILTERS.map((t) => (
                <option key={t} value={t}>
                  {t === 'all' ? 'All Types' : t.charAt(0).toUpperCase() + t.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search notifications..."
            ariaLabel="Search notifications"
          />
        </div>

        <div className="notif-list" style={{ marginTop: 20 }}>
          {loading ? (
            <p style={{ padding: 16, fontWeight: 600 }}>Loading notifications...</p>
          ) : filteredNotifications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 12px' }}>
              <Bell size={34} style={{ color: 'var(--color-deep-purple)', marginBottom: 8 }} />
              <p style={{ fontWeight: 700, color: 'var(--color-navy)' }}>
                No matching notifications found
              </p>
              <p style={{ fontSize: '0.86rem' }}>
                Try clearing filters or check back later for new updates.
              </p>
            </div>
          ) : (
            filteredNotifications.map((item) => (
              <div
                key={item._id}
                className={`notif-item-card ${!item.isRead ? 'notif-item-card--unread' : ''}`}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
                    <strong style={{ fontSize: '1rem', color: 'var(--color-navy)' }}>
                      {item.title}
                    </strong>
                    <span className={`status-badge status-badge--${item.type || 'general'}`}>
                      {item.type || 'general'}
                    </span>
                    {!item.isRead && (
                      <span className="status-badge status-badge--pending">Unread</span>
                    )}
                  </div>

                  <p style={{ fontSize: '0.91rem', marginBottom: 8 }}>{item.message}</p>

                  <div style={{ fontSize: '0.78rem', color: 'var(--color-navy-muted)', fontWeight: 600 }}>
                    {user?.role === 'admin' && item.recipient?.name && (
                      <span>To: {item.recipient.name} &bull; </span>
                    )}
                    {item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}
                  </div>
                </div>

                <div className="notif-item-actions">
                  <button
                    type="button"
                    className="wt-soft-icon-btn"
                    title={item.isRead ? 'Mark as unread' : 'Mark as read'}
                    onClick={() => handleToggleRead(item)}
                  >
                    <Check size={16} />
                  </button>
                  <button
                    type="button"
                    className="wt-soft-icon-btn wt-soft-icon-btn--danger"
                    title="Delete notification"
                    onClick={() => handleDelete(item._id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </GlassCard>

      {/* Admin / Manager Create Notification Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Send Notification"
        subtitle="Send a real-time alert or announcement to a team member."
      >
        {sendError && (
          <div className="auth-alert auth-alert--error" role="alert">
            <AlertCircle size={18} />
            <span>{sendError}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleCreateSubmit}>
          <div className="form-field">
            <label htmlFor="notif-recipient">Recipient</label>
            <select
              id="notif-recipient"
              className="wt-select"
              value={newNotif.recipient}
              onChange={(e) => setNewNotif((prev) => ({ ...prev, recipient: e.target.value }))}
            >
              <option value="">Select user...</option>
              {recipients.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.name} ({r.role}) &mdash; {r.email}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="notif-type">Category</label>
            <select
              id="notif-type"
              className="wt-select"
              value={newNotif.type}
              onChange={(e) => setNewNotif((prev) => ({ ...prev, type: e.target.value }))}
            >
              <option value="announcement">Announcement</option>
              <option value="task">Task</option>
              <option value="attendance">Attendance</option>
              <option value="leave">Leave</option>
              <option value="general">General</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="notif-title">Title</label>
            <div className="input-wrapper">
              <input
                id="notif-title"
                type="text"
                style={{ paddingLeft: 14 }}
                placeholder="Notification title"
                value={newNotif.title}
                onChange={(e) => setNewNotif((prev) => ({ ...prev, title: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="notif-message">Message</label>
            <textarea
              id="notif-message"
              className="wt-textarea"
              rows={3}
              placeholder="Write your message..."
              value={newNotif.message}
              onChange={(e) => setNewNotif((prev) => ({ ...prev, message: e.target.value }))}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={sending}>
            <span>{sending ? 'Sending...' : 'Send Notification'}</span>
            <span className="arrow-icon">
              <ArrowRight size={17} />
            </span>
          </button>
        </form>
      </Modal>
    </>
  );
}

export default Notifications;
