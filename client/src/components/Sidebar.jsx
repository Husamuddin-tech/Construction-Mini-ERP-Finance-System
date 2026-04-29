import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FiHome, FiDollarSign, FiBriefcase, FiUsers, FiSettings,
  FiTrendingUp, FiFileText, FiMenu, FiX, FiLogOut, FiUser,
  FiChevronDown, FiBook, FiPieChart, FiLayers
} from 'react-icons/fi';

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [openMenus, setOpenMenus] = useState({});
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, isAdmin, isFinanceManager } = useAuth();

  const toggleMenu = (menu) => {
    setOpenMenus(prev => ({ ...prev, [menu]: !prev[menu] }));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: FiHome
    },
    {
      name: 'Projects',
      icon: FiBriefcase,
      submenu: [
        { name: 'All Projects', path: '/projects' },
        { name: 'Project Health', path: '/projects/health' }
      ]
    },
    {
      name: 'Finance',
      icon: FiDollarSign,
      show: isFinanceManager,
      submenu: [
        { name: 'Dashboard', path: '/finance' },
        { name: 'Invoices', path: '/finance/invoices' },
        { name: 'Accounts', path: '/finance/accounts' },
        { name: 'Journal Entries', path: '/finance/journal' },
        { name: 'Vendors', path: '/finance/vendors' },
        { name: 'Customers', path: '/finance/customers' }
      ]
    },
    {
      name: 'Reports',
      icon: FiFileText,
      show: isFinanceManager,
      submenu: [
        { name: 'Balance Sheet', path: '/reports/balance-sheet' },
        { name: 'Profit & Loss', path: '/reports/profit-loss' },
        { name: 'Cash Flow', path: '/reports/cash-flow' }
      ]
    },
    {
      name: 'AI Insights',
      icon: FiTrendingUp,
      submenu: [
        { name: 'Risk Analysis', path: '/insights/risk' },
        { name: 'Cash Forecast', path: '/insights/forecast' },
        { name: 'Budget Analysis', path: '/insights/budget' }
      ]
    },
    {
      name: 'Administration',
      icon: FiSettings,
      show: isAdmin,
      submenu: [
        { name: 'Users', path: '/admin/users' },
        { name: 'Audit Logs', path: '/admin/audit-logs' },
        { name: 'Integrations', path: '/admin/integrations' }
      ]
    }
  ];

  const isActive = (path) => location.pathname === path;
  const isSubmenuActive = (submenu) => submenu?.some(item => location.pathname === item.path);

  return (
    <aside className={`bg-gray-900 text-white min-h-screen transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'}`}>
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-800">
        {!collapsed && (
          <Link to="/dashboard" className="flex items-center gap-2">
            <FiLayers className="text-primary-500 text-2xl" />
            <span className="font-bold text-lg">ConstructERP</span>
          </Link>
        )}
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 hover:bg-gray-800 rounded-lg"
        >
          {collapsed ? <FiMenu /> : <FiX />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-2">
        {menuItems.map((item) => {
          if (item.show === false) return null;
          
          const Icon = item.icon;
          const hasSubmenu = item.submenu?.length > 0;
          const isOpen = openMenus[item.name] || isSubmenuActive(item.submenu);

          if (hasSubmenu) {
            return (
              <div key={item.name}>
                <button
                  onClick={() => toggleMenu(item.name)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-800 transition-colors
                    ${isSubmenuActive(item.submenu) ? 'bg-gray-800 text-primary-400' : ''}`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="text-lg" />
                    {!collapsed && <span>{item.name}</span>}
                  </div>
                  {!collapsed && (
                    <FiChevronDown className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  )}
                </button>
                {!collapsed && isOpen && (
                  <div className="ml-6 mt-2 space-y-1">
                    {item.submenu.map((subItem) => (
                      <Link
                        key={subItem.path}
                        to={subItem.path}
                        className={`block p-2 pl-4 rounded-lg text-sm transition-colors
                          ${isActive(subItem.path) 
                            ? 'bg-primary-600 text-white' 
                            : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
                      >
                        {subItem.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors
                ${isActive(item.path) ? 'bg-primary-600 text-white' : 'hover:bg-gray-800'}`}
            >
              <Icon className="text-lg" />
              {!collapsed && <span>{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User section */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-800">
        {!collapsed && (
          <div className="flex items-center gap-3 mb-3 p-2">
            <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center">
              <FiUser />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-gray-400 truncate">{user?.role}</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors
            ${collapsed ? 'justify-center' : ''}`}
        >
          <FiLogOut />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
