import { useState, useEffect } from 'react';
import {
  FiDollarSign,
  FiTrendingUp,
  FiUsers,
  FiBriefcase,
  FiAlertTriangle,
  FiArrowUp,
  FiArrowDown,
  FiActivity
} from 'react-icons/fi';

import { StatCard } from '../components/Card';
import { LineChart, BarChart, DoughnutChart } from '../components/Charts';
import { dashboardAPI, insightAPI } from '../services/api';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [riskProjects, setRiskProjects] = useState([]);
  const [cashFlow, setCashFlow] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [statsRes, riskRes, cashFlowRes] = await Promise.all([
        dashboardAPI.getKPIs(),
        insightAPI.getAllRisks(),
        insightAPI.getCashFlowForecast()
      ]);

      setStats(statsRes.data);
      setRiskProjects(riskRes.data);
      setCashFlow(cashFlowRes.data);

    } catch (error) {
      console.error('Dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 Safe fallback data (VERY IMPORTANT)
  const demoStats = {
    totalRevenue: 2450000,
    totalExpenses: 1850000,
    activeProjects: 12,
    totalClients: 45
  };

  const displayStats = stats || demoStats;

  // 🔥 Transform API → Chart format
  const cashFlowData = cashFlow.length > 0
    ? {
        labels: cashFlow.map(item => item.month),
        datasets: [
          {
            label: 'Inflow',
            data: cashFlow.map(item => item.inflow),
            borderColor: '#10B981'
          },
          {
            label: 'Outflow',
            data: cashFlow.map(item => item.outflow),
            borderColor: '#EF4444'
          }
        ]
      }
    : {
        labels: ['Jan', 'Feb', 'Mar', 'Apr'],
        datasets: [
          { label: 'Inflow', data: [400, 500, 600, 700] },
          { label: 'Outflow', data: [300, 400, 450, 500] }
        ]
      };

  const budgetData = {
    labels: ['Project A', 'Project B', 'Project C'],
    datasets: [
      {
        label: 'Budget Used %',
        data: [70, 55, 90],
        backgroundColor: ['#3B82F6', '#10B981', '#EF4444']
      }
    ]
  };

  const accountsData = {
    labels: ['Assets', 'Liabilities', 'Revenue'],
    datasets: [
      {
        data: [40, 30, 30],
        backgroundColor: ['#3B82F6', '#EF4444', '#10B981']
      }
    ]
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-gray-400 text-sm">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-2xl text-white font-semibold">Dashboard</h1>
          <p className="text-gray-400 text-sm">Business overview</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="Revenue" value={`$${displayStats.totalRevenue}`} icon={FiDollarSign} />
        <StatCard title="Expenses" value={`$${displayStats.totalExpenses}`} icon={FiTrendingUp} />
        <StatCard title="Projects" value={displayStats.activeProjects} icon={FiBriefcase} />
        <StatCard title="Clients" value={displayStats.totalClients} icon={FiUsers} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
          <h3 className="text-gray-300 text-sm mb-2">Cash Flow</h3>
          <LineChart data={cashFlowData} height={250} />
        </div>

        <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
          <h3 className="text-gray-300 text-sm mb-2">Budget</h3>
          <BarChart data={budgetData} height={250} />
        </div>
      </div>

      {/* Risk */}
      <div className="bg-[#020617] border border-gray-800 rounded-xl">
        <div className="p-4 border-b border-gray-800 flex justify-between">
          <h3 className="text-gray-200 text-sm flex items-center gap-2">
            <FiAlertTriangle className="text-orange-500" />
            Risk Projects
          </h3>
        </div>

        <div className="divide-y divide-gray-800">
          {(riskProjects || []).slice(0, 5).map((p, i) => (
            <div key={i} className="p-4 flex justify-between hover:bg-gray-800/40">
              <span className="text-white">{p.projectName || p.project_name}</span>
              <span className="text-red-400">{p.riskScore || p.risk_score}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Doughnut */}
      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <h3 className="text-gray-300 text-sm mb-2">Accounts</h3>
        <DoughnutChart data={accountsData} height={200} />
      </div>

    </div>
  );
};

export default Dashboard;