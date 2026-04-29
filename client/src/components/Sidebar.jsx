import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiHome, FiDollarSign, FiBriefcase, FiSettings,
  FiTrendingUp, FiFileText, FiMenu, FiX, FiLogOut, FiUser,
  FiChevronDown, FiLayers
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

  const isActive = (path) => location.pathname === path;
  const isSubmenuActive = (submenu) => submenu?.some(item => location.pathname === item.path);

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: FiHome },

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
        { name: 'Audit Logs', path: '/admin/audit' },
        { name: 'Integrations', path: '/admin/integrations' }
      ]
    }
  ];

  return (
    <aside
      className={`h-screen transition-all duration-300 flex flex-col
      ${collapsed ? 'w-20' : 'w-64'}
      bg-gradient-to-b from-[#020617] to-[#0f172a] border-r border-gray-800`}
    >

      {/* 🔷 Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-800">
        {!collapsed && (
          <Link to="/dashboard" className="flex items-center gap-2">
            <FiLayers className="text-blue-500 text-2xl" />
            <span className="font-semibold text-lg tracking-wide">
              ConstructERP
            </span>
          </Link>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-lg hover:bg-gray-800 transition"
        >
          {collapsed ? <FiMenu /> : <FiX />}
        </button>
      </div>


      {/* 🔹 Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-2">

        {menuItems.map((item) => {
          if (item.show === false) return null;

          const Icon = item.icon;
          const hasSubmenu = item.submenu?.length > 0;
          const isOpen = openMenus[item.name] || isSubmenuActive(item.submenu);

          if (hasSubmenu) {
            return (
              <div key={item.name}>

                {/* Parent */}
                <button
                  onClick={() => toggleMenu(item.name)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition
                  ${
                    isSubmenuActive(item.submenu)
                      ? 'bg-blue-600/20 text-blue-400'
                      : 'hover:bg-gray-800 text-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="text-lg" />
                    {!collapsed && <span>{item.name}</span>}
                  </div>

                  {!collapsed && (
                    <FiChevronDown
                      className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  )}
                </button>

                {/* Submenu */}
                {!collapsed && isOpen && (
                  <div className="ml-6 mt-1 space-y-1">
                    {item.submenu.map((subItem) => (
                      <Link
                        key={subItem.path}
                        to={subItem.path}
                        className={`block px-3 py-2 rounded-lg text-sm transition
                        ${
                          isActive(subItem.path)
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-400 hover:text-white hover:bg-gray-800'
                        }`}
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
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition
              ${
                isActive(item.path)
                  ? 'bg-blue-600 text-white'
                  : 'hover:bg-gray-800 text-gray-300'
              }`}
            >
              <Icon className="text-lg" />
              {!collapsed && <span>{item.name}</span>}
            </Link>
          );
        })}
      </nav>


      {/* 👤 User Section */}
      <div className="p-3 border-t border-gray-800">

        {!collapsed && (
          <div className="flex items-center gap-3 mb-3 p-2 rounded-lg bg-gray-800/40">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center">
              <FiUser />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-gray-400 truncate">
                {user?.role}
              </p>
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition
          text-gray-400 hover:text-white hover:bg-red-600/20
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