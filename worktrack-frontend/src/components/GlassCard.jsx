import React from 'react';

function GlassCard({ children, tint = 'default', className = '', hoverable = false, ...rest }) {
  const classes = [
    'glass-card',
    tint !== 'default' ? `glass-card--${tint}` : '',
    hoverable ? 'glass-card--hoverable' : '',
    className
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...rest}>
      {children}
    </div>
  );
}

export default GlassCard;
