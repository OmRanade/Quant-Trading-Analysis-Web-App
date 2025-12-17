import React from 'react';
import Chart from 'react-apexcharts';

const PairsLineChart = ({ data = [], symbol1, symbol2 }) => {
  if (!data.length || !symbol1 || !symbol2) return null;

  // data format: [{ timestamp, symbol1: { close }, symbol2: { close } }]
  const series = [
    {
      name: symbol1,
      data: data.map(d => ({ x: new Date(d.timestamp), y: d[symbol1]?.close || 0 }))
    },
    {
      name: symbol2,
      data: data.map(d => ({ x: new Date(d.timestamp), y: d[symbol2]?.close || 0 }))
    }
  ];

  const options = {
    chart: {
      type: 'line',
      height: 350,
      zoom: { enabled: true },
      toolbar: { show: true }
    },
    stroke: { curve: 'smooth', width: 2 },
    markers: { size: 3 },
    xaxis: {
      type: 'datetime',
      labels: { style: { colors: '#334155', fontWeight: 600 } }
    },
    yaxis: {
      title: { text: 'Price', style: { color: '#334155', fontWeight: 600 } }
    },
    tooltip: {
      x: { format: 'dd MMM yyyy HH:mm' },
      y: { formatter: val => val.toFixed(2) }
    },
    title: {
      text: `${symbol1} vs ${symbol2} Price Comparison`,
      align: 'left',
      style: { fontSize: '16px', fontWeight: 600, color: '#1e293b' }
    },
    colors: ['#2563eb', '#10b981'],
  };

  return <Chart options={options} series={series} type="line" height={350} />;
};

export default PairsLineChart;
