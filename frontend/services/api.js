import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// =====================================================
// AUTH APIs
// =====================================================
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
};

// =====================================================
// TICKS APIs - Fetch real data from MongoDB
// =====================================================
export const ticksAPI = {
  // Get all available symbols from ticks collection
  getSymbols: () => api.get('/api/ticks/symbols'),
  
  // Get latest ticks for a symbol
  getLatestTicks: (symbol, limit = 100) => 
    api.get('/api/ticks/latest', { params: { symbol, limit } }),
  
  // Get ticks within date range
  getTicksByDateRange: (symbol, startDate, endDate) =>
    api.get('/api/ticks/range', { params: { symbol, start_date: startDate, end_date: endDate } }),
    
  // Get all ticks for a symbol
  getAllTicks: (symbol) => api.get(`/api/ticks/${symbol}`),
};

// =====================================================
// ANALYTICS APIs - Real pairs trading data
// =====================================================
export const analyticsAPI = {
  // Get pair statistics with real data from MongoDB
  getPairStats: (symbol1, symbol2, interval = '1m') =>
    api.get('/analytics/pair', {
      params: { symbol1, symbol2, interval },
    }),
    
  // Get price statistics for a symbol
  getPriceStats: (symbol, interval = '1m') =>
    api.get('/analytics/stats', {
      params: { symbol, interval },
    }),
    
  // Get correlation between two symbols
  getCorrelation: (symbol1, symbol2, window = 50) =>
    api.get('/analytics/correlation', {
      params: { symbol1, symbol2, window },
    }),
    
  // Get ADF test results
  getADFTest: (symbol) =>
    api.get('/analytics/adf', { params: { symbol } }),
};

// =====================================================
// ALERTS APIs - Real alerts from MongoDB
// =====================================================
export const alertsAPI = {
  // Get alert history for a symbol
  getHistory: (symbol) => api.get(`/alerts/history/${symbol}`),
  
  // Create new alert
  createAlert: (data) => api.post('/alerts/create', data),
  
  // Get all alerts
  getAllAlerts: () => api.get('/alerts/all'),
  
  // Get active alerts
  getActiveAlerts: (symbol) => api.get('/alerts/active', { params: { symbol } }),
  
  // Update alert
  updateAlert: (alertId, data) => api.put(`/alerts/${alertId}`, data),
  
  // Delete alert
  deleteAlert: (alertId) => api.delete(`/alerts/${alertId}`),
};

// =====================================================
// EXPORT APIs - Export real data from MongoDB
// =====================================================
export const exportAPI = {
  exportCSV: (symbol, interval = null) => {
    const params = interval ? { interval } : {};
    return api.get(`/export/${symbol}`, {
      params,
      responseType: 'blob',
    });
  },
};

// =====================================================
// LLM APIs - AI Insights
// =====================================================
export const llmAPI = {
  getInsight: (prompt) => api.post('/llm/insight', { prompt }),
};

// =====================================================
// DASHBOARD APIs - Aggregated statistics
// =====================================================
export const dashboardAPI = {
  // Get overall statistics
  getStats: () => api.get('/api/dashboard/stats'),
  
  // Get recent trades from ticks
  getRecentTrades: (limit = 10) => 
    api.get('/api/dashboard/recent-trades', { params: { limit } }),
  
  // Get top trading pairs by volume
  getTopPairs: (limit = 5) =>
    api.get('/api/dashboard/top-pairs', { params: { limit } }),
    
  // Get portfolio summary
  getPortfolioSummary: () => api.get('/api/dashboard/portfolio'),
};

// =====================================================
// RESAMPLED DATA APIs
// =====================================================
export const resampledAPI = {
  // Get resampled OHLC data
  getOHLC: (symbol, interval = '1m', limit = 100) =>
    api.get('/api/resampled/ohlc', { params: { symbol, interval, limit } }),
    
  // Get multiple symbols resampled data
  getMultipleOHLC: (symbols, interval = '1m') =>
    api.get('/api/resampled/multiple', { params: { symbols: symbols.join(','), interval } }),
};

// =====================================================
// UTILITY FUNCTIONS
// =====================================================
export const formatDate = (date) => {
  if (!date) return 'N/A';
  const d = new Date(date);
  return d.toLocaleString();
};

export const formatPrice = (price) => {
  if (!price) return '0.00';
  return parseFloat(price).toFixed(2);
};

export const formatPercent = (value) => {
  if (!value) return '0.00%';
  return `${parseFloat(value).toFixed(2)}%`;
};

export default api;