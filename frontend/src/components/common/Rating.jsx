import React from 'react';
import './Rating.css';

const Rating = ({ value, onChange, size = 'medium', showValue = false }) => {
  const stars = [1, 2, 3, 4, 5];

  const handleClick = (rating) => {
    if (onChange) {
      onChange(rating);
    }
  };

  const renderStar = (index) => {
    const filled = index <= Math.floor(value);
    const half = !filled && index === Math.ceil(value) && value % 1 !== 0;

    return (
      <span
        key={index}
        className={`star ${filled ? 'filled' : ''} ${half ? 'half' : ''} ${onChange ? 'clickable' : ''}`}
        onClick={() => handleClick(index)}
      >
        ★
      </span>
    );
  };

  return (
    <div className={`rating rating-${size}`}>
      {stars.map(renderStar)}
      {showValue && <span className="rating-value">{value.toFixed(1)}</span>}
    </div>
  );
};

export default Rating;
