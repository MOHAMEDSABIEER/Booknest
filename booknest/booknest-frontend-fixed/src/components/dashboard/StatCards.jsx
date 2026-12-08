import React from 'react';

// Purpose: High-level system metrics overview.
export default function StatCards({ totalBooks, availableBooks, activeCirculations, overdueCount }) {
  const cards = [
    { label: 'Total Volumes Catalogued', value: totalBooks },
    { label: 'Volumes Available for Shelf Issue', value: availableBooks },
    { label: 'Active Circulations Out', value: activeCirculations },
    { label: 'Overdue Items Pending Fees', value: overdueCount },
  ];

  return (
    <div className="stat-cards" data-testid="stat-cards">
      {cards.map((card) => (
        <div className="stat-card" key={card.label}>
          <div className="stat-label">{card.label}</div>
          <div className="stat-value">{card.value ?? 0}</div>
        </div>
      ))}
    </div>
  );
}
