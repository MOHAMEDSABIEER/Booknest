import React from 'react';

// Purpose: Visual indicator of book availability.
// Logic: Color-coded (Green/Amber/Red) based on percentage used.
export default function CapacityBar({ available, total }) {
  const safeTotal = total > 0 ? total : 0;
  const percentUsed = safeTotal > 0 ? Math.round(((safeTotal - available) / safeTotal) * 100) : 100;
  const percentAvailable = 100 - percentUsed;

  let colorClass = 'green';
  if (percentUsed >= 80) colorClass = 'red';
  else if (percentUsed >= 50) colorClass = 'amber';

  return (
    <div className="capacity-wrap" data-testid="capacity-bar" data-percent-used={percentUsed}>
      <div className="capacity-track">
        <div
          className={`capacity-fill ${colorClass}`}
          style={{ width: `${Math.max(0, Math.min(100, percentAvailable))}%` }}
        />
      </div>
      <span className="capacity-label">
        {available} of {total} available
      </span>
    </div>
  );
}
