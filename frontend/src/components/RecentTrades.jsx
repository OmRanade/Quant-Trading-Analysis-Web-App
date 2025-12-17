import React from 'react';
import '../pages/Dashboard.css';

const RecentTrades = ({ trades }) => {
  if (!trades || trades.length === 0)
    return <p className="text-center">No trades found</p>;

  return (
    <div className="trades-list">
      {trades.map((trade, idx) => (
        <div key={trade._id || idx} className="trade-item">
          <div className="trade-info">
            <div className="trade-symbol">{trade.symbol}</div>
            <div className="trade-time">{new Date(trade.timestamp).toLocaleString()}</div>
          </div>
          <div className="trade-details">
            <span className="trade-price">${parseFloat(trade.price).toFixed(2)}</span>
            <span className="trade-qty">Qty: {parseFloat(trade.qty).toFixed(4)}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default RecentTrades;
