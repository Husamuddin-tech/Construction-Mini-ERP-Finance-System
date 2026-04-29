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
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Audit Logs</h1>
          <p className="text-gray-500">Track all system activities and user actions</p>
        </div>
        <button className="btn btn-secondary" onClick={handleExport}>
          <FiDownload className="mr-2" />
          Export Logs
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-sm text-gray-500">Total Events</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500">Today's Events</p>
          <p className="text-2xl font-bold text-blue-600">{stats.today}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500">Login Events</p>
          <p className="text-2xl font-bold text-green-600">{stats.logins}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500">Data Changes</p>
          <p className="text-2xl font-bold text-orange-600">{stats.changes}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <FiFilter className="text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Filters:</span>
          </div>
          <div className="flex-1 min-w-[200px]">
            <Input
              placeholder="Search by user or details..."
              value={filters.user}
              onChange={(e) => setFilters({ ...filters, user: e.target.value })}
            />
          </div>
          <div className="w-40">
            <Select
              options={actionTypes}
              value={filters.action}
              onChange={(e) => setFilters({ ...filters, action: e.target.value })}
              placeholder="Action type"
            />
          </div>
          <div className="w-40">
            <Input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              placeholder="Start date"
            />
          </div>
          <div className="w-40">
            <Input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              placeholder="End date"
            />
          </div>
          <button 
            className="btn btn-primary"
            onClick={fetchLogs}
          >
            <FiSearch className="mr-2" />
            Search
          </button>
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={displayLogs}
        loading={loading}
        sortable
        actions={(row) => (
          <button 
            className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
            onClick={() => { setSelectedLog(row); setShowModal(true); }}
            title="View Details"
          >
            <FiEye />
          </button>
        )}
      />

      {/* Detail Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Audit Log Details"
        size="lg"
      >
        {selectedLog && (
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-lg ${
                selectedLog.action === 'DELETE' ? 'bg-red-100' :
                selectedLog.action === 'CREATE' ? 'bg-green-100' :
                selectedLog.action === 'UPDATE' ? 'bg-yellow-100' :
                'bg-blue-100'
              }`}>
                <FiActivity className={`text-xl ${
                  selectedLog.action === 'DELETE' ? 'text-red-600' :
                  selectedLog.action === 'CREATE' ? 'text-green-600' :
                  selectedLog.action === 'UPDATE' ? 'text-yellow-600' :
                  'text-blue-600'
                }`} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {selectedLog.action} - {selectedLog.resource}
                </h3>
                <p className="text-gray-500">{selectedLog.timestamp}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-500">User</p>
                <p className="font-medium">{selectedLog.user_name}</p>
                <p className="text-sm text-gray-500">{selectedLog.user_email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">IP Address</p>
                <p className="font-mono">{selectedLog.ip_address}</p>
              </div>
              {selectedLog.resource_id && (
                <div>
                  <p className="text-sm text-gray-500">Resource ID</p>
                  <p className="font-mono">{selectedLog.resource_id}</p>
                </div>
              )}
              <div className="col-span-2">
                <p className="text-sm text-gray-500">User Agent</p>
                <p className="text-sm text-gray-700">{selectedLog.user_agent}</p>
              </div>
            </div>

            <div>
              <p className="text-sm text-gray-500 mb-2">Details</p>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-700">{selectedLog.details}</p>
              </div>
            </div>

            <div className="flex justify-end">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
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
