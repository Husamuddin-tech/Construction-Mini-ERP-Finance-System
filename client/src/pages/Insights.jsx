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
        insightAPI.getRiskScores(),
        insightAPI.getCashFlow()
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
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI Insights</h1>
          <p className="text-gray-500">Predictive risk scoring and cash flow forecasting</p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-secondary" onClick={fetchInsights}>
            <FiRefreshCw className="mr-2" />
            Refresh
          </button>
          <button className="btn btn-secondary">
            <FiDownload className="mr-2" />
            Export Report
          </button>
        </div>
      </div>

      {/* AI Info Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <FiActivity className="text-blue-600" />
          </div>
          <div>
            <h3 className="font-medium text-gray-900">AI-Powered Analysis</h3>
            <p className="text-sm text-gray-600 mt-1">
              Our predictive models analyze project data, historical trends, and market conditions 
              to provide risk scores and cash flow forecasts. Insights are updated daily.
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="High Risk Projects"
          value={highRiskCount}
          icon={FiAlertTriangle}
          iconColor="text-red-600"
          iconBg="bg-red-100"
        />
        <StatCard
          title="Average Risk Score"
          value={avgRiskScore}
          icon={FiActivity}
          iconColor={avgRiskScore >= 50 ? 'text-yellow-600' : 'text-green-600'}
          iconBg={avgRiskScore >= 50 ? 'bg-yellow-100' : 'bg-green-100'}
        />
        <StatCard
          title="Forecasted Net Cash"
          value={`$${(displayCashFlow.summary.net_cash / 1000).toFixed(0)}K`}
          change={12}
          changeType="increase"
          icon={FiTrendingUp}
          iconColor="text-green-600"
          iconBg="bg-green-100"
        />
        <StatCard
          title="Cash Flow Trend"
          value={displayCashFlow.summary.trend === 'positive' ? 'Positive' : 'Negative'}
          icon={displayCashFlow.summary.trend === 'positive' ? FiTrendingUp : FiTrendingDown}
          iconColor={displayCashFlow.summary.trend === 'positive' ? 'text-green-600' : 'text-red-600'}
          iconBg={displayCashFlow.summary.trend === 'positive' ? 'bg-green-100' : 'bg-red-100'}
        />
      </div>

      {/* Risk Alerts */}
      {highRiskCount > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayRiskData
            .filter(r => r.risk_level === 'High')
            .slice(0, 3)
            .map((project) => (
              <AlertCard
                key={project.project_id}
                title={project.project_name}
                message={`Risk Score: ${project.risk_score}% - ${project.factors[0]}`}
                type="danger"
                actionLabel="View Details"
              />
            ))
          }
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cash Flow Forecast */}
        <div className="lg:col-span-2 card">
          <div className="card-header">
            <h3 className="card-title">Cash Flow Forecast (6 Months)</h3>
            <span className="badge badge-info">AI Predicted</span>
          </div>
          <div className="p-6">
            <LineChart data={cashFlowChartData} height={300} />
          </div>
        </div>

        {/* Risk Distribution */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Risk Distribution</h3>
          </div>
          <div className="p-6">
            <DoughnutChart data={riskDistribution} height={200} />
          </div>
          <div className="px-6 pb-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-500"></span>
                  <span className="text-gray-600">High Risk</span>
                </div>
                <span className="font-medium">{displayRiskData.filter(r => r.risk_level === 'High').length} projects</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
                  <span className="text-gray-600">Medium Risk</span>
                </div>
                <span className="font-medium">{displayRiskData.filter(r => r.risk_level === 'Medium').length} projects</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-green-500"></span>
                  <span className="text-gray-600">Low Risk</span>
                </div>
                <span className="font-medium">{displayRiskData.filter(r => r.risk_level === 'Low').length} projects</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Net Cash Flow Bar Chart */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Net Cash Flow by Month</h3>
        </div>
        <div className="p-6">
          <BarChart data={netCashChartData} height={250} />
        </div>
      </div>

      {/* Risk Analysis Table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Project Risk Analysis</h3>
          <p className="text-sm text-gray-500">Last updated: January 15, 2024</p>
        </div>
        <DataTable
          columns={riskColumns}
          data={displayRiskData}
          sortable
          searchable
        />
      </div>

      {/* Recommendations */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">AI Recommendations</h3>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex items-start gap-4 p-4 bg-red-50 rounded-lg">
            <div className="p-2 bg-red-100 rounded-lg">
              <FiAlertTriangle className="text-red-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">High Priority: Hospital Wing Project</h4>
              <p className="text-sm text-gray-600 mt-1">
                Budget variance of 18% detected. Recommend immediate cost review and contingency planning. 
                Consider renegotiating supplier contracts to reduce material costs.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-4 bg-yellow-50 rounded-lg">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <FiInfo className="text-yellow-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Medium Priority: Marina Tower</h4>
              <p className="text-sm text-gray-600 mt-1">
                Supply chain delays may impact timeline. Recommend identifying alternative suppliers 
                and building buffer stock for critical materials.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-4 bg-green-50 rounded-lg">
            <div className="p-2 bg-green-100 rounded-lg">
              <FiTrendingUp className="text-green-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Positive Trend: School Building</h4>
              <p className="text-sm text-gray-600 mt-1">
                Project is 5% under budget and ahead of schedule. Consider reallocating surplus 
                resources to high-risk projects.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Insights;
