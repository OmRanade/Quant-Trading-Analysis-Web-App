import React, { useState, useEffect } from 'react';
import { exportAPI, ticksAPI } from '../../services/api';
import { Download, FileText, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import './Export.css';

const Export = () => {
  const [symbol, setSymbol] = useState('');
  const [interval, setInterval] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [availableSymbols, setAvailableSymbols] = useState([]);

  // Fetch available symbols on mount
  useEffect(() => {
    const fetchSymbols = async () => {
      try {
        const response = await ticksAPI.getSymbols();
        const symbols = response.data.symbols || [];
        setAvailableSymbols(symbols);
        if (symbols.length > 0) {
          setSymbol(symbols[0]);
        }
      } catch (err) {
        console.error('Error fetching symbols:', err);
      }
    };
    fetchSymbols();
  }, []);

  // Handle the export action
  const handleExport = async (e) => {
    e.preventDefault();
    if (!symbol) {
      setError("Please select a trading symbol.");
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // API call to get the CSV data as a Blob
      const response = await exportAPI.exportCSV(symbol.toUpperCase(), interval || null);
      
      // Create a blob URL and trigger the download
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      const filename = `${symbol.toUpperCase()}_${interval || 'raw'}_data.csv`;
      
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      
      // Clean up the URL object and the temporary link element
      link.remove();
      window.URL.revokeObjectURL(url);

      // --- UPDATED SUCCESS MESSAGE ---
      setSuccess(`Successfully exported ${filename}. Your download should start shortly.`);
    } catch (err) {
      // --- UPDATED ERROR MESSAGE ---
      const errorMessage = err.response?.data?.detail || err.message || 'Failed to generate and download the data file. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="export-page">
      <div className="container">
        <div className="export-header">
          <div>
            <h1><Download size={32} />Export Data</h1>
            {/* --- UPDATED HEADER TEXT --- */}
            <p>Download historical trading data for analysis ({availableSymbols.length} symbols available)</p>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Export Settings</h3>
          </div>
          <div className="card-body">
            {/* Alerts positioned before the form */}
            {error && <div className="alert alert-danger mb-3"><AlertCircle size={20} /><span>{error}</span></div>}
            {success && <div className="alert alert-success mb-3"><CheckCircle size={20} /><span>{success}</span></div>}

            <form onSubmit={handleExport} className="export-form">
              {/* Trading Symbol Select */}
              <div className="form-group">
                {/* --- UPDATED LABEL TEXT --- */}
                <label className="form-label"><FileText size={18} />Trading Symbol</label>
                <select className="form-select" value={symbol} onChange={(e) => setSymbol(e.target.value)} required disabled={availableSymbols.length === 0 || loading}>
                  <option value="" disabled>Select Symbol</option>
                  {availableSymbols.map(sym => (
                    <option key={sym} value={sym}>{sym}</option>
                  ))}
                </select>
              </div>

              {/* Resample Interval Select */}
              <div className="form-group">
                <label className="form-label"><Clock size={18} />Resample Interval</label>
                <select className="form-select" value={interval} onChange={(e) => setInterval(e.target.value)} disabled={loading}>
                  <option value="">Raw Ticks (No Resampling)</option>
                  <option value="1s">1 Second</option>
                  <option value="1m">1 Minute</option>
                  <option value="5m">5 Minutes</option>
                  <option value="15m">15 Minutes</option>
                  <option value="1h">1 Hour</option>
                </select>
              </div>

              {/* Submit Button */}
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading || !symbol}>
                <Download size={20} />
                {loading ? 'Processing Data...' : 'Export to CSV'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Export;