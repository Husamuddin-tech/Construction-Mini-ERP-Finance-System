import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// 🔥 SAFE WRAPPER
const SafeChart = ({ children, data }) => {
  if (!data || !data.labels || !data.datasets) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500 text-sm">
        No data available
      </div>
    );
  }
  return children;
};


// 🔹 Line Chart
export const LineChart = ({ data, height = 300 }) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: '#94a3b8' }
      }
    },
    scales: {
      x: {
        ticks: { color: '#94a3b8' },
        grid: { color: '#1e293b' }
      },
      y: {
        ticks: { color: '#94a3b8' },
        grid: { color: '#1e293b' }
      }
    }
  };

  return (
    <div style={{ height }}>
      <SafeChart data={data}>
        <Line data={data} options={options} />
      </SafeChart>
    </div>
  );
};


// 🔹 Bar Chart
export const BarChart = ({ data, height = 300 }) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: '#94a3b8' }
      }
    },
    scales: {
      x: {
        ticks: { color: '#94a3b8' },
        grid: { color: '#1e293b' }
      },
      y: {
        ticks: { color: '#94a3b8' },
        grid: { color: '#1e293b' }
      }
    }
  };

  return (
    <div style={{ height }}>
      <SafeChart data={data}>
        <Bar data={data} options={options} />
      </SafeChart>
    </div>
  );
};


// 🔹 Doughnut Chart
export const DoughnutChart = ({ data, height = 300 }) => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: { color: '#94a3b8' }
      }
    },
    cutout: '60%'
  };

  return (
    <div style={{ height }}>
      <SafeChart data={data}>
        <Doughnut data={data} options={options} />
      </SafeChart>
    </div>
  );
};


export default {
  LineChart,
  BarChart,
  DoughnutChart
};