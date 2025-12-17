import React, { useState, useEffect } from 'react';
import { analyticsAPI, ticksAPI } from '../../services/api';
import { Search, TrendingUp, Activity } from 'lucide-react';
import './Analytics.css';

const Analytics = () => {
  const [symbol1, setSymbol1] = useState('');
  const [symbol2, setSymbol2] = useState('');
  const [interval, setInterval] = useState('1m');
  const [availableSymbols, setAvailableSymbols] = useState([]);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSymbols = async () => {
      try {
        const res = await ticksAPI.getSymbols();
        setAvailableSymbols(res.data.symbols || []);
        if (res.data.symbols?.length >= 2) {
          setSymbol1(res.data.symbols[0]);
          setSymbol2(res.data.symbols[1]);
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchSymbols();
  }, []);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!symbol1 || !symbol2) return;

    setLoading(true);
    setError('');
    setAnalyticsData(null);

    try {
      const analyticsRes = await analyticsAPI.getPairStats(symbol1, symbol2, interval);
      setAnalyticsData(analyticsRes.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  const getZScoreColor = (z) => {
    if (!z) return '#94a3b8';
    if (Math.abs(z) > 2) return '#dc2626';
    if (Math.abs(z) > 1) return '#f59e0b';
    return '#16a34a';
  };

  return (
    <div className="analytics">
      <div className="analytics-header">
        <h1>Pairs Trading Analytics</h1>
        <p>Real-time analysis of trading pairs</p>
      </div>

      {/* Symbol Selection */}
      <div className="card card-form">
        <form onSubmit={handleAnalyze} className="analytics-form">
          <div className="form-row">
            <div className="form-group">
              <label>Symbol 1</label>
              <select value={symbol1} onChange={e => setSymbol1(e.target.value)}>
                <option value="">Select Symbol</option>
                {availableSymbols.map(sym => <option key={sym} value={sym}>{sym}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Symbol 2</label>
              <select value={symbol2} onChange={e => setSymbol2(e.target.value)}>
                <option value="">Select Symbol</option>
                {availableSymbols.map(sym => <option key={sym} value={sym}>{sym}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Interval</label>
              <select value={interval} onChange={e => setInterval(e.target.value)}>
                <option value="1s">1 Second</option>
                <option value="1m">1 Minute</option>
                <option value="5m">5 Minutes</option>
                <option value="15m">15 Minutes</option>
                <option value="1h">1 Hour</option>
              </select>
            </div>
            <div className="form-group action">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                <Search size={18} /> {loading ? 'Analyzing...' : 'Analyze'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Analytics Cards */}
      {analyticsData && (
        <div className="analytics-cards">
          <div className="card stat-card">
            <div className="stat-icon" style={{ background: '#6366f1' }}>
              <TrendingUp size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-title">Hedge Ratio</div>
              <div className="stat-value">{analyticsData.hedge_ratio?.toFixed(4)}</div>
              <div className="stat-description">Calculated from historical data</div>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon" style={{ background: '#10b981' }}>
              <TrendingUp size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-title">Spread</div>
              <div className="stat-value">{analyticsData.spread?.toFixed(2)}</div>
              <div className="stat-description">Price difference</div>
            </div>
          </div>

          <div className="card stat-card">
            <div className="stat-icon" style={{ background: getZScoreColor(analyticsData.zscore) }}>
              <TrendingUp size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-title">Z-Score</div>
              <div className="stat-value" style={{ color: getZScoreColor(analyticsData.zscore) }}>
                {analyticsData.zscore?.toFixed(2)}
              </div>
              <div className="stat-description">Market deviation</div>
            </div>
          </div>

          {/* New cards for meaningful insight */}
          {analyticsData.correlation && (
            <div className="card stat-card">
              <div className="stat-icon" style={{ background: '#f97316' }}>
                <Activity size={24} />
              </div>
              <div className="stat-content">
                <div className="stat-title">Correlation</div>
                <div className="stat-value">{analyticsData.correlation?.toFixed(2)}</div>
                <div className="stat-description">Relationship between symbols</div>
              </div>
            </div>
          )}

          {analyticsData.average_volume && (
            <div className="card stat-card">
              <div className="stat-icon" style={{ background: '#8b5cf6' }}>
                <Activity size={24} />
              </div>
              <div className="stat-content">
                <div className="stat-title">Average Volume</div>
                <div className="stat-value">{analyticsData.average_volume?.toLocaleString()}</div>
                <div className="stat-description">Trading activity</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Analytics;
