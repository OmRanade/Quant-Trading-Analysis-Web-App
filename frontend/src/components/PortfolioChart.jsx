import React from 'react';
import Chart from 'react-apexcharts';

const PortfolioChart = ({ portfolio }) => {
  const series = portfolio.map(p => p.price);
  const labels = portfolio.map(p => p.symbol);

  const options = {
    chart: { type: 'pie', height: 250 },
    labels,
    legend: { position: 'bottom' },
    title: { text: 'Portfolio Distribution', align: 'left' }
  };

  return <Chart options={options} series={series} type="pie" height={390} />;
};

export default PortfolioChart;
