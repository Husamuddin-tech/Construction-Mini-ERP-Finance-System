import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';

export const Card = ({ children, className = '' }) => {
  return (
    <div className={`card ${className}`}>
      {children}
    </div>
  );
};

export const StatCard = ({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendValue, 
  color = 'primary',
  subtitle 
}) => {
  const colorClasses = {
    primary: 'bg-primary-50 text-primary-600',
    success: 'bg-green-50 text-green-600',
    warning: 'bg-yellow-50 text-yellow-600',
    danger: 'bg-red-50 text-red-600',
    purple: 'bg-purple-50 text-purple-600'
  };

  return (
    <div className="card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${
              trend === 'up' ? 'text-green-600' : 'text-red-600'
            }`}>
              {trend === 'up' ? <FiTrendingUp /> : <FiTrendingDown />}
              <span>{trendValue}</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ${colorClasses[color]}`}>
            <Icon className="text-2xl" />
          </div>
        )}
      </div>
    </div>
  );
};

export const AlertCard = ({ type = 'info', title, message, action }) => {
  const typeClasses = {
    info: 'border-blue-200 bg-blue-50',
    success: 'border-green-200 bg-green-50',
    warning: 'border-yellow-200 bg-yellow-50',
    danger: 'border-red-200 bg-red-50'
  };

  const dotClasses = {
    info: 'bg-blue-500',
    success: 'bg-green-500',
    warning: 'bg-yellow-500',
    danger: 'bg-red-500'
  };

  return (
    <div className={`p-4 rounded-lg border ${typeClasses[type]}`}>
      <div className="flex items-start gap-3">
        <div className={`w-2 h-2 mt-2 rounded-full ${dotClasses[type]}`}></div>
        <div className="flex-1">
          <p className="font-medium text-gray-900">{title}</p>
          <p className="text-sm text-gray-600 mt-1">{message}</p>
          {action && (
            <button className="text-sm text-primary-600 hover:underline mt-2">
              {action}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const RiskBadge = ({ level }) => {
  const classes = {
    Critical: 'bg-red-100 text-red-800',
    High: 'bg-orange-100 text-orange-800',
    Medium: 'bg-yellow-100 text-yellow-800',
    Low: 'bg-green-100 text-green-800'
  };

  return (
    <span className={`badge ${classes[level] || 'badge-gray'}`}>
      {level}
    </span>
  );
};

export const StatusBadge = ({ status }) => {
  const classes = {
    Active: 'badge-success',
    Completed: 'badge-info',
    'On Hold': 'badge-warning',
    Cancelled: 'badge-gray',
    Paid: 'badge-success',
    Partial: 'badge-warning',
    Overdue: 'badge-danger',
    Sent: 'badge-info',
    Draft: 'badge-gray',
    Pending: 'badge-warning',
    Approved: 'badge-success',
    Rejected: 'badge-danger'
  };

  return (
    <span className={`badge ${classes[status] || 'badge-gray'}`}>
      {status}
    </span>
  );
};

export const ProgressBar = ({ value, max = 100, color = 'primary', showLabel = true }) => {
  const percentage = Math.min(100, (value / max) * 100);
  
  const colorClasses = {
    primary: 'bg-primary-600',
    success: 'bg-green-600',
    warning: 'bg-yellow-600',
    danger: 'bg-red-600'
  };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between text-sm mb-1">
          <span className="text-gray-500">{value.toLocaleString()}</span>
          <span className="text-gray-400">{percentage.toFixed(0)}%</span>
        </div>
      )}
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className={`h-full ${colorClasses[color]} transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

export default Card;
