import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  FiBell, FiSearch, FiUser, FiSettings, FiLogOut, FiMenu
} from 'react-icons/fi';

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const dropdownRef = useRef();
  const notifRef = useRef();

  // 🔥 Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const notifications = [
    { id: 1, title: 'Invoice Overdue', message: 'INV-2024-006 is overdue', type: 'warning' },
    { id: 2, title: 'Budget Alert', message: 'Project exceeded budget', type: 'danger' },
    { id: 3, title: 'Payment Received', message: '₹2,16,000 received', type: 'success' }
  ];

  return (
    <header className="h-16 flex items-center justify-between px-4 sm:px-6
      bg-[#020617]/80 backdrop-blur-md border-b border-gray-800">

      {/* 🔹 Left Section */}
      <div className="flex items-center gap-4 w-full max-w-md">

        {/* Mobile menu */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg hover:bg-gray-800"
        >
          <FiMenu className="text-lg" />
        </button>

        {/* Search */}
        <div className="relative w-full">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search..."
            className="w-full pl-10 pr-4 py-2 rounded-lg
            bg-[#0f172a] border border-gray-700
            text-sm text-gray-200
            focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>


      {/* 🔹 Right Section */}
      <div className="flex items-center gap-3">

        {/* 🔔 Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg hover:bg-gray-800 transition"
          >
            <FiBell className="text-lg text-gray-300" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-[#020617] border border-gray-800 rounded-xl shadow-xl z-50">

              <div className="p-4 border-b border-gray-800">
                <h3 className="text-sm font-semibold text-gray-200">Notifications</h3>
              </div>

              <div className="max-h-80 overflow-y-auto">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    className="p-3 hover:bg-gray-800 transition cursor-pointer border-b border-gray-800"
                  >
                    <div className="flex gap-3">
                      <div className={`w-2 h-2 mt-2 rounded-full
                        ${notif.type === 'danger' ? 'bg-red-500' :
                          notif.type === 'warning' ? 'bg-yellow-500' :
                          'bg-green-500'}`}
                      />
                      <div>
                        <p className="text-sm text-gray-200 font-medium">
                          {notif.title}
                        </p>
                        <p className="text-xs text-gray-400">
                          {notif.message}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 text-center border-t border-gray-800">
                <button className="text-blue-500 text-sm hover:underline">
                  View all
                </button>
              </div>
            </div>
          )}
        </div>


        {/* 👤 User */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-800 transition"
          >
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
              <FiUser className="text-sm text-white" />
            </div>

            <div className="hidden md:block text-left">
              <p className="text-sm text-gray-200 font-medium">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-gray-400">
                {user?.role}
              </p>
            </div>
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-[#020617] border border-gray-800 rounded-xl shadow-xl z-50">

              <div className="p-2 space-y-1">

                <a
                  href="/profile"
                  className="flex items-center gap-3 px-3 py-2 text-gray-300 hover:bg-gray-800 rounded-lg"
                >
                  <FiUser />
                  Profile
                </a>

                <a
                  href="/settings"
                  className="flex items-center gap-3 px-3 py-2 text-gray-300 hover:bg-gray-800 rounded-lg"
                >
                  <FiSettings />
                  Settings
                </a>

                <hr className="border-gray-800" />

                <button
                  onClick={logout}
                  className="w-full flex items-center gap-3 px-3 py-2 text-red-400 hover:bg-red-600/20 rounded-lg"
                >
                  <FiLogOut />
                  Logout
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