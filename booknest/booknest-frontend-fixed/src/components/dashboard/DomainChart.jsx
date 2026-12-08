import React from 'react';

// Purpose: Visual analytics for circulation status.
// Heading: "Circulation Status Distribution". Type: SVG Donut Chart.
export default function DomainChart({ issued = 0, returned = 0, overdue = 0 }) {
  const total = issued + returned + overdue;
  const segments = [
    { label: 'ISSUED', value: issued, color: '#2554c7' },
    { label: 'RETURNED', value: returned, color: '#1f8a57' },
    { label: 'OVERDUE', value: overdue, color: '#dc2626' },
  ];

  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  let offsetAccum = 0;

  return (
    <div className="panel">
      <h3>Circulation Status Distribution</h3>
      <div className="donut-row">
        <svg width="150" height="150" viewBox="0 0 150 150" data-testid="domain-chart">
          <circle cx="75" cy="75" r={radius} fill="none" stroke="#eef0f4" strokeWidth="18" />
          {total > 0 &&
            segments.map((seg) => {
              if (seg.value === 0) return null;
              const fraction = seg.value / total;
              const dash = fraction * circumference;
              const circle = (
                <circle
                  key={seg.label}
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="18"
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-offsetAccum}
                  transform="rotate(-90 75 75)"
                />
              );
              offsetAccum += dash;
              return circle;
            })}
        </svg>
        <div className="donut-legend">
          {segments.map((seg) => (
            <span key={seg.label}>
              <span className="dot" style={{ background: seg.color }} />
              {seg.label} ({seg.value})
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
