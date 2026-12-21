import React from 'react';

function StatCard({ icon: Icon, label, value, subtitle, tone = 'peach' }) {
  return (
    <div className={`stat-card stat-card--${tone}`}>
      <div className="stat-card-header">
        <span className="stat-card-label">{label}</span>
        {Icon && (
          <span className={`stat-card-icon stat-card-icon--${tone}`}>
            <Icon size={20} />
          </span>
        )}
      </div>
      <div className="stat-card-value">{value}</div>
      {subtitle && <p className="stat-card-subtitle">{subtitle}</p>}
    </div>
  );
}

export default StatCard;
