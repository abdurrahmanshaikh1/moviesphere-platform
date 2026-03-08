import React from 'react';
import { formatRating } from '../../utils/helpers';

const RatingBadge = ({ value, size = 'md' }) => {
  const rating = parseFloat(value);
  const color = rating >= 7.5 ? 'text-green-400' : rating >= 6 ? 'text-yellow-400' : 'text-red-400';

  return (
    <div className={`flex items-center gap-1 ${color}`}>
      <span className={`material-symbols-outlined fill-icon ${size === 'sm' ? 'text-sm' : 'text-base'}`}>star</span>
      <span className={`font-bold ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>{formatRating(value)}</span>
    </div>
  );
};

export default RatingBadge;
