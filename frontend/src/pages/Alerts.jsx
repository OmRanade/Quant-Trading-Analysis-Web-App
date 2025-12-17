import React, { useState, useEffect } from 'react';
import { alertsAPI, ticksAPI } from '../../services/api';
import { Bell, Search, PlusCircle, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import './Alerts.css';

// Define the filter types for clarity
const FILTER_TYPE = {
  HISTORY: 'History',
  ACTIVE: 'Active',
};

const Alerts = () => {
  const [symbol, setSymbol] = useState('');
  const [alerts, setAlerts] = useState([]);
  const [availableSymbols, setAvailableSymbols] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  // NEW STATE: To track which list to display (History or Active)
  const [filterType, setFilterType] = useState(FILTER_TYPE.ACTIVE);

  // Create Alert states
  const [metric, setMetric] = useState('');
  const [threshold, setThreshold] = useState('');
  const [creating, setCreating] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // 1. Fetch available trading symbols on mount
  useEffect(() => {
    const fetchSymbols = async () => {
      try {
        const res = await ticksAPI.getSymbols();
        const symbols = res.data.symbols || [];
        setAvailableSymbols(symbols);
        if (symbols.length > 0) {
          const defaultSymbol = symbols[0];
          setSymbol(defaultSymbol);
          // Auto-load ACTIVE alerts for the first symbol on mount
          fetchAlerts(defaultSymbol, FILTER_TYPE.ACTIVE);
        }
      } catch (err) {
        console.error('Error fetching symbols:', err);
      }
    };
    fetchSymbols();
  }, []);

  // 2. Modified Fetch alerts function to handle both History and Active lists
  const fetchAlerts = async (selectedSymbol, type) => {
    if (!selectedSymbol) return;

    setLoading(true);
    setError('');
    setSuccessMessage('');
    setFilterType(type); // Set the filter state when fetching
    
    const symbolToSearch = selectedSymbol.toUpperCase();
    const endpointName = type === FILTER_TYPE.ACTIVE ? 'Active' : 'History';

    try {
      let res;
      
      // *** KEY CHANGE: Conditional API Call ***
      if (type === FILTER_TYPE.ACTIVE) {
        // NOTE: This assumes alertsAPI.getActiveAlerts(symbol) is available
        // It fetches alerts with status: "active"
        res = await alertsAPI.getActiveAlerts(symbolToSearch);
      } else {
        // This fetches alerts that have fired/triggered
        res = await alertsAPI.getHistory(symbolToSearch);
      }
      
      setAlerts(res.data || []);
      
      if (!res.data || res.data.length === 0) {
        setError(`No ${type.toLowerCase()} alerts found for ${symbolToSearch}.`);
      }
    } catch (err) {
      const errorMessage = err.response?.data?.detail || err.message || `Failed to fetch ${endpointName} alerts`;
      setError(errorMessage);
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  };

  // 3. Handle the search button click (now acts as a refresh for the current filter)
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!symbol) {
      setError('Please select a trading symbol.');
      return;
    }
    // Search refreshes the currently active filter view
    fetchAlerts(symbol, filterType);
  };

  // 4. Handle the alert creation
  const handleCreate = async (e) => {
    e.preventDefault();
    if (!symbol || !metric || !threshold) {
      setError('Symbol, Metric, and Threshold are required.');
      return;
    }

    setCreating(true);
    setError('');
    setSuccessMessage('');
    
    try {
      const payload = {
        symbol: symbol.toUpperCase(),
        metric: metric.toLowerCase(),
        threshold: parseFloat(threshold)
      };

      await alertsAPI.createAlert(payload);

      setSuccessMessage(`Alert created for ${symbol.toUpperCase()} (${metric.toUpperCase()} ≥ ${threshold}). Automatically switching to Active Alerts view.`);
      setMetric('');
      setThreshold('');
      
      // After creation, automatically switch to and fetch the ACTIVE alerts list
      fetchAlerts(symbol, FILTER_TYPE.ACTIVE); 
      
    } catch (err) {
      const errorMessage = err.response?.data?.detail || err.message || 'Failed to create alert';
      setError(errorMessage);
    } finally {
      setCreating(false);
    }
  };

  // Helper function to switch the view filter
  const handleFilterChange = (newType) => {
    if (newType !== filterType) {
      fetchAlerts(symbol, newType);
    }
  };

  // Helper function to determine the table headers and values based on filterType
  const getTableContent = () => {
    if (filterType === FILTER_TYPE.ACTIVE) {
      return {
        title: `Active Alerts for ${symbol} (${alerts.length})`,
        headers: ['Symbol', 'Metric', 'Threshold', 'Current Value', 'Created At', 'Status'],
        dataMapper: (alert) => ({
          value: alert.value ? alert.value.toFixed(2) : '---', // Value is likely null for active
          date: new Date(alert.created_at).toLocaleString(),
          statusBadge: <span className="badge badge-success">Active</span>
        })
      };
    } else { // History
      return {
        title: `Triggered History for ${symbol} (${alerts.length})`,
        headers: ['Symbol', 'Metric', 'Threshold', 'Trigger Value', 'Triggered At', 'Status'],
        dataMapper: (alert) => ({
          value: alert.value?.toFixed(2),
          date: new Date(alert.triggered_at).toLocaleString(),
          statusBadge: <span className="badge badge-danger">Triggered</span>
        })
      };
    }
  };

  const { title, headers, dataMapper } = getTableContent();


  return (
    <div className="alerts-page">
      <div className="alerts-header">
        <h1><Bell size={32} /> Alert Management</h1>
        <p>Manage real-time trading alerts from MongoDB ({availableSymbols.length} symbols available)</p>
      </div>

      {/* Filter and Search */}
      <div className="card card-form mb-4">
        <form onSubmit={handleSearch} className="alerts-form">
          <div className="form-row">
            {/* Symbol Select */}
            <div className="form-group" style={{ flex: 1 }}>
              <label>Trading Symbol</label>
              <select value={symbol} onChange={(e) => setSymbol(e.target.value)} required disabled={loading}>
                {availableSymbols.map(sym => <option key={sym} value={sym}>{sym}</option>)}
              </select>
            </div>

            {/* Filter Buttons */}
            <div className="form-group action filter-actions">
              <label style={{ opacity: 0 }}>View</label>
              <div className="btn-group">
                 <button 
                    type="button" 
                    className={`btn ${filterType === FILTER_TYPE.ACTIVE ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => handleFilterChange(FILTER_TYPE.ACTIVE)}
                    disabled={loading}
                 >
                    <Clock size={18} /> Active
                 </button>
                 <button 
                    type="button" 
                    className={`btn ${filterType === FILTER_TYPE.HISTORY ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => handleFilterChange(FILTER_TYPE.HISTORY)}
                    disabled={loading}
                 >
                    <Search size={18} /> History
                 </button>
              </div>
            </div>

            {/* Search/Refresh Button */}
            <div className="form-group action refresh-action">
              <label style={{ opacity: 0 }}>Action</label>
              <button type="submit" className="btn btn-primary" disabled={loading || availableSymbols.length === 0}>
                <Search size={18} /> {loading ? 'Loading...' : 'Refresh'}
              </button>
            </div>
          </div>
        </form>
      </div>
      
      {/* Create Alert */}
      <div className="card card-form mb-4">
        <form onSubmit={handleCreate} className="alerts-form">
          <div className="form-row">
            <div className="form-group">
              <label>Metric</label>
              <input
                type="text"
                value={metric}
                onChange={e => setMetric(e.target.value)}
                placeholder="e.g., Z-Score, Spread"
                required
              />
            </div>
            <div className="form-group">
              <label>Threshold</label>
              <input
                type="number"
                step="0.01"
                value={threshold}
                onChange={e => setThreshold(e.target.value)}
                placeholder="Threshold value"
                required
              />
            </div>
            <div className="form-group action">
              <button type="submit" className="btn btn-success" disabled={creating || availableSymbols.length === 0}>
                <PlusCircle size={18} /> {creating ? 'Creating...' : 'Create Alert'}
              </button>
            </div>
          </div>
        </form>

        {successMessage && <div className="alert alert-success mt-2"><CheckCircle size={20} /> {successMessage}</div>}
        {error && <div className="alert alert-danger mt-2"><AlertCircle size={20} /> {error}</div>}
      </div>

      {/* Alerts Table */}
      {alerts.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">{title}</h3>
          </div>
          <div className="card-body table-responsive">
            <table className="table">
              <thead>
                <tr>
                  {headers.map(header => <th key={header}>{header}</th>)}
                </tr>
              </thead>
              <tbody>
                {alerts.map((alert, index) => {
                  const data = dataMapper(alert);
                  return (
                    <tr key={index}>
                      <td><span className="badge badge-primary">{alert.symbol}</span></td>
                      <td>{alert.metric}</td>
                      <td>{alert.threshold?.toFixed(2)}</td>
                      <td><strong>{data.value}</strong></td>
                      <td>{data.date}</td>
                      <td>{data.statusBadge}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && alerts.length === 0 && !error && (
        <div className="empty-state">
          <Bell size={64} />
          <h3>No {filterType} Alerts Yet</h3>
          <p>Select a symbol and click 'Refresh' or create a new alert.</p>
        </div>
      )}
    </div>
  );
};

export default Alerts;