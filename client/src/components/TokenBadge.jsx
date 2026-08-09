import React from 'react';

const TokenBadge = ({ status }) => {
  const getBadgeClass = (st) => {
    switch (st) {
      case 'waiting':
        return 'badge-waiting';
      case 'called':
        return 'badge-called';
      case 'in-progress':
        return 'badge-in-progress';
      case 'completed':
        return 'badge-completed';
      case 'skipped':
        return 'badge-skipped';
      case 'cancelled':
        return 'badge-cancelled';
      default:
        return 'badge-waiting';
    }
  };

  const getFormatLabel = (st) => {
    if (st === 'in-progress') return 'In Consultation';
    return st || 'Waiting';
  };

  return (
    <span className={`badge ${getBadgeClass(status)}`}>
      {getFormatLabel(status)}
    </span>
  );
};

export default TokenBadge;
