import { useState, useEffect } from 'react';
import { FiPlus, FiSearch, FiFilter, FiDownload, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { financeAPI } from '../../services/api';
import DataTable from '../../components/DataTable';
import { Modal, FormModal } from '../../components/Modal';
import { Input, Select, CurrencyInput, Textarea } from '../../components/FormElements';

const GeneralLedger = () => {
  const [accounts, setAccounts] = useState([]);
  const [journalEntries, setJournalEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('accounts');
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState(null);

  const [accountForm, setAccountForm] = useState({
    account_code: '',
    account_name: '',
    account_type: '',
    currency: 'USD',
    description: ''
  });

  const [entryForm, setEntryForm] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    reference_number: '',
    lines: [
      { account_id: '', debit: '', credit: '', description: '' },
      { account_id: '', debit: '', credit: '', description: '' }
    ]
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [accountsRes, entriesRes] = await Promise.all([
        financeAPI.getAccounts(),
        financeAPI.getJournalEntries()
      ]);
      setAccounts(accountsRes.data.data || []);
      setJournalEntries(entriesRes.data.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      // Use demo data
      setAccounts(demoAccounts);
      setJournalEntries(demoJournalEntries);
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    { id: 1, account_code: '1000', account_name: 'Cash', account_type: 'Asset', balance: 250000, currency: 'USD' },
    { id: 2, account_code: '1100', account_name: 'Accounts Receivable', account_type: 'Asset', balance: 450000, currency: 'USD' },
    { id: 3, account_code: '1200', account_name: 'Inventory', account_type: 'Asset', balance: 180000, currency: 'USD' },
    { id: 4, account_code: '2000', account_name: 'Accounts Payable', account_type: 'Liability', balance: 120000, currency: 'USD' },
    { id: 5, account_code: '3000', account_name: 'Retained Earnings', account_type: 'Equity', balance: 500000, currency: 'USD' },
    { id: 6, account_code: '4000', account_name: 'Revenue', account_type: 'Revenue', balance: 850000, currency: 'USD' },
    { id: 7, account_code: '5000', account_name: 'Cost of Goods Sold', account_type: 'Expense', balance: 320000, currency: 'USD' }
  ];

  const demoJournalEntries = [
    { id: 1, entry_number: 'JE-001', date: '2024-01-15', description: 'Client Payment Received', total_amount: 125000, status: 'Posted', created_by: 'Admin' },
    { id: 2, entry_number: 'JE-002', date: '2024-01-14', description: 'Material Purchase', total_amount: 45000, status: 'Posted', created_by: 'Finance Manager' },
    { id: 3, entry_number: 'JE-003', date: '2024-01-13', description: 'Vendor Payment', total_amount: 32000, status: 'Posted', created_by: 'Admin' },
    { id: 4, entry_number: 'JE-004', date: '2024-01-12', description: 'Project Invoice', total_amount: 85000, status: 'Draft', created_by: 'Finance Manager' }
  ];

  const accountColumns = [
    { 
      key: 'account_code', 
      label: 'Code', 
      sortable: true,
      render: (value) => <span className="font-mono text-blue-600">{value}</span>
    },
    { key: 'account_name', label: 'Account Name', sortable: true },
    { 
      key: 'account_type', 
      label: 'Type', 
      sortable: true,
      render: (value) => {
        const colors = {
          Asset: 'bg-blue-100 text-blue-800',
          Liability: 'bg-red-100 text-red-800',
          Equity: 'bg-green-100 text-green-800',
          Revenue: 'bg-yellow-100 text-yellow-800',
          Expense: 'bg-purple-100 text-purple-800'
        };
        return <span className={`badge ${colors[value] || 'bg-gray-100'}`}>{value}</span>;
      }
    },
    { key: 'currency', label: 'Currency' },
    { 
      key: 'balance', 
      label: 'Balance', 
      sortable: true,
      render: (value, row) => (
        <span className={`font-medium ${
          row.account_type === 'Liability' || row.account_type === 'Expense' 
            ? 'text-red-600' 
            : 'text-green-600'
        }`}>
          ${value?.toLocaleString() || '0'}
        </span>
      )
    }
  ];

  const entryColumns = [
    { 
      key: 'entry_number', 
      label: 'Entry #', 
      sortable: true,
      render: (value) => <span className="font-mono text-blue-600">{value}</span>
    },
    { key: 'date', label: 'Date', sortable: true },
    { key: 'description', label: 'Description', sortable: true },
    { 
      key: 'total_amount', 
      label: 'Amount', 
      sortable: true,
      render: (value) => <span className="font-medium">${value?.toLocaleString()}</span>
    },
    { 
      key: 'status', 
      label: 'Status',
      render: (value) => (
        <span className={`badge ${value === 'Posted' ? 'badge-success' : 'badge-warning'}`}>
          {value}
        </span>
      )
    },
    { key: 'created_by', label: 'Created By' }
  ];

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    try {
      await financeAPI.createAccount(accountForm);
      setShowAccountModal(false);
      fetchData();
      setAccountForm({ account_code: '', account_name: '', account_type: '', currency: 'USD', description: '' });
    } catch (error) {
      console.error('Error creating account:', error);
    }
  };

  const handleCreateEntry = async (e) => {
    e.preventDefault();
    try {
      await financeAPI.createJournalEntry(entryForm);
      setShowEntryModal(false);
      fetchData();
    } catch (error) {
      console.error('Error creating journal entry:', error);
    }
  };

  const accountTypes = [
    { value: 'Asset', label: 'Asset' },
    { value: 'Liability', label: 'Liability' },
    { value: 'Equity', label: 'Equity' },
    { value: 'Revenue', label: 'Revenue' },
    { value: 'Expense', label: 'Expense' }
  ];

  const currencies = [
    { value: 'USD', label: 'USD - US Dollar' },
    { value: 'EUR', label: 'EUR - Euro' },
    { value: 'GBP', label: 'GBP - British Pound' },
    { value: 'SAR', label: 'SAR - Saudi Riyal' }
  ];

  return (
  <div className="space-y-6">

    {/* 🔹 Header */}
    <div className="flex flex-col sm:flex-row justify-between gap-4 sm:items-center">
      <div>
        <h1 className="text-2xl font-semibold text-white">General Ledger</h1>
        <p className="text-gray-400 text-sm">
          Chart of accounts and journal entries
        </p>
      </div>

      <div className="flex gap-3">
        <button className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 text-sm">
          <FiDownload className="inline mr-2" />
          Export
        </button>

        {activeTab === 'accounts' ? (
          <button
            onClick={() => setShowAccountModal(true)}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm"
          >
            <FiPlus className="inline mr-2" />
            New Account
          </button>
        ) : (
          <button
            onClick={() => setShowEntryModal(true)}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm"
          >
            <FiPlus className="inline mr-2" />
            New Entry
          </button>
        )}
      </div>
    </div>


    {/* 🔹 Tabs */}
    <div className="flex gap-2">
      <button
        onClick={() => setActiveTab('accounts')}
        className={`px-4 py-2 rounded-lg text-sm ${
          activeTab === 'accounts'
            ? 'bg-blue-600 text-white'
            : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
        }`}
      >
        Accounts
      </button>

      <button
        onClick={() => setActiveTab('entries')}
        className={`px-4 py-2 rounded-lg text-sm ${
          activeTab === 'entries'
            ? 'bg-blue-600 text-white'
            : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
        }`}
      >
        Journal Entries
      </button>
    </div>


    {/* 🔹 Content */}
    <div className="bg-[#020617] border border-gray-800 rounded-xl overflow-hidden">

      {activeTab === 'accounts' ? (
        <DataTable
          columns={accountColumns}
          data={accounts.length > 0 ? accounts : demoAccounts}
          loading={loading}
          searchable
          actions={(row) => (
            <div className="flex gap-2">

              <button className="p-2 rounded-lg text-gray-400 hover:bg-gray-800">
                <FiEdit2 />
              </button>

              <button className="p-2 rounded-lg text-red-400 hover:bg-red-600/10">
                <FiTrash2 />
              </button>

            </div>
          )}
        />
      ) : (
        <DataTable
          columns={entryColumns}
          data={journalEntries.length > 0 ? journalEntries : demoJournalEntries}
          loading={loading}
          searchable
          actions={(row) => (
            <div className="flex gap-2">

              <button className="p-2 rounded-lg text-gray-400 hover:bg-gray-800">
                <FiEdit2 />
              </button>

            </div>
          )}
        />
      )}

    </div>


    {/* 🔹 Account Modal */}
    <FormModal
      isOpen={showAccountModal}
      onClose={() => setShowAccountModal(false)}
      title="Create Account"
      onSubmit={handleCreateAccount}
      submitText="Create Account"
    >
      <div className="grid grid-cols-2 gap-4">

        <Input
          label="Account Code"
          value={accountForm.account_code}
          onChange={(e) => setAccountForm({ ...accountForm, account_code: e.target.value })}
        />

        <Input
          label="Account Name"
          value={accountForm.account_name}
          onChange={(e) => setAccountForm({ ...accountForm, account_name: e.target.value })}
        />

        <Select
          label="Type"
          options={accountTypes}
          value={accountForm.account_type}
          onChange={(e) => setAccountForm({ ...accountForm, account_type: e.target.value })}
        />

        <Select
          label="Currency"
          options={currencies}
          value={accountForm.currency}
          onChange={(e) => setAccountForm({ ...accountForm, currency: e.target.value })}
        />

      </div>

      <Textarea
        label="Description"
        value={accountForm.description}
        onChange={(e) => setAccountForm({ ...accountForm, description: e.target.value })}
        className="mt-4"
      />

    </FormModal>


    {/* 🔹 Journal Entry Modal */}
    <FormModal
      isOpen={showEntryModal}
      onClose={() => setShowEntryModal(false)}
      title="Create Journal Entry"
      onSubmit={handleCreateEntry}
      submitText="Post Entry"
    >

      <div className="grid grid-cols-2 gap-4 mb-4">

        <Input
          type="date"
          label="Date"
          value={entryForm.date}
          onChange={(e) => setEntryForm({ ...entryForm, date: e.target.value })}
        />

        <Input
          label="Reference"
          value={entryForm.reference_number}
          onChange={(e) => setEntryForm({ ...entryForm, reference_number: e.target.value })}
        />

      </div>

      <Textarea
        label="Description"
        value={entryForm.description}
        onChange={(e) => setEntryForm({ ...entryForm, description: e.target.value })}
      />

      {/* 🔥 Entry Lines Table */}
      <div className="mt-4 border border-gray-800 rounded-lg overflow-hidden">

        <table className="w-full text-sm">

          <thead className="bg-gray-900 text-gray-400">
            <tr>
              <th className="text-left p-3">Account</th>
              <th className="text-right p-3">Debit</th>
              <th className="text-right p-3">Credit</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-800">
            {entryForm.lines.map((line, index) => (
              <tr key={index}>

                <td className="p-2">
                  <select
                    className="w-full bg-[#020617] border border-gray-700 rounded px-2 py-1 text-gray-200"
                    value={line.account_id}
                    onChange={(e) => {
                      const newLines = [...entryForm.lines];
                      newLines[index].account_id = e.target.value;
                      setEntryForm({ ...entryForm, lines: newLines });
                    }}
                  >
                    <option value="">Select Account</option>
                    {(accounts.length > 0 ? accounts : demoAccounts).map(acc => (
                      <option key={acc.id} value={acc.id}>
                        {acc.account_code} - {acc.account_name}
                      </option>
                    ))}
                  </select>
                </td>

                <td className="p-2">
                  <input
                    type="number"
                    className="w-full bg-[#020617] border border-gray-700 rounded px-2 py-1 text-right text-green-400"
                    value={line.debit}
                    placeholder="0.00"
                    onChange={(e) => {
                      const newLines = [...entryForm.lines];
                      newLines[index].debit = e.target.value;
                      setEntryForm({ ...entryForm, lines: newLines });
                    }}
                  />
                </td>

                <td className="p-2">
                  <input
                    type="number"
                    className="w-full bg-[#020617] border border-gray-700 rounded px-2 py-1 text-right text-red-400"
                    value={line.credit}
                    placeholder="0.00"
                    onChange={(e) => {
                      const newLines = [...entryForm.lines];
                      newLines[index].credit = e.target.value;
                      setEntryForm({ ...entryForm, lines: newLines });
                    }}
                  />
                </td>

              </tr>
            ))}
          </tbody>

        </table>

      </div>

      <button
        type="button"
        onClick={() =>
          setEntryForm({
            ...entryForm,
            lines: [...entryForm.lines, { account_id: '', debit: '', credit: '' }]
          })
        }
        className="mt-2 text-sm text-blue-400 hover:underline"
      >
        + Add Line
      </button>

    </FormModal>

  </div>
);
};

export default GeneralLedger;
