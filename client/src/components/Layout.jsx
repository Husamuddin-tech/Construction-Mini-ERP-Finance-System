import { useState } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-[#0f172a] text-white overflow-hidden">

      {/* 🌑 Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* 📌 Sidebar */}
      <div
        className={`
          fixed inset-y-0 left-0 z-30 lg:relative lg:z-auto
          transition-all duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          onClose={() => setSidebarOpen(false)}
        />
      </div>

      {/* 📊 Main Content */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* 🔝 Navbar */}
        <Navbar onMenuClick={() => setSidebarOpen(true)} />

        {/* 📄 Page Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#020617]">
          
          {/* Content Container */}
          <div className="max-w-7xl mx-auto">
            {children}
          </div>

        </main>
      </div>
    </div>
  );
};

export default Layout;