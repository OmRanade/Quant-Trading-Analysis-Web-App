import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, Activity, Bell, BarChart3 } from 'lucide-react';
import '../pages/Dashboard.css';

const iconMap = {
  totalTicks: <DollarSign size={24} />,
  activeSymbols: <Activity size={24} />,
  activeAlerts: <Bell size={24} />,
  status: <BarChart3 size={24} />
};

const StatsCard = ({ title, value, type = 'positive', statKey }) => {
  return (
    <div className={`stat-card stat-${type}`}>
      <div className="stat-icon">{iconMap[statKey]}</div>
      <div className="stat-content">
        <p className="stat-title">{title}</p>
        <h3 className="stat-value">{value?.toLocaleString() || 0}</h3>
        <div className={`stat-change ${type === 'positive' ? 'positive' : 'negative'}`}>
          {type === 'positive' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
          <span>{type === 'positive' ? 'Live' : 'Down'}</span>
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
