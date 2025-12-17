import React from 'react';
import Chart from 'react-apexcharts';

const CandleChart = ({ trades }) => {
  const symbols = [...new Set(trades.map(t => t.symbol))];

  const series = symbols.map(symbol => ({
    name: symbol,
    data: trades
      .filter(t => t.symbol === symbol)
      .map(t => ({
        x: new Date(t.timestamp),
        y: [t.price, t.price, t.price, t.price] // OHLC placeholder for now
      }))
  }));

  const options = {
    chart: { type: 'candlestick', height: 300, toolbar: { show: true } },
    title: { text: 'Candlestick Chart', align: 'left' },
    xaxis: { type: 'datetime' },
    yaxis: { tooltip: { enabled: true } }
  };

  return <Chart options={options} series={series} type="candlestick" height={300} />;
};

export default CandleChart;
