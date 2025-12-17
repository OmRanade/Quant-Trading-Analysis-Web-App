import React, { useState, useEffect } from 'react';
import { dashboardAPI } from '../../services/api';
import { RefreshCw } from 'lucide-react';
import StatsCard from '../components/StatsCard';
import RecentTrades from '../components/RecentTrades';
import TopPairs from '../components/TopPairs';
import CandleChart from '../components/CandleChart';
import HeatmapChart from '../components/Heatmap';
import PortfolioChart from '../components/PortfolioChart';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentTrades, setRecentTrades] = useState([]);
  const [topPairs, setTopPairs] = useState([]);
  const [portfolio, setPortfolio] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tradesLimit, setTradesLimit] = useState(10);
  const [pairsLimit, setPairsLimit] = useState(5);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, tradesRes, pairsRes, portfolioRes] = await Promise.all([
        dashboardAPI.getStats(),
        dashboardAPI.getRecentTrades(tradesLimit),
        dashboardAPI.getTopPairs(pairsLimit),
        dashboardAPI.getPortfolioSummary()
      ]);

      setStats(statsRes.data);
      setRecentTrades(tradesRes.data.trades);
      setTopPairs(pairsRes.data.pairs);
      setPortfolio(portfolioRes.data.portfolio);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [tradesLimit, pairsLimit]);

  return (
    <div className="dashboard">

      {/* ================= HEADER ================= */}
      <div className="dashboard-header-container">
        <div className="dashboard-header">
          <h1>Trading Dashboard</h1>
          <p className="dashboard-subtitle">Real-time market overview</p>
        </div>
        <div className="dashboard-refresh">
          <button
            className="btn btn-primary"
            onClick={fetchDashboardData}
            disabled={loading}
          >
            <RefreshCw size={16} />
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* ================= STATS ================= */}
      {stats && (
        <div className="stats-grid">
          <StatsCard title="Total Ticks" value={stats.total_ticks} />
          <StatsCard title="Active Symbols" value={stats.total_symbols} />
          <StatsCard title="Active Alerts" value={stats.active_alerts} />
        </div>
      )}

      {/* ================= CHARTS ================= */}
      <div className="dashboard-charts">
        {recentTrades.length > 0 && <CandleChart trades={recentTrades} />}
        {topPairs.length > 0 && <HeatmapChart topPairs={topPairs} />}
      </div>

      {/* ================= PORTFOLIO ================= */}
      <div className="full-width-chart">
        <PortfolioChart portfolio={portfolio} />
      </div>

      {/* ================= RECENT TRADES ================= */}
      <div className="section-card">
        <div className="section-card-header">
          <h2>Recent Trades</h2>
        </div>

        <RecentTrades trades={recentTrades} />

        {recentTrades.length >= tradesLimit && (
          <div className="load-more-container">
            <button
              className="btn btn-outline-primary"
              onClick={() => setTradesLimit(prev => prev + 10)}
            >
              Load More Trades
            </button>
          </div>
        )}
      </div>

      {/* ================= TOP PAIRS ================= */}
      <div className="section-card">
        <div className="section-card-header">
          <h2>Top Trading Pairs</h2>
        </div>

        <TopPairs pairs={topPairs} />

        {topPairs.length >= pairsLimit && (
          <div className="load-more-container">
            <button
              className="btn btn-outline-primary"
              onClick={() => setPairsLimit(prev => prev + 5)}
            >
              Load More Pairs
            </button>
          </div>
        )}
      </div>

    </div>
  );
};

export default Dashboard;
