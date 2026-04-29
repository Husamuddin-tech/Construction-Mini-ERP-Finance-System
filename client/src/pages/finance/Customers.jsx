import { useState, useEffect } from 'react';
import { FiPlus, FiDownload, FiEdit2, FiTrash2, FiPhone, FiMail, FiMapPin, FiDollarSign } from 'react-icons/fi';
import { financeAPI } from '../../services/api';
import DataTable from '../../components/DataTable';
import { FormModal, ConfirmDialog } from '../../components/Modal';
import { Input, Textarea, Select } from '../../components/FormElements';
import { Card } from '../../components/Card';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [viewMode, setViewMode] = useState('table');

  const [formData, setFormData] = useState({
    customer_name: '',
    contact_person: '',
    email: '',
    phone: '',
    address: '',
    industry: '',
    credit_limit: '',
    payment_terms: '30'
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await financeAPI.getCustomers();
      setCustomers(response.data.data || demoCustomers);
    } catch (error) {
      console.error('Error fetching customers:', error);
      setCustomers(demoCustomers);
    } finally {
      setLoading(false);
    }
  };

  const demoCustomers = [
    {
      id: 1,
      customer_name: 'Marina Development Corp',
      contact_person: 'Ahmed Al-Hassan',
      email: 'ahmed@marinadev.com',
      phone: '+1-555-0201',
      address: '100 Marina Boulevard, City, State 12345',
      industry: 'Real Estate',
      credit_limit: 500000,
      balance: 125000,
      total_revenue: 850000,
      status: 'Active'
    },
    {
      id: 2,
      customer_name: 'Office Complex LLC',
      contact_person: 'Sarah Thompson',
      email: 'sarah@officecomplex.com',
      phone: '+1-555-0202',
      address: '200 Business Park, City, State 12346',
      industry: 'Commercial',
      credit_limit: 300000,
      balance: 85000,
      total_revenue: 420000,
      status: 'Active'
    },
    {
      id: 3,
      customer_name: 'Retail Center Inc',
      contact_person: 'Michael Chen',
      email: 'michael@retailcenter.com',
      phone: '+1-555-0203',
      address: '300 Shopping Way, City, State 12347',
      industry: 'Retail',
      credit_limit: 200000,
      balance: 45000,
      total_revenue: 180000,
      status: 'Active'
    },
    {
      id: 4,
      customer_name: 'Hospital Group',
      contact_person: 'Dr. Emily Roberts',
      email: 'emily@hospitalgroup.com',
      phone: '+1-555-0204',
      address: '400 Medical Center Drive, City, State 12348',
      industry: 'Healthcare',
      credit_limit: 1000000,
      balance: 210000,
      total_revenue: 1250000,
      status: 'Active'
    },
    {
      id: 5,
      customer_name: 'School District Board',
      contact_person: 'James Wilson',
      email: 'james@schooldistrict.edu',
      phone: '+1-555-0205',
      address: '500 Education Lane, City, State 12349',
      industry: 'Education',
      credit_limit: 400000,
      balance: 67000,
      total_revenue: 320000,
      status: 'Active'
    }
  ];

  const columns = [
    { 
      key: 'customer_name', 
      label: 'Customer Name', 
      sortable: true,
      render: (value) => <span className="font-medium text-gray-900">{value}</span>
    },
    { key: 'contact_person', label: 'Contact Person', sortable: true },
    { 
      key: 'email', 
      label: 'Email',
      render: (value) => (
        <a href={`mailto:${value}`} className="text-blue-600 hover:text-blue-700">{value}</a>
      )
    },
    { key: 'phone', label: 'Phone' },
    { 
      key: 'industry', 
      label: 'Industry',
      render: (value) => (
        <span className="badge bg-purple-100 text-purple-800">{value}</span>
      )
    },
    { 
      key: 'credit_limit', 
      label: 'Credit Limit', 
      sortable: true,
      render: (value) => (
        <span className="text-gray-600">${value?.toLocaleString()}</span>
      )
    },
    { 
      key: 'balance', 
      label: 'Receivable', 
      sortable: true,
      render: (value) => (
        <span className={`font-medium ${value > 0 ? 'text-green-600' : 'text-gray-500'}`}>
          ${value?.toLocaleString()}
        </span>
      )
    },
    { 
      key: 'status', 
      label: 'Status',
      render: (value) => (
        <span className={`badge ${value === 'Active' ? 'badge-success' : 'bg-gray-100 text-gray-600'}`}>
          {value}
        </span>
      )
    }
  ];

  const industries = [
    { value: 'Real Estate', label: 'Real Estate' },
    { value: 'Commercial', label: 'Commercial' },
    { value: 'Retail', label: 'Retail' },
    { value: 'Healthcare', label: 'Healthcare' },
    { value: 'Education', label: 'Education' },
    { value: 'Government', label: 'Government' },
    { value: 'Industrial', label: 'Industrial' },
    { value: 'Other', label: 'Other' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedCustomer) {
        await financeAPI.updateCustomer(selectedCustomer.id, formData);
      } else {
        await financeAPI.createCustomer(formData);
      }
      setShowModal(false);
      setSelectedCustomer(null);
      setFormData({
        customer_name: '',
        contact_person: '',
        email: '',
        phone: '',
        address: '',
        industry: '',
        credit_limit: '',
        payment_terms: '30'
      });
      fetchCustomers();
    } catch (error) {
      console.error('Error saving customer:', error);
    }
  };

  const handleEdit = (customer) => {
    setSelectedCustomer(customer);
    setFormData({
      customer_name: customer.customer_name,
      contact_person: customer.contact_person,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      industry: customer.industry,
      credit_limit: customer.credit_limit?.toString() || '',
      payment_terms: '30'
    });
    setShowModal(true);
  };

  const handleDelete = async () => {
    try {
      await financeAPI.deleteCustomer(selectedCustomer.id);
      setShowDeleteDialog(false);
      setSelectedCustomer(null);
      fetchCustomers();
    } catch (error) {
      console.error('Error deleting customer:', error);
    }
  };

  const displayData = customers.length > 0 ? customers : demoCustomers;
  const totalReceivables = displayData.reduce((sum, c) => sum + (c.balance || 0), 0);
  const totalRevenue = displayData.reduce((sum, c) => sum + (c.total_revenue || 0), 0);
  const activeCustomers = displayData.filter(c => c.status === 'Active').length;

  return (
  <div className="space-y-6">

    {/* 🔹 Header */}
    <div className="flex flex-col sm:flex-row justify-between gap-4 sm:items-center">
      <div>
        <h1 className="text-2xl font-semibold text-white">Customers</h1>
        <p className="text-gray-400 text-sm">
          Manage customer accounts and receivables
        </p>
      </div>

      <div className="flex gap-3 flex-wrap">

        {/* View Toggle */}
        <div className="flex bg-gray-800 rounded-lg overflow-hidden">
          <button
            onClick={() => setViewMode('table')}
            className={`px-3 py-2 text-sm ${
              viewMode === 'table'
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:bg-gray-700'
            }`}
          >
            Table
          </button>

          <button
            onClick={() => setViewMode('cards')}
            className={`px-3 py-2 text-sm ${
              viewMode === 'cards'
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:bg-gray-700'
            }`}
          >
            Cards
          </button>
        </div>

        <button className="px-4 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 text-sm">
          <FiDownload className="inline mr-2" />
          Export
        </button>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm"
        >
          <FiPlus className="inline mr-2" />
          Add Customer
        </button>

      </div>
    </div>


    {/* 🔹 Stats */}
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Total Customers</p>
        <p className="text-xl font-semibold text-white">{displayData.length}</p>
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Active</p>
        <p className="text-xl font-semibold text-green-400">{activeCustomers}</p>
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Receivables</p>
        <p className="text-xl font-semibold text-blue-400">
          ${totalReceivables.toLocaleString()}
        </p>
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Revenue</p>
        <p className="text-xl font-semibold text-purple-400">
          ${totalRevenue.toLocaleString()}
        </p>
      </div>

    </div>


    {/* 🔹 Content */}
    {viewMode === 'table' ? (
      <div className="bg-[#020617] border border-gray-800 rounded-xl overflow-hidden">
        <DataTable
          columns={columns}
          data={displayData}
          loading={loading}
          searchable
          actions={(row) => (
            <div className="flex gap-2">

              <button
                onClick={() => handleEdit(row)}
                className="p-2 rounded-lg text-gray-400 hover:bg-gray-800"
              >
                <FiEdit2 />
              </button>

              <button
                onClick={() => {
                  setSelectedCustomer(row);
                  setShowDeleteDialog(true);
                }}
                className="p-2 rounded-lg text-red-400 hover:bg-red-600/10"
              >
                <FiTrash2 />
              </button>

            </div>
          )}
        />
      </div>

    ) : (

      /* 🔹 Cards */
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

        {displayData.map((customer) => (
          <div
            key={customer.id}
            className="bg-[#020617] border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition"
          >

            {/* Header */}
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="text-white font-semibold">{customer.customer_name}</h3>
                <p className="text-xs text-gray-400">{customer.contact_person}</p>
              </div>

              <span className="text-xs px-2 py-1 rounded bg-gray-800 text-gray-300">
                {customer.status}
              </span>
            </div>

            {/* Contact */}
            <div className="space-y-2 text-sm">

              <div className="flex items-center gap-2 text-gray-400">
                <FiMail />
                <span>{customer.email}</span>
              </div>

              <div className="flex items-center gap-2 text-gray-400">
                <FiPhone />
                <span>{customer.phone}</span>
              </div>

              <div className="flex items-start gap-2 text-gray-400">
                <FiMapPin className="mt-1" />
                <span>{customer.address}</span>
              </div>

            </div>

            {/* Industry + Revenue */}
            <div className="flex justify-between mt-4 pt-4 border-t border-gray-800">

              <span className="text-xs bg-purple-600/20 text-purple-400 px-2 py-1 rounded">
                {customer.industry}
              </span>

              <div className="text-right">
                <p className="text-xs text-gray-500">Revenue</p>
                <p className="text-sm text-purple-400 font-semibold">
                  ${customer.total_revenue?.toLocaleString()}
                </p>
              </div>

            </div>

            {/* Credit + Balance */}
            <div className="flex justify-between mt-3 text-sm">

              <div>
                <p className="text-xs text-gray-500">Credit</p>
                <p className="text-gray-300">${customer.credit_limit?.toLocaleString()}</p>
              </div>

              <div className="text-right">
                <p className="text-xs text-gray-500">Outstanding</p>
                <p className="text-green-400 font-semibold">
                  ${customer.balance?.toLocaleString()}
                </p>
              </div>

            </div>

            {/* Actions */}
            <div className="flex gap-2 mt-4">

              <button
                onClick={() => handleEdit(customer)}
                className="flex-1 px-3 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 text-sm"
              >
                Edit
              </button>

              <button className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm">
                <FiDollarSign />
              </button>

            </div>

          </div>
        ))}

      </div>
    )}


    {/* 🔹 Modal */}
    <FormModal
      isOpen={showModal}
      onClose={() => { setShowModal(false); setSelectedCustomer(null); }}
      title={selectedCustomer ? 'Edit Customer' : 'Add Customer'}
      onSubmit={handleSubmit}
      submitText={selectedCustomer ? 'Update Customer' : 'Create Customer'}
    >

      <div className="grid grid-cols-2 gap-4">

        <Input
          label="Customer Name"
          value={formData.customer_name}
          onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
          className="col-span-2"
        />

        <Input
          label="Contact Person"
          value={formData.contact_person}
          onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
        />

        <Input
          label="Email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />

        <Input
          label="Phone"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
        />

        <Select
          label="Industry"
          options={industries}
          value={formData.industry}
          onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
        />

        <Input
          label="Credit Limit"
          type="number"
          value={formData.credit_limit}
          onChange={(e) => setFormData({ ...formData, credit_limit: e.target.value })}
        />

      </div>

      <Textarea
        label="Address"
        value={formData.address}
        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
        className="mt-4"
      />

    </FormModal>


    {/* 🔹 Delete */}
    <ConfirmDialog
      isOpen={showDeleteDialog}
      onClose={() => setShowDeleteDialog(false)}
      onConfirm={handleDelete}
      title="Delete Customer"
      message={`Delete "${selectedCustomer?.customer_name}"?`}
      confirmText="Delete"
      type="danger"
    />

  </div>
);
};

export default Customers;
