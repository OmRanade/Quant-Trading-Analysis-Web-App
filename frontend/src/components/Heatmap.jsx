import React from 'react';
import Chart from 'react-apexcharts';

const HeatmapChart = ({ topPairs = [] }) => {
  const maxVolume = Math.max(...topPairs.map(p => p.volume || 0), 1);

  const series = topPairs.map(pair => ({
    name: pair.symbol,
    data: [{ x: 'Volume', y: pair.volume }]
  }));

  const options = {
    chart: {
      type: 'heatmap',
      height: 300,
      toolbar: { show: false }
    },

    title: {
      text: 'Top Trading Pairs by Volume',
      align: 'left',
      style: {
        fontSize: '16px',
        fontWeight: 600,
        color: '#0f172a'
      }
    },

    dataLabels: {
      enabled: true,
      style: {
        colors: ['#ffffff'],
        fontSize: '12px',
        fontWeight: 700
      }
    },

    plotOptions: {
      heatmap: {
        shadeIntensity: 0.9,
        radius: 8,
        enableShades: true,

        colorScale: {
          ranges: [
            {
              from: 0,
              to: maxVolume * 0.33,
              color: '#0ea5e9'
            },
            {
              from: maxVolume * 0.33,
              to: maxVolume * 0.66,
              color: '#2563eb'
            },
            {
              from: maxVolume * 0.66,
              to: maxVolume,
              color: '#1e40af'
            }
          ]
        }
      }
    },

    /** 🔥 THIS IS THE REAL FIX */
    states: {
      hover: {
        filter: {
          type: 'none'   // ❌ no whitening on hover
        }
      },
      active: {
        filter: {
          type: 'none'
        }
      }
    },

    stroke: {
      width: 1,
      colors: ['#ffffff']
    },

    xaxis: {
      labels: {
        style: {
          colors: '#334155',
          fontWeight: 600
        }
      }
    },

    yaxis: {
      labels: {
        style: {
          colors: '#334155',
          fontWeight: 600
        }
      }
    },

    tooltip: {
      theme: 'dark',
      y: {
        formatter: (val) => val.toLocaleString()
      }
    }
  };

  return (
    <Chart
      options={options}
      series={series}
      type="heatmap"
      height={300}
    />
  );
};

export default HeatmapChart;
