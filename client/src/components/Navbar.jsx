import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { FiBell, FiSearch, FiUser, FiSettings, FiLogOut } from 'react-icons/fi';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const notifications = [
    { id: 1, title: 'Invoice Overdue', message: 'INV-2024-006 is 30 days overdue', type: 'warning' },
    { id: 2, title: 'Budget Alert', message: 'Project "Riverside" is over budget', type: 'danger' },
    { id: 3, title: 'New Payment', message: 'Payment of $216,000 received', type: 'success' }
  ];

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      {/* Search */}
      <div className="flex-1 max-w-md">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search projects, invoices..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <FiBell className="text-xl" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
              <div className="p-4 border-b border-gray-200">
                <h3 className="font-semibold">Notifications</h3>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className="p-4 hover:bg-gray-50 border-b border-gray-100 cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-2 h-2 mt-2 rounded-full ${
                        notif.type === 'danger' ? 'bg-red-500' :
                        notif.type === 'warning' ? 'bg-yellow-500' : 'bg-green-500'
                      }`}></div>
                      <div>
                        <p className="font-medium text-sm">{notif.title}</p>
                        <p className="text-sm text-gray-500">{notif.message}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-3 text-center border-t border-gray-200">
                <button className="text-primary-600 text-sm hover:underline">
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-3 p-2 hover:bg-gray-100 rounded-lg"
          >
            <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white">
              <FiUser className="text-sm" />
            </div>
            <div className="text-left hidden md:block">
              <p className="text-sm font-medium">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-gray-500">{user?.role}</p>
            </div>
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
              <div className="p-2">
                <a
                  href="/profile"
                  className="flex items-center gap-3 p-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  <FiUser />
                  <span>Profile</span>
                </a>
                <a
                  href="/settings"
                  className="flex items-center gap-3 p-2 text-gray-700 hover:bg-gray-100 rounded-lg"
                >
                  <FiSettings />
                  <span>Settings</span>
                </a>
                <hr className="my-2" />
                <button
                  onClick={logout}
                  className="w-full flex items-center gap-3 p-2 text-red-600 hover:bg-red-50 rounded-lg"
                >
                  <FiLogOut />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
