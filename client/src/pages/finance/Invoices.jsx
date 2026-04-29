import { useState, useEffect } from 'react';
import { FiPlus, FiDownload, FiEye, FiEdit2, FiSend, FiCheck, FiDollarSign } from 'react-icons/fi';
import { financeAPI } from '../../services/api';
import DataTable from '../../components/DataTable';
import { Modal, FormModal } from '../../components/Modal';
import { Input, Select, Textarea, DatePicker, CurrencyInput } from '../../components/FormElements';

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const [formData, setFormData] = useState({
    customer_id: '',
    invoice_date: new Date().toISOString().split('T')[0],
    due_date: '',
    currency: 'USD',
    items: [{ description: '', quantity: 1, unit_price: 0 }],
    notes: ''
  });

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const response = await financeAPI.getInvoices();
      setInvoices(response.data.data || demoInvoices);
    } catch (error) {
      console.error('Error fetching invoices:', error);
      setInvoices(demoInvoices);
    } finally {
      setLoading(false);
    }
  };

  const demoInvoices = [
    { 
      id: 1, 
      invoice_number: 'INV-2024-001', 
      customer_name: 'Marina Development Corp', 
      invoice_date: '2024-01-15', 
      due_date: '2024-02-15',
      amount: 125000, 
      amount_paid: 125000,
      currency: 'USD',
      status: 'Paid' 
    },
    { 
      id: 2, 
      invoice_number: 'INV-2024-002', 
      customer_name: 'Office Complex LLC', 
      invoice_date: '2024-01-10', 
      due_date: '2024-02-10',
      amount: 85000, 
      amount_paid: 0,
      currency: 'USD',
      status: 'Pending' 
    },
    { 
      id: 3, 
      invoice_number: 'INV-2024-003', 
      customer_name: 'Retail Center Inc', 
      invoice_date: '2024-01-05', 
      due_date: '2024-01-20',
      amount: 45000, 
      amount_paid: 0,
      currency: 'USD',
      status: 'Overdue' 
    },
    { 
      id: 4, 
      invoice_number: 'INV-2024-004', 
      customer_name: 'Hospital Group', 
      invoice_date: '2024-01-08', 
      due_date: '2024-02-08',
      amount: 210000, 
      amount_paid: 100000,
      currency: 'USD',
      status: 'Partial' 
    },
    { 
      id: 5, 
      invoice_number: 'INV-2024-005', 
      customer_name: 'School District Board', 
      invoice_date: '2024-01-12', 
      due_date: '2024-02-12',
      amount: 67000, 
      amount_paid: 0,
      currency: 'USD',
      status: 'Draft' 
    }
  ];

  const getFilteredInvoices = () => {
    const data = invoices.length > 0 ? invoices : demoInvoices;
    if (activeTab === 'all') return data;
    return data.filter(inv => inv.status.toLowerCase() === activeTab);
  };

  const getStats = () => {
    const data = invoices.length > 0 ? invoices : demoInvoices;
    return {
      total: data.reduce((sum, inv) => sum + inv.amount, 0),
      paid: data.filter(inv => inv.status === 'Paid').reduce((sum, inv) => sum + inv.amount, 0),
      pending: data.filter(inv => ['Pending', 'Partial'].includes(inv.status)).reduce((sum, inv) => sum + inv.amount - inv.amount_paid, 0),
      overdue: data.filter(inv => inv.status === 'Overdue').reduce((sum, inv) => sum + inv.amount, 0)
    };
  };

  const stats = getStats();

  const columns = [
    { 
      key: 'invoice_number', 
      label: 'Invoice #', 
      sortable: true,
      render: (value) => <span className="font-mono text-blue-600">{value}</span>
    },
    { key: 'customer_name', label: 'Customer', sortable: true },
    { key: 'invoice_date', label: 'Date', sortable: true },
    { key: 'due_date', label: 'Due Date', sortable: true },
    { 
      key: 'amount', 
      label: 'Amount', 
      sortable: true,
      render: (value, row) => (
        <span className="font-medium">${value?.toLocaleString()} {row.currency}</span>
      )
    },
    { 
      key: 'amount_paid', 
      label: 'Paid', 
      render: (value, row) => (
        <span className={value > 0 ? 'text-green-600' : 'text-gray-400'}>
          ${value?.toLocaleString()}
        </span>
      )
    },
    { 
      key: 'status', 
      label: 'Status',
      render: (value) => {
        const colors = {
          Paid: 'badge-success',
          Pending: 'badge-warning',
          Overdue: 'badge-danger',
          Partial: 'badge-info',
          Draft: 'bg-gray-100 text-gray-700'
        };
        return <span className={`badge ${colors[value]}`}>{value}</span>;
      }
    }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await financeAPI.createInvoice(formData);
      setShowModal(false);
      fetchInvoices();
    } catch (error) {
      console.error('Error creating invoice:', error);
    }
  };

  const tabs = [
    { id: 'all', label: 'All Invoices' },
    { id: 'draft', label: 'Draft' },
    { id: 'pending', label: 'Pending' },
    { id: 'paid', label: 'Paid' },
    { id: 'overdue', label: 'Overdue' }
  ];

  return (
  <div className="space-y-6">

    {/* 🔹 Header */}
    <div className="flex flex-col sm:flex-row justify-between gap-4 sm:items-center">
      <div>
        <h1 className="text-2xl font-semibold text-white">Invoices</h1>
        <p className="text-gray-400 text-sm">
          Manage customer invoices and payments
        </p>
      </div>

      <div className="flex gap-3">
        <button className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 text-sm">
          <FiDownload className="inline mr-2" />
          Export
        </button>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm"
        >
          <FiPlus className="inline mr-2" />
          New Invoice
        </button>
      </div>
    </div>


    {/* 🔹 Stats */}
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Total Invoiced</p>
        <p className="text-xl font-semibold text-white">
          ${stats.total.toLocaleString()}
        </p>
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Paid</p>
        <p className="text-xl font-semibold text-green-400">
          ${stats.paid.toLocaleString()}
        </p>
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Outstanding</p>
        <p className="text-xl font-semibold text-yellow-400">
          ${stats.pending.toLocaleString()}
        </p>
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Overdue</p>
        <p className="text-xl font-semibold text-red-400">
          ${stats.overdue.toLocaleString()}
        </p>
      </div>

    </div>


    {/* 🔹 Tabs */}
    <div className="flex gap-2 flex-wrap">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`px-4 py-2 rounded-lg text-sm ${
            activeTab === tab.id
              ? 'bg-blue-600 text-white'
              : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>


    {/* 🔹 Table */}
    <div className="bg-[#020617] border border-gray-800 rounded-xl overflow-hidden">
      <DataTable
        columns={columns}
        data={getFilteredInvoices()}
        loading={loading}
        searchable
        actions={(row) => (
          <div className="flex gap-2">

            <button
              onClick={() => { setSelectedInvoice(row); setShowViewModal(true); }}
              className="p-2 rounded-lg text-gray-400 hover:bg-gray-800"
            >
              <FiEye />
            </button>

            <button className="p-2 rounded-lg text-gray-400 hover:bg-gray-800">
              <FiEdit2 />
            </button>

            {row.status === 'Draft' && (
              <button className="p-2 rounded-lg text-blue-400 hover:bg-blue-600/10">
                <FiSend />
              </button>
            )}

            {['Pending', 'Overdue', 'Partial'].includes(row.status) && (
              <button className="p-2 rounded-lg text-green-400 hover:bg-green-600/10">
                <FiDollarSign />
              </button>
            )}

          </div>
        )}
      />
    </div>


    {/* 🔹 Create Invoice Modal */}
    <FormModal
      isOpen={showModal}
      onClose={() => setShowModal(false)}
      title="Create Invoice"
      onSubmit={handleSubmit}
      submitText="Create Invoice"
    >
      <div className="grid grid-cols-2 gap-4">

        <Select
          label="Customer"
          options={[
            { value: '1', label: 'Marina Development Corp' },
            { value: '2', label: 'Office Complex LLC' }
          ]}
          value={formData.customer_id}
          onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
        />

        <Select
          label="Currency"
          options={[
            { value: 'USD', label: 'USD' },
            { value: 'EUR', label: 'EUR' }
          ]}
          value={formData.currency}
          onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
        />

        <Input
          type="date"
          label="Invoice Date"
          value={formData.invoice_date}
          onChange={(e) => setFormData({ ...formData, invoice_date: e.target.value })}
        />

        <Input
          type="date"
          label="Due Date"
          value={formData.due_date}
          onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
        />

      </div>


      {/* Items */}
      <div className="mt-4">
        <p className="text-sm text-gray-400 mb-2">Items</p>

        <div className="border border-gray-800 rounded-lg overflow-hidden">
          <table className="w-full text-sm">

            <thead className="bg-gray-900 text-gray-400">
              <tr>
                <th className="text-left p-3">Description</th>
                <th className="text-right p-3">Qty</th>
                <th className="text-right p-3">Price</th>
                <th className="text-right p-3">Total</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-800">
              {formData.items.map((item, index) => (
                <tr key={index}>

                  <td className="p-2">
                    <input
                      className="w-full bg-[#020617] border border-gray-700 rounded px-2 py-1 text-gray-200"
                      value={item.description}
                      onChange={(e) => {
                        const newItems = [...formData.items];
                        newItems[index].description = e.target.value;
                        setFormData({ ...formData, items: newItems });
                      }}
                    />
                  </td>

                  <td className="p-2">
                    <input
                      type="number"
                      className="w-full bg-[#020617] border border-gray-700 rounded px-2 py-1 text-right text-gray-200"
                      value={item.quantity}
                      onChange={(e) => {
                        const newItems = [...formData.items];
                        newItems[index].quantity = +e.target.value || 0;
                        setFormData({ ...formData, items: newItems });
                      }}
                    />
                  </td>

                  <td className="p-2">
                    <input
                      type="number"
                      className="w-full bg-[#020617] border border-gray-700 rounded px-2 py-1 text-right text-gray-200"
                      value={item.unit_price}
                      onChange={(e) => {
                        const newItems = [...formData.items];
                        newItems[index].unit_price = +e.target.value || 0;
                        setFormData({ ...formData, items: newItems });
                      }}
                    />
                  </td>

                  <td className="p-2 text-right text-gray-300">
                    ${(item.quantity * item.unit_price).toLocaleString()}
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
        </div>

        <button
          type="button"
          onClick={() =>
            setFormData({
              ...formData,
              items: [...formData.items, { description: '', quantity: 1, unit_price: 0 }]
            })
          }
          className="mt-2 text-sm text-blue-400 hover:underline"
        >
          + Add Item
        </button>
      </div>

      <Textarea
        label="Notes"
        value={formData.notes}
        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
        className="mt-4"
      />

    </FormModal>


    {/* 🔹 View Modal */}
    <Modal
      isOpen={showViewModal}
      onClose={() => setShowViewModal(false)}
      title="Invoice Details"
      size="lg"
    >
      {selectedInvoice && (
        <div className="space-y-5">

          <div className="flex justify-between">
            <div>
              <h3 className="text-lg text-white font-semibold">
                {selectedInvoice.invoice_number}
              </h3>
              <p className="text-gray-400 text-sm">
                {selectedInvoice.customer_name}
              </p>
            </div>

            <span className="text-sm text-gray-300">
              {selectedInvoice.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">

            <div>
              <p className="text-gray-400">Invoice Date</p>
              <p className="text-white">{selectedInvoice.invoice_date}</p>
            </div>

            <div>
              <p className="text-gray-400">Due Date</p>
              <p className="text-white">{selectedInvoice.due_date}</p>
            </div>

            <div>
              <p className="text-gray-400">Amount</p>
              <p className="text-white font-semibold">
                ${selectedInvoice.amount.toLocaleString()}
              </p>
            </div>

            <div>
              <p className="text-gray-400">Paid</p>
              <p className="text-green-400 font-semibold">
                ${selectedInvoice.amount_paid.toLocaleString()}
              </p>
            </div>

          </div>

        </div>
      )}
    </Modal>

  </div>
);
};

export default Invoices;
