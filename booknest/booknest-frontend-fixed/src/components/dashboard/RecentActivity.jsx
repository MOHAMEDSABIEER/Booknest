import React from 'react';

// Purpose: Real-time audit trail of desk operations.
// Heading: "Recent Real-time Desk Operations".
export default function RecentActivity({ activities = [] }) {
  return (
    <div className="panel">
      <h3>Recent Real-time Desk Operations</h3>
      {activities.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No recent activity recorded.</p>
      ) : (
        <div data-testid="recent-activity">
          {activities.map((activity, idx) => (
            <div className="activity-item" key={idx}>
              <div>
                <strong>{activity.title}</strong>
                <div style={{ color: 'var(--text-muted)' }}>{activity.detail}</div>
              </div>
              <span className="activity-time">{activity.time}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
