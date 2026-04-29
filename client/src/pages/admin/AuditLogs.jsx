import { useState, useEffect } from 'react';
import { FiSearch, FiFilter, FiDownload, FiUser, FiActivity, FiClock, FiEye } from 'react-icons/fi';
import { adminAPI } from '../../services/api';
import DataTable from '../../components/DataTable';
import { Modal } from '../../components/Modal';
import { Input, Select } from '../../components/FormElements';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    user: '',
    action: '',
    startDate: '',
    endDate: ''
  });
  const [showModal, setShowModal] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getAuditLogs(filters);
      setLogs(response.data.data || demoLogs);
    } catch (error) {
      console.error('Error fetching logs:', error);
      setLogs(demoLogs);
    } finally {
      setLoading(false);
    }
  };

  const demoLogs = [
    {
      id: 1,
      timestamp: '2024-01-15 14:32:15',
      user_name: 'Ahmed Admin',
      user_email: 'admin@buildfinance.com',
      action: 'LOGIN',
      resource: 'Authentication',
      details: 'User logged in successfully',
      ip_address: '192.168.1.100',
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0'
    },
    {
      id: 2,
      timestamp: '2024-01-15 14:30:45',
      user_name: 'Sarah Finance',
      user_email: 'finance@buildfinance.com',
      action: 'CREATE',
      resource: 'Invoice',
      resource_id: 'INV-2024-006',
      details: 'Created invoice INV-2024-006 for Marina Development Corp, amount: $125,000',
      ip_address: '192.168.1.101',
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0'
    },
    {
      id: 3,
      timestamp: '2024-01-15 14:25:30',
      user_name: 'John Project',
      user_email: 'pm@buildfinance.com',
      action: 'UPDATE',
      resource: 'Project',
      resource_id: 'PRJ-001',
      details: 'Updated project Marina Tower progress from 72% to 75%',
      ip_address: '192.168.1.102',
      user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15'
    },
    {
      id: 4,
      timestamp: '2024-01-15 14:20:12',
      user_name: 'Ahmed Admin',
      user_email: 'admin@buildfinance.com',
      action: 'CREATE',
      resource: 'User',
      resource_id: 'USR-005',
      details: 'Created new user Michael Brown with role Project Manager',
      ip_address: '192.168.1.100',
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0'
    },
    {
      id: 5,
      timestamp: '2024-01-15 14:15:00',
      user_name: 'Sarah Finance',
      user_email: 'finance@buildfinance.com',
      action: 'DELETE',
      resource: 'Journal Entry',
      resource_id: 'JE-DRAFT-003',
      details: 'Deleted draft journal entry JE-DRAFT-003',
      ip_address: '192.168.1.101',
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0'
    },
    {
      id: 6,
      timestamp: '2024-01-15 14:10:22',
      user_name: 'System',
      user_email: 'system@buildfinance.com',
      action: 'SYSTEM',
      resource: 'Exchange Rates',
      details: 'Automated exchange rate update completed. Updated 4 currency rates.',
      ip_address: '127.0.0.1',
      user_agent: 'System Process'
    },
    {
      id: 7,
      timestamp: '2024-01-15 13:55:18',
      user_name: 'Sarah Finance',
      user_email: 'finance@buildfinance.com',
      action: 'UPDATE',
      resource: 'Account',
      resource_id: 'ACC-1100',
      details: 'Updated account balance for Accounts Receivable',
      ip_address: '192.168.1.101',
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0'
    },
    {
      id: 8,
      timestamp: '2024-01-15 13:45:00',
      user_name: 'John Project',
      user_email: 'pm@buildfinance.com',
      action: 'VIEW',
      resource: 'AI Insights',
      details: 'Viewed project risk analysis report',
      ip_address: '192.168.1.102',
      user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15'
    },
    {
      id: 9,
      timestamp: '2024-01-15 13:30:45',
      user_name: 'Ahmed Admin',
      user_email: 'admin@buildfinance.com',
      action: 'EXPORT',
      resource: 'Financial Report',
      details: 'Exported monthly financial report for December 2023',
      ip_address: '192.168.1.100',
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0'
    },
    {
      id: 10,
      timestamp: '2024-01-15 13:15:30',
      user_name: 'Sarah Finance',
      user_email: 'finance@buildfinance.com',
      action: 'LOGIN',
      resource: 'Authentication',
      details: 'User logged in successfully',
      ip_address: '192.168.1.101',
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0'
    }
  ];

  const columns = [
    { 
      key: 'timestamp', 
      label: 'Timestamp', 
      sortable: true,
      render: (value) => (
        <span className="text-sm text-gray-600 flex items-center gap-2">
          <FiClock className="text-gray-400" />
          {value}
        </span>
      )
    },
    { 
      key: 'user_name', 
      label: 'User', 
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
            <FiUser className="text-blue-600 text-sm" />
          </div>
          <div>
            <p className="font-medium text-gray-900">{value}</p>
            <p className="text-xs text-gray-500">{row.user_email}</p>
          </div>
        </div>
      )
    },
    { 
      key: 'action', 
      label: 'Action',
      render: (value) => {
        const colors = {
          'LOGIN': 'bg-blue-100 text-blue-800',
          'LOGOUT': 'bg-gray-100 text-gray-800',
          'CREATE': 'bg-green-100 text-green-800',
          'UPDATE': 'bg-yellow-100 text-yellow-800',
          'DELETE': 'bg-red-100 text-red-800',
          'VIEW': 'bg-purple-100 text-purple-800',
          'EXPORT': 'bg-indigo-100 text-indigo-800',
          'SYSTEM': 'bg-gray-100 text-gray-800'
        };
        return <span className={`badge ${colors[value] || 'bg-gray-100'}`}>{value}</span>;
      }
    },
    { 
      key: 'resource', 
      label: 'Resource',
      render: (value, row) => (
        <div>
          <p className="font-medium text-gray-900">{value}</p>
          {row.resource_id && (
            <p className="text-xs text-gray-500 font-mono">{row.resource_id}</p>
          )}
        </div>
      )
    },
    { 
      key: 'details', 
      label: 'Details',
      render: (value) => (
        <p className="text-sm text-gray-600 max-w-xs truncate" title={value}>
          {value}
        </p>
      )
    },
    { 
      key: 'ip_address', 
      label: 'IP Address',
      render: (value) => (
        <span className="text-sm font-mono text-gray-500">{value}</span>
      )
    }
  ];

  const actionTypes = [
    { value: 'LOGIN', label: 'Login' },
    { value: 'LOGOUT', label: 'Logout' },
    { value: 'CREATE', label: 'Create' },
    { value: 'UPDATE', label: 'Update' },
    { value: 'DELETE', label: 'Delete' },
    { value: 'VIEW', label: 'View' },
    { value: 'EXPORT', label: 'Export' },
    { value: 'SYSTEM', label: 'System' }
  ];

  const displayLogs = logs.length > 0 ? logs : demoLogs;

  const getStats = () => {
    const today = displayLogs.filter(l => l.timestamp.startsWith('2024-01-15'));
    return {
      total: displayLogs.length,
      today: today.length,
      logins: displayLogs.filter(l => l.action === 'LOGIN').length,
      changes: displayLogs.filter(l => ['CREATE', 'UPDATE', 'DELETE'].includes(l.action)).length
    };
  };

  const stats = getStats();

  const handleExport = () => {
    const csv = [
      ['Timestamp', 'User', 'Email', 'Action', 'Resource', 'Resource ID', 'Details', 'IP Address'].join(','),
      ...displayLogs.map(log => [
        log.timestamp,
        log.user_name,
        log.user_email,
        log.action,
        log.resource,
        log.resource_id || '',
        `"${log.details}"`,
        log.ip_address
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'audit_logs.csv';
    a.click();
  };

  return (
  <div className="space-y-6">

    {/* 🔹 Header */}
    <div className="flex flex-col sm:flex-row justify-between gap-4 sm:items-center">
      <div>
        <h1 className="text-2xl font-semibold text-white">Audit Logs</h1>
        <p className="text-gray-400 text-sm">
          Monitor system activity and security events
        </p>
      </div>

      <button
        onClick={handleExport}
        className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 text-sm"
      >
        <FiDownload className="inline mr-2" />
        Export Logs
      </button>
    </div>


    {/* 🔹 Stats */}
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Total Events</p>
        <p className="text-xl font-semibold text-white">{stats.total}</p>
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Today</p>
        <p className="text-xl font-semibold text-blue-400">{stats.today}</p>
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Logins</p>
        <p className="text-xl font-semibold text-green-400">{stats.logins}</p>
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Changes</p>
        <p className="text-xl font-semibold text-orange-400">{stats.changes}</p>
      </div>

    </div>


    {/* 🔹 Filters */}
    <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
      <div className="flex flex-wrap gap-4 items-center">

        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <FiFilter />
          Filters
        </div>

        <div className="flex-1 min-w-[200px]">
          <Input
            placeholder="Search logs..."
            value={filters.user}
            onChange={(e) => setFilters({ ...filters, user: e.target.value })}
          />
        </div>

        <div className="w-40">
          <Select
            options={actionTypes}
            value={filters.action}
            onChange={(e) => setFilters({ ...filters, action: e.target.value })}
          />
        </div>

        <div className="w-40">
          <Input
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
          />
        </div>

        <div className="w-40">
          <Input
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
          />
        </div>

        <button
          onClick={fetchLogs}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm"
        >
          <FiSearch className="inline mr-2" />
          Search
        </button>

      </div>
    </div>


    {/* 🔹 Table */}
    <div className="bg-[#020617] border border-gray-800 rounded-xl overflow-hidden">
      <DataTable
        columns={columns}
        data={displayLogs}
        loading={loading}
        searchable
        actions={(row) => (
          <button
            onClick={() => {
              setSelectedLog(row);
              setShowModal(true);
            }}
            className="p-2 rounded-lg text-blue-400 hover:bg-blue-600/10"
          >
            <FiEye />
          </button>
        )}
      />
    </div>


    {/* 🔹 Detail Modal */}
    <Modal
      isOpen={showModal}
      onClose={() => setShowModal(false)}
      title="Audit Log Details"
      size="lg"
    >
      {selectedLog && (
        <div className="space-y-6">

          {/* Header */}
          <div className="flex items-center gap-3">

            <div className="p-3 rounded-lg bg-blue-600/20">
              <FiActivity className="text-blue-400 text-lg" />
            </div>

            <div>
              <p className="text-white font-semibold">
                {selectedLog.action} • {selectedLog.resource}
              </p>
              <p className="text-gray-400 text-sm">
                {selectedLog.timestamp}
              </p>
            </div>

          </div>


          {/* Info */}
          <div className="grid grid-cols-2 gap-4 text-sm">

            <div>
              <p className="text-gray-400">User</p>
              <p className="text-white">{selectedLog.user_name}</p>
              <p className="text-gray-500">{selectedLog.user_email}</p>
            </div>

            <div>
              <p className="text-gray-400">IP Address</p>
              <p className="text-gray-300 font-mono">
                {selectedLog.ip_address}
              </p>
            </div>

            {selectedLog.resource_id && (
              <div>
                <p className="text-gray-400">Resource ID</p>
                <p className="text-gray-300 font-mono">
                  {selectedLog.resource_id}
                </p>
              </div>
            )}

            <div className="col-span-2">
              <p className="text-gray-400">User Agent</p>
              <p className="text-gray-300 text-xs">
                {selectedLog.user_agent}
              </p>
            </div>

          </div>


          {/* Details */}
          <div>
            <p className="text-gray-400 mb-2 text-sm">Details</p>
            <div className="bg-gray-900 p-4 rounded-lg text-gray-300 text-sm">
              {selectedLog.details}
            </div>
          </div>


          <div className="flex justify-end">
            <button
              onClick={() => setShowModal(false)}
              className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 text-sm"
            >
              Close
            </button>
          </div>

        </div>
      )}
    </Modal>

  </div>
);
};

export default AuditLogs;
