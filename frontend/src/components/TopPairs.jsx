import React from 'react';
import '../pages/Dashboard.css';

const TopPairs = ({ pairs }) => {
  if (!pairs || pairs.length === 0)
    return <p className="text-center">No trading pairs found</p>;

  return (
    <div className="pairs-list">
      {pairs.map((pair, idx) => (
        <div key={idx} className="pair-item">
          <div className="pair-header">
            <span className="pair-name">{pair.symbol}</span>
            <span className="badge badge-primary">Active</span>
          </div>
          <div className="pair-stats">
            <div className="pair-stat">
              <span className="pair-stat-label">Volume</span>
              <span className="pair-stat-value">{pair.volume.toFixed(2)}</span>
            </div>
            <div className="pair-stat">
              <span className="pair-stat-label">Avg Price</span>
              <span className="pair-stat-value">${pair.avg_price.toFixed(2)}</span>
            </div>
            <div className="pair-stat">
              <span className="pair-stat-label">Latest</span>
              <span className="pair-stat-value">${pair.latest_price.toFixed(2)}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TopPairs;
