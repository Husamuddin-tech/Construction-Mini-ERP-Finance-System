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
import { StatCard, AlertCard } from '../components/Card';
import { LineChart, BarChart, DoughnutChart } from '../components/Charts';
import { dashboardAPI, insightAPI } from '../services/api';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [riskProjects, setRiskProjects] = useState([]);
  const [cashFlow, setCashFlow] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, riskRes, cashFlowRes] = await Promise.all([
        dashboardAPI.getSummary(),
        insightAPI.getRiskScores(),
        insightAPI.getCashFlow()
      ]);
      setStats(statsRes.data.data);
      setRiskProjects(riskRes.data.data);
      setCashFlow(cashFlowRes.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Sample data for demo when API is not available
  const demoStats = {
    totalRevenue: 2450000,
    totalExpenses: 1850000,
    activeProjects: 12,
    totalClients: 45,
    revenueChange: 12.5,
    expenseChange: 8.3
  };

  const demoCashFlowData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Inflow',
        data: [450000, 520000, 480000, 610000, 550000, 680000],
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true
      },
      {
        label: 'Outflow',
        data: [380000, 420000, 390000, 480000, 520000, 450000],
        borderColor: '#EF4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        fill: true
      }
    ]
  };

  const demoProjectBudget = {
    labels: ['Marina Tower', 'Office Complex', 'Retail Center', 'Hospital Wing', 'School Building'],
    datasets: [{
      label: 'Budget Used %',
      data: [75, 82, 45, 68, 92],
      backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444']
    }]
  };

  const demoAccountsData = {
    labels: ['Assets', 'Liabilities', 'Equity', 'Revenue', 'Expenses'],
    datasets: [{
      data: [45, 20, 15, 12, 8],
      backgroundColor: ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6']
    }]
  };

  const demoRiskProjects = [
    { project_name: 'Marina Tower', risk_score: 75, status: 'In Progress' },
    { project_name: 'Highway Expansion', risk_score: 68, status: 'In Progress' },
    { project_name: 'Shopping Mall', risk_score: 45, status: 'Planning' }
  ];

  const displayStats = stats || demoStats;
  const displayRiskProjects = riskProjects.length > 0 ? riskProjects : demoRiskProjects;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="spinner w-12 h-12 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500">Welcome back! Here's your financial overview.</p>
        </div>
        <div className="flex gap-3">
          <select className="input w-40">
            <option>Last 30 days</option>
            <option>Last 90 days</option>
            <option>This year</option>
          </select>
          <button className="btn btn-primary">
            Export Report
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Revenue"
          value={`$${(displayStats.totalRevenue / 1000000).toFixed(2)}M`}
          change={displayStats.revenueChange}
          changeType="increase"
          icon={FiDollarSign}
          iconColor="text-green-600"
          iconBg="bg-green-100"
        />
        <StatCard
          title="Total Expenses"
          value={`$${(displayStats.totalExpenses / 1000000).toFixed(2)}M`}
          change={displayStats.expenseChange}
          changeType="increase"
          icon={FiTrendingUp}
          iconColor="text-red-600"
          iconBg="bg-red-100"
        />
        <StatCard
          title="Active Projects"
          value={displayStats.activeProjects}
          icon={FiBriefcase}
          iconColor="text-blue-600"
          iconBg="bg-blue-100"
        />
        <StatCard
          title="Total Clients"
          value={displayStats.totalClients}
          icon={FiUsers}
          iconColor="text-purple-600"
          iconBg="bg-purple-100"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cash Flow Chart */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Cash Flow Trend</h3>
            <span className="badge badge-success">+15% vs last month</span>
          </div>
          <div className="p-6">
            <LineChart data={demoCashFlowData} height={300} />
          </div>
        </div>

        {/* Project Budget Chart */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Project Budget Utilization</h3>
          </div>
          <div className="p-6">
            <BarChart data={demoProjectBudget} height={300} />
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Alerts */}
        <div className="lg:col-span-2 card">
          <div className="card-header">
            <h3 className="card-title flex items-center gap-2">
              <FiAlertTriangle className="text-orange-500" />
              High Risk Projects
            </h3>
            <a href="/insights" className="text-blue-600 hover:text-blue-700 text-sm">
              View All
            </a>
          </div>
          <div className="divide-y divide-gray-200">
            {displayRiskProjects.slice(0, 5).map((project, index) => (
              <div key={index} className="p-4 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                    project.risk_score >= 70 ? 'bg-red-100' :
                    project.risk_score >= 50 ? 'bg-orange-100' : 'bg-yellow-100'
                  }`}>
                    <FiActivity className={`text-xl ${
                      project.risk_score >= 70 ? 'text-red-600' :
                      project.risk_score >= 50 ? 'text-orange-600' : 'text-yellow-600'
                    }`} />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{project.project_name}</h4>
                    <p className="text-sm text-gray-500">{project.status}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-lg font-bold ${
                    project.risk_score >= 70 ? 'text-red-600' :
                    project.risk_score >= 50 ? 'text-orange-600' : 'text-yellow-600'
                  }`}>
                    {project.risk_score}%
                  </div>
                  <p className="text-xs text-gray-500">Risk Score</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Account Distribution */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Account Distribution</h3>
          </div>
          <div className="p-6">
            <DoughnutChart data={demoAccountsData} height={220} />
          </div>
          <div className="px-6 pb-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                <span className="text-gray-600">Assets</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500"></span>
                <span className="text-gray-600">Liabilities</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-green-500"></span>
                <span className="text-gray-600">Equity</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
                <span className="text-gray-600">Revenue</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Transactions</h3>
          <a href="/finance/ledger" className="text-blue-600 hover:text-blue-700 text-sm">
            View All
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Date</th>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Description</th>
                <th className="text-left p-4 text-sm font-medium text-gray-500">Account</th>
                <th className="text-right p-4 text-sm font-medium text-gray-500">Debit</th>
                <th className="text-right p-4 text-sm font-medium text-gray-500">Credit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {[
                { date: '2024-01-15', desc: 'Client Payment - Marina Tower', account: 'Accounts Receivable', debit: 0, credit: 125000 },
                { date: '2024-01-14', desc: 'Material Purchase - Steel', account: 'Inventory', debit: 45000, credit: 0 },
                { date: '2024-01-13', desc: 'Vendor Payment - ABC Supplies', account: 'Accounts Payable', debit: 32000, credit: 0 },
                { date: '2024-01-12', desc: 'Project Invoice - Office Complex', account: 'Revenue', debit: 0, credit: 85000 },
                { date: '2024-01-11', desc: 'Payroll - January W1', account: 'Salaries Expense', debit: 120000, credit: 0 }
              ].map((tx, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="p-4 text-sm text-gray-600">{tx.date}</td>
                  <td className="p-4 text-sm text-gray-900">{tx.desc}</td>
                  <td className="p-4 text-sm text-gray-600">{tx.account}</td>
                  <td className="p-4 text-sm text-right">
                    {tx.debit > 0 && (
                      <span className="text-red-600 flex items-center justify-end gap-1">
                        <FiArrowDown className="text-xs" />
                        ${tx.debit.toLocaleString()}
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-sm text-right">
                    {tx.credit > 0 && (
                      <span className="text-green-600 flex items-center justify-end gap-1">
                        <FiArrowUp className="text-xs" />
                        ${tx.credit.toLocaleString()}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
