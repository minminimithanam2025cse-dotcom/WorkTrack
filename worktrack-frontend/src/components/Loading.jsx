import React from 'react';
import CloudBackground from './CloudBackground';

function Loading({ message = 'Loading WorkTrack...' }) {
  return (
    <div className="loading-screen">
      <CloudBackground />
      <div className="loading-glass-box" role="status" aria-live="polite">
        <div className="loading-spinner" />
        <p style={{ fontWeight: 700, color: 'var(--color-navy)' }}>{message}</p>
      </div>
    </div>
  );
}

export default Loading;
