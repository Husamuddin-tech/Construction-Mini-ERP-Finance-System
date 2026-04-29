import { useState, useEffect } from 'react';
import { 
  FiAlertTriangle, 
  FiTrendingUp, 
  FiTrendingDown, 
  FiActivity,
  FiRefreshCw,
  FiDownload,
  FiInfo
} from 'react-icons/fi';
import { insightAPI } from '../services/api';
import { StatCard, AlertCard } from '../components/Card';
import { LineChart, BarChart, DoughnutChart } from '../components/Charts';
import DataTable from '../components/DataTable';

const Insights = () => {
  const [loading, setLoading] = useState(true);
  const [riskData, setRiskData] = useState([]);
  const [cashFlow, setCashFlow] = useState(null);

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      const [riskRes, cashFlowRes] = await Promise.all([
        insightAPI.getAllRisks(),
        insightAPI.getCashFlowForecast()
      ]);
      setRiskData(riskRes.data.data || demoRiskData);
      setCashFlow(cashFlowRes.data.data || demoCashFlow);
    } catch (error) {
      console.error('Error fetching insights:', error);
      setRiskData(demoRiskData);
      setCashFlow(demoCashFlow);
    } finally {
      setLoading(false);
    }
  };

  const demoRiskData = [
    { 
      project_id: 1, 
      project_name: 'Marina Tower', 
      risk_score: 75, 
      risk_level: 'High',
      factors: ['Budget overrun risk', 'Supply chain delays', 'Weather dependency'],
      budget_variance: 12,
      schedule_variance: 8,
      last_updated: '2024-01-15'
    },
    { 
      project_id: 2, 
      project_name: 'Highway Expansion', 
      risk_score: 68, 
      risk_level: 'Medium',
      factors: ['Permit delays', 'Resource availability'],
      budget_variance: 5,
      schedule_variance: 15,
      last_updated: '2024-01-15'
    },
    { 
      project_id: 3, 
      project_name: 'Office Complex', 
      risk_score: 45, 
      risk_level: 'Medium',
      factors: ['Material cost fluctuation'],
      budget_variance: 3,
      schedule_variance: 2,
      last_updated: '2024-01-15'
    },
    { 
      project_id: 4, 
      project_name: 'Shopping Mall', 
      risk_score: 35, 
      risk_level: 'Low',
      factors: ['Minor scope changes'],
      budget_variance: -2,
      schedule_variance: 0,
      last_updated: '2024-01-15'
    },
    { 
      project_id: 5, 
      project_name: 'Hospital Wing', 
      risk_score: 82, 
      risk_level: 'High',
      factors: ['Regulatory compliance', 'Specialized equipment delays', 'Budget constraints'],
      budget_variance: 18,
      schedule_variance: 12,
      last_updated: '2024-01-15'
    },
    { 
      project_id: 6, 
      project_name: 'School Building', 
      risk_score: 25, 
      risk_level: 'Low',
      factors: ['On track'],
      budget_variance: -5,
      schedule_variance: -3,
      last_updated: '2024-01-15'
    }
  ];

  const demoCashFlow = {
    forecast: [
      { month: 'Feb 2024', inflow: 520000, outflow: 480000, net: 40000 },
      { month: 'Mar 2024', inflow: 580000, outflow: 520000, net: 60000 },
      { month: 'Apr 2024', inflow: 650000, outflow: 550000, net: 100000 },
      { month: 'May 2024', inflow: 720000, outflow: 600000, net: 120000 },
      { month: 'Jun 2024', inflow: 680000, outflow: 580000, net: 100000 },
      { month: 'Jul 2024', inflow: 750000, outflow: 620000, net: 130000 }
    ],
    summary: {
      total_inflow: 3900000,
      total_outflow: 3350000,
      net_cash: 550000,
      trend: 'positive'
    }
  };

  const cashFlowChartData = {
    labels: (cashFlow?.forecast || demoCashFlow.forecast).map(f => f.month),
    datasets: [
      {
        label: 'Inflow',
        data: (cashFlow?.forecast || demoCashFlow.forecast).map(f => f.inflow),
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true
      },
      {
        label: 'Outflow',
        data: (cashFlow?.forecast || demoCashFlow.forecast).map(f => f.outflow),
        borderColor: '#EF4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        fill: true
      }
    ]
  };

  const netCashChartData = {
    labels: (cashFlow?.forecast || demoCashFlow.forecast).map(f => f.month),
    datasets: [{
      label: 'Net Cash Flow',
      data: (cashFlow?.forecast || demoCashFlow.forecast).map(f => f.net),
      backgroundColor: (cashFlow?.forecast || demoCashFlow.forecast).map(f => 
        f.net >= 0 ? '#10B981' : '#EF4444'
      )
    }]
  };

  const riskDistribution = {
    labels: ['High Risk', 'Medium Risk', 'Low Risk'],
    datasets: [{
      data: [
        (riskData.length > 0 ? riskData : demoRiskData).filter(r => r.risk_level === 'High').length,
        (riskData.length > 0 ? riskData : demoRiskData).filter(r => r.risk_level === 'Medium').length,
        (riskData.length > 0 ? riskData : demoRiskData).filter(r => r.risk_level === 'Low').length
      ],
      backgroundColor: ['#EF4444', '#F59E0B', '#10B981']
    }]
  };

  const riskColumns = [
    { 
      key: 'project_name', 
      label: 'Project', 
      sortable: true,
      render: (value) => <span className="font-medium">{value}</span>
    },
    { 
      key: 'risk_score', 
      label: 'Risk Score', 
      sortable: true,
      render: (value) => (
        <div className="flex items-center gap-2">
          <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full ${
                value >= 70 ? 'bg-red-500' :
                value >= 40 ? 'bg-yellow-500' : 'bg-green-500'
              }`}
              style={{ width: `${value}%` }}
            />
          </div>
          <span className={`font-bold ${
            value >= 70 ? 'text-red-600' :
            value >= 40 ? 'text-yellow-600' : 'text-green-600'
          }`}>
            {value}
          </span>
        </div>
      )
    },
    { 
      key: 'risk_level', 
      label: 'Level',
      render: (value) => (
        <span className={`badge ${
          value === 'High' ? 'badge-danger' :
          value === 'Medium' ? 'badge-warning' : 'badge-success'
        }`}>
          {value}
        </span>
      )
    },
    { 
      key: 'budget_variance', 
      label: 'Budget Var. %',
      render: (value) => (
        <span className={`flex items-center gap-1 ${value > 0 ? 'text-red-600' : 'text-green-600'}`}>
          {value > 0 ? <FiTrendingUp /> : <FiTrendingDown />}
          {value > 0 ? '+' : ''}{value}%
        </span>
      )
    },
    { 
      key: 'schedule_variance', 
      label: 'Schedule Var. %',
      render: (value) => (
        <span className={`flex items-center gap-1 ${value > 0 ? 'text-red-600' : 'text-green-600'}`}>
          {value > 0 ? <FiTrendingUp /> : <FiTrendingDown />}
          {value > 0 ? '+' : ''}{value}%
        </span>
      )
    },
    { 
      key: 'factors', 
      label: 'Key Risk Factors',
      render: (value) => (
        <div className="flex flex-wrap gap-1">
          {value?.slice(0, 2).map((factor, idx) => (
            <span key={idx} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
              {factor}
            </span>
          ))}
          {value?.length > 2 && (
            <span className="text-xs text-gray-400">+{value.length - 2} more</span>
          )}
        </div>
      )
    }
  ];

  const displayRiskData = riskData.length > 0 ? riskData : demoRiskData;
  const displayCashFlow = cashFlow || demoCashFlow;

  const highRiskCount = displayRiskData.filter(r => r.risk_level === 'High').length;
  const avgRiskScore = Math.round(displayRiskData.reduce((sum, r) => sum + r.risk_score, 0) / displayRiskData.length);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="spinner w-12 h-12 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading AI insights...</p>
        </div>
      </div>
    );
  }

  return (
  <div className="space-y-6">

    {/* 🔹 Header */}
    <div className="flex flex-col sm:flex-row justify-between gap-4 sm:items-center">
      <div>
        <h1 className="text-2xl font-semibold text-white">AI Insights</h1>
        <p className="text-gray-400 text-sm">
          Predictive analytics & risk intelligence
        </p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={fetchInsights}
          className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 text-sm"
        >
          <FiRefreshCw className="inline mr-2" />
          Refresh
        </button>

        <button className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm">
          <FiDownload className="inline mr-2" />
          Export
        </button>
      </div>
    </div>


    {/* 🔹 AI Banner */}
    <div className="bg-gradient-to-r from-blue-600/10 to-purple-600/10 border border-gray-800 rounded-xl p-4 flex gap-3">
      <FiActivity className="text-blue-400 mt-1" />
      <div>
        <p className="text-white text-sm font-medium">AI Powered Insights</p>
        <p className="text-gray-400 text-xs mt-1">
          Risk scoring and forecasting based on historical + real-time data.
        </p>
      </div>
    </div>


    {/* 🔹 Stats */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      <StatCard title="High Risk" value={highRiskCount} icon={FiAlertTriangle} />
      <StatCard title="Avg Risk Score" value={avgRiskScore} icon={FiActivity} />
      <StatCard title="Net Cash" value={`$${(displayCashFlow.summary.net_cash/1000).toFixed(0)}K`} icon={FiTrendingUp} />
      <StatCard title="Trend" value={displayCashFlow.summary.trend} icon={FiTrendingUp} />
    </div>


    {/* 🔹 Alerts */}
    {highRiskCount > 0 && (
      <div className="grid md:grid-cols-3 gap-4">
        {displayRiskData.filter(r => r.risk_level === 'High').slice(0,3).map((p) => (
          <div key={p.project_id} className="bg-red-600/10 border border-red-500/20 rounded-lg p-3">
            <p className="text-red-400 text-sm font-medium">{p.project_name}</p>
            <p className="text-xs text-gray-400 mt-1">
              Risk {p.risk_score}% — {p.factors[0]}
            </p>
          </div>
        ))}
      </div>
    )}


    {/* 🔹 Charts */}
    <div className="grid lg:grid-cols-3 gap-5">

      <div className="lg:col-span-2 bg-[#020617] border border-gray-800 rounded-xl p-4">
        <h3 className="text-sm text-gray-300 mb-3">Cash Flow Forecast</h3>
        <LineChart data={cashFlowChartData} height={300} />
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <h3 className="text-sm text-gray-300 mb-3">Risk Distribution</h3>
        <DoughnutChart data={riskDistribution} height={200} />
      </div>

    </div>


    {/* 🔹 Net Cash */}
    <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
      <h3 className="text-sm text-gray-300 mb-3">Net Cash Flow</h3>
      <BarChart data={netCashChartData} height={250} />
    </div>


    {/* 🔹 Table */}
    <div className="bg-[#020617] border border-gray-800 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-gray-800">
        <h3 className="text-white text-sm">Project Risk Analysis</h3>
      </div>
      <DataTable columns={riskColumns} data={displayRiskData} />
    </div>


    {/* 🔹 Recommendations */}
    <div className="bg-[#020617] border border-gray-800 rounded-xl p-4 space-y-3">

      <div className="flex gap-3 p-3 bg-red-600/10 rounded-lg">
        <FiAlertTriangle className="text-red-400 mt-1" />
        <div>
          <p className="text-white text-sm font-medium">Critical Project</p>
          <p className="text-gray-400 text-xs">
            Immediate budget review required.
          </p>
        </div>
      </div>

      <div className="flex gap-3 p-3 bg-yellow-600/10 rounded-lg">
        <FiInfo className="text-yellow-400 mt-1" />
        <div>
          <p className="text-white text-sm font-medium">Supply Risk</p>
          <p className="text-gray-400 text-xs">
            Consider alternate suppliers.
          </p>
        </div>
      </div>

      <div className="flex gap-3 p-3 bg-green-600/10 rounded-lg">
        <FiTrendingUp className="text-green-400 mt-1" />
        <div>
          <p className="text-white text-sm font-medium">Positive Trend</p>
          <p className="text-gray-400 text-xs">
            Reallocate surplus resources.
          </p>
        </div>
      </div>

    </div>

  </div>
);
};

export default Insights;
