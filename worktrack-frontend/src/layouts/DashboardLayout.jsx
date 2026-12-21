import React, { useCallback, useEffect, useState } from 'react';
import CloudBackground from '../components/CloudBackground';
import TopNavbar from '../components/TopNavbar';
import Footer from '../components/Footer';
import { getNotifications } from '../services/notificationService';
import { useAuth } from '../context/AuthContext';

function DashboardLayout({ children }) {
  const { isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);

  const refreshNotificationSummary = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const list = await getNotifications();
      if (Array.isArray(list)) {
        setNotifications(list);
      }
    } catch {
      // Keep navbar resilient if notifications momentarily fail to load.
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshNotificationSummary();
  }, [refreshNotificationSummary]);

  useEffect(() => {
    const handler = () => refreshNotificationSummary();
    window.addEventListener('worktrack:notifications-updated', handler);
    return () => window.removeEventListener('worktrack:notifications-updated', handler);
  }, [refreshNotificationSummary]);

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return (
    <div className="wt-layout-shell">
      <CloudBackground />
      <TopNavbar unreadCount={unreadCount} recentNotifications={notifications} />
      <main className="wt-main-container">{children}</main>
      <Footer />
    </div>
  );
}

export default DashboardLayout;
