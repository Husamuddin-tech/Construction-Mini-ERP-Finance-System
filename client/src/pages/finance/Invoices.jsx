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
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
          <p className="text-gray-500">Manage customer invoices and payments</p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-secondary">
            <FiDownload className="mr-2" />
            Export
          </button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <FiPlus className="mr-2" />
            New Invoice
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-sm text-gray-500">Total Invoiced</p>
          <p className="text-2xl font-bold text-gray-900">${stats.total.toLocaleString()}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500">Paid</p>
          <p className="text-2xl font-bold text-green-600">${stats.paid.toLocaleString()}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500">Outstanding</p>
          <p className="text-2xl font-bold text-yellow-600">${stats.pending.toLocaleString()}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500">Overdue</p>
          <p className="text-2xl font-bold text-red-600">${stats.overdue.toLocaleString()}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={getFilteredInvoices()}
        loading={loading}
        searchable
        sortable
        actions={(row) => (
          <div className="flex gap-2">
            <button 
              className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
              onClick={() => { setSelectedInvoice(row); setShowViewModal(true); }}
              title="View"
            >
              <FiEye />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-600" title="Edit">
              <FiEdit2 />
            </button>
            {row.status === 'Draft' && (
              <button className="p-2 hover:bg-blue-50 rounded-lg text-blue-600" title="Send">
                <FiSend />
              </button>
            )}
            {['Pending', 'Overdue', 'Partial'].includes(row.status) && (
              <button className="p-2 hover:bg-green-50 rounded-lg text-green-600" title="Record Payment">
                <FiDollarSign />
              </button>
            )}
          </div>
        )}
      />

      {/* Create Invoice Modal */}
      <FormModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Create New Invoice"
        onSubmit={handleSubmit}
        submitText="Create Invoice"
      >
        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Customer"
            options={[
              { value: '1', label: 'Marina Development Corp' },
              { value: '2', label: 'Office Complex LLC' },
              { value: '3', label: 'Retail Center Inc' }
            ]}
            value={formData.customer_id}
            onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
            required
          />
          <Select
            label="Currency"
            options={[
              { value: 'USD', label: 'USD' },
              { value: 'EUR', label: 'EUR' },
              { value: 'GBP', label: 'GBP' },
              { value: 'SAR', label: 'SAR' }
            ]}
            value={formData.currency}
            onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
          />
          <Input
            type="date"
            label="Invoice Date"
            value={formData.invoice_date}
            onChange={(e) => setFormData({ ...formData, invoice_date: e.target.value })}
            required
          />
          <Input
            type="date"
            label="Due Date"
            value={formData.due_date}
            onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
            required
          />
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Items</label>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-3 text-sm font-medium text-gray-500">Description</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-500 w-24">Qty</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-500 w-32">Price</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-500 w-32">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {formData.items.map((item, index) => (
                  <tr key={index}>
                    <td className="p-2">
                      <input
                        type="text"
                        className="input text-sm"
                        placeholder="Item description"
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
                        className="input text-sm text-right"
                        value={item.quantity}
                        onChange={(e) => {
                          const newItems = [...formData.items];
                          newItems[index].quantity = parseInt(e.target.value) || 0;
                          setFormData({ ...formData, items: newItems });
                        }}
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        step="0.01"
                        className="input text-sm text-right"
                        value={item.unit_price}
                        onChange={(e) => {
                          const newItems = [...formData.items];
                          newItems[index].unit_price = parseFloat(e.target.value) || 0;
                          setFormData({ ...formData, items: newItems });
                        }}
                      />
                    </td>
                    <td className="p-2 text-right text-sm font-medium">
                      ${(item.quantity * item.unit_price).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            className="mt-2 text-sm text-blue-600 hover:text-blue-700"
            onClick={() => setFormData({
              ...formData,
              items: [...formData.items, { description: '', quantity: 1, unit_price: 0 }]
            })}
          >
            + Add Item
          </button>
        </div>

        <Textarea
          label="Notes"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          className="mt-4"
          rows={2}
          placeholder="Payment terms, additional notes..."
        />
      </FormModal>

      {/* View Invoice Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Invoice Details"
        size="lg"
      >
        {selectedInvoice && (
          <div className="space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{selectedInvoice.invoice_number}</h3>
                <p className="text-gray-500">{selectedInvoice.customer_name}</p>
              </div>
              <span className={`badge ${
                selectedInvoice.status === 'Paid' ? 'badge-success' :
                selectedInvoice.status === 'Overdue' ? 'badge-danger' :
                selectedInvoice.status === 'Partial' ? 'badge-info' :
                'badge-warning'
              }`}>
                {selectedInvoice.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-500">Invoice Date</p>
                <p className="font-medium">{selectedInvoice.invoice_date}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Due Date</p>
                <p className="font-medium">{selectedInvoice.due_date}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Amount</p>
                <p className="font-medium text-lg">${selectedInvoice.amount?.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Amount Paid</p>
                <p className="font-medium text-lg text-green-600">${selectedInvoice.amount_paid?.toLocaleString()}</p>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button className="btn btn-secondary" onClick={() => setShowViewModal(false)}>
                Close
              </button>
              {selectedInvoice.status !== 'Paid' && (
                <button className="btn btn-primary">
                  <FiDollarSign className="mr-2" />
                  Record Payment
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Invoices;
