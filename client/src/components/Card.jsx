import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';


// 🔹 Base Card
export const Card = ({ children, className = '' }) => {
  return (
    <div className={`
      bg-[#020617] border border-gray-800 rounded-xl p-4
      shadow-sm hover:shadow-md transition duration-200
      ${className}
    `}>
      {children}
    </div>
  );
};


// 🔹 Stat Card
export const StatCard = ({
  title,
  value,
  icon: Icon,
  trend,
  trendValue,
  color = 'blue',
  subtitle
}) => {

  const iconColors = {
    blue: 'bg-blue-600/20 text-blue-400',
    green: 'bg-green-600/20 text-green-400',
    red: 'bg-red-600/20 text-red-400',
    yellow: 'bg-yellow-600/20 text-yellow-400',
    purple: 'bg-purple-600/20 text-purple-400'
  };

  return (
    <Card>
      <div className="flex justify-between items-start">

        <div>
          <p className="text-xs text-gray-400 mb-1">{title}</p>

          <h2 className="text-xl font-semibold text-white">
            {value}
          </h2>

          {subtitle && (
            <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
          )}

          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-xs
              ${trend === 'up' ? 'text-green-400' : 'text-red-400'}`}>
              {trend === 'up' ? <FiTrendingUp /> : <FiTrendingDown />}
              {trendValue}
            </div>
          )}
        </div>

        {Icon && (
          <div className={`p-2 rounded-lg ${iconColors[color]}`}>
            <Icon className="text-lg" />
          </div>
        )}

      </div>
    </Card>
  );
};


// 🔹 Alert Card
export const AlertCard = ({ type = 'info', title, message, action }) => {

  const typeStyles = {
    info: 'bg-blue-600/10 border-blue-500/20 text-blue-300',
    success: 'bg-green-600/10 border-green-500/20 text-green-300',
    warning: 'bg-yellow-600/10 border-yellow-500/20 text-yellow-300',
    danger: 'bg-red-600/10 border-red-500/20 text-red-300'
  };

  return (
    <div className={`
      border rounded-xl p-4
      ${typeStyles[type]}
    `}>
      <p className="font-medium text-sm">{title}</p>
      <p className="text-xs opacity-80 mt-1">{message}</p>

      {action && (
        <button className="text-xs mt-2 underline hover:opacity-80">
          {action}
        </button>
      )}
    </div>
  );
};


// 🔹 Risk Badge
export const RiskBadge = ({ level }) => {

  const styles = {
    Critical: 'bg-red-600/20 text-red-400',
    High: 'bg-orange-600/20 text-orange-400',
    Medium: 'bg-yellow-600/20 text-yellow-400',
    Low: 'bg-green-600/20 text-green-400'
  };

  return (
    <span className={`px-2 py-1 text-xs rounded-md ${styles[level] || 'bg-gray-700 text-gray-300'}`}>
      {level}
    </span>
  );
};


// 🔹 Status Badge
export const StatusBadge = ({ status }) => {

  const styles = {
    Active: 'bg-green-600/20 text-green-400',
    Completed: 'bg-blue-600/20 text-blue-400',
    'On Hold': 'bg-yellow-600/20 text-yellow-400',
    Cancelled: 'bg-gray-600/20 text-gray-400',
    Paid: 'bg-green-600/20 text-green-400',
    Partial: 'bg-yellow-600/20 text-yellow-400',
    Overdue: 'bg-red-600/20 text-red-400',
    Sent: 'bg-blue-600/20 text-blue-400',
    Draft: 'bg-gray-600/20 text-gray-400',
    Pending: 'bg-yellow-600/20 text-yellow-400',
    Approved: 'bg-green-600/20 text-green-400',
    Rejected: 'bg-red-600/20 text-red-400'
  };

  return (
    <span className={`px-2 py-1 text-xs rounded-md ${styles[status] || 'bg-gray-700 text-gray-300'}`}>
      {status}
    </span>
  );
};


// 🔹 Progress Bar
export const ProgressBar = ({
  value,
  max = 100,
  color = 'blue',
  showLabel = true
}) => {

  const percentage = Math.min(100, (value / max) * 100);

  const colors = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500'
  };

  return (
    <div className="w-full">

      {showLabel && (
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>{value}</span>
          <span>{percentage.toFixed(0)}%</span>
        </div>
      )}

      <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`${colors[color]} h-full transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>

    </div>
  );
};


export default Card;