import React from 'react';
import './ProgressBar.css';

export function ProgressBar({ 
  value = 0, 
  max = 100, 
  label, 
  variant = 'primary',
  className = ''
}) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={`progress-wrapper progress-${variant} ${className}`}>
      {(label || label === '') && (
        <div className="progress-header">
          <span>{label}</span>
          <span>{Math.round(percentage)}%</span>
        </div>
      )}
      <div className="progress-track">
        <div 
          className="progress-fill" 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
}
