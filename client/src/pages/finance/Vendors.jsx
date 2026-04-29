import { useState, useEffect } from 'react';
import { FiPlus, FiDownload, FiEdit2, FiTrash2, FiPhone, FiMail, FiMapPin } from 'react-icons/fi';
import { financeAPI } from '../../services/api';
import DataTable from '../../components/DataTable';
import { FormModal, ConfirmDialog } from '../../components/Modal';
import { Input, Textarea, Select } from '../../components/FormElements';
import { Card } from '../../components/Card';

const Vendors = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [viewMode, setViewMode] = useState('table');

  const [formData, setFormData] = useState({
    vendor_name: '',
    contact_person: '',
    email: '',
    phone: '',
    address: '',
    category: '',
    payment_terms: '30',
    tax_id: ''
  });

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      setLoading(true);
      const response = await financeAPI.getVendors();
      setVendors(response.data.data || demoVendors);
    } catch (error) {
      console.error('Error fetching vendors:', error);
      setVendors(demoVendors);
    } finally {
      setLoading(false);
    }
  };

  const demoVendors = [
    {
      id: 1,
      vendor_name: 'ABC Building Supplies',
      contact_person: 'John Smith',
      email: 'john@abcsupplies.com',
      phone: '+1-555-0101',
      address: '123 Industrial Way, City, State 12345',
      category: 'Materials',
      payment_terms: 30,
      balance: 45000,
      status: 'Active'
    },
    {
      id: 2,
      vendor_name: 'Steel Works Inc',
      contact_person: 'Maria Garcia',
      email: 'maria@steelworks.com',
      phone: '+1-555-0102',
      address: '456 Steel Avenue, City, State 12346',
      category: 'Materials',
      payment_terms: 45,
      balance: 78000,
      status: 'Active'
    },
    {
      id: 3,
      vendor_name: 'Equipment Rentals Co',
      contact_person: 'Robert Johnson',
      email: 'robert@equiprent.com',
      phone: '+1-555-0103',
      address: '789 Equipment Blvd, City, State 12347',
      category: 'Equipment',
      payment_terms: 15,
      balance: 12500,
      status: 'Active'
    },
    {
      id: 4,
      vendor_name: 'Safety First Supplies',
      contact_person: 'Sarah Williams',
      email: 'sarah@safetyfirst.com',
      phone: '+1-555-0104',
      address: '321 Safety Lane, City, State 12348',
      category: 'Safety',
      payment_terms: 30,
      balance: 5600,
      status: 'Active'
    },
    {
      id: 5,
      vendor_name: 'Concrete Masters',
      contact_person: 'David Brown',
      email: 'david@concretemasters.com',
      phone: '+1-555-0105',
      address: '654 Concrete Road, City, State 12349',
      category: 'Materials',
      payment_terms: 30,
      balance: 0,
      status: 'Inactive'
    }
  ];

  const columns = [
    { 
      key: 'vendor_name', 
      label: 'Vendor Name', 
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
      key: 'category', 
      label: 'Category',
      render: (value) => (
        <span className="badge bg-blue-100 text-blue-800">{value}</span>
      )
    },
    { 
      key: 'payment_terms', 
      label: 'Terms',
      render: (value) => <span className="text-gray-600">Net {value}</span>
    },
    { 
      key: 'balance', 
      label: 'Balance', 
      sortable: true,
      render: (value) => (
        <span className={`font-medium ${value > 0 ? 'text-red-600' : 'text-gray-500'}`}>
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

  const categories = [
    { value: 'Materials', label: 'Materials' },
    { value: 'Equipment', label: 'Equipment' },
    { value: 'Labor', label: 'Labor/Subcontractor' },
    { value: 'Safety', label: 'Safety Equipment' },
    { value: 'Services', label: 'Professional Services' },
    { value: 'Other', label: 'Other' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedVendor) {
        await financeAPI.updateVendor(selectedVendor.id, formData);
      } else {
        await financeAPI.createVendor(formData);
      }
      setShowModal(false);
      setSelectedVendor(null);
      setFormData({
        vendor_name: '',
        contact_person: '',
        email: '',
        phone: '',
        address: '',
        category: '',
        payment_terms: '30',
        tax_id: ''
      });
      fetchVendors();
    } catch (error) {
      console.error('Error saving vendor:', error);
    }
  };

  const handleEdit = (vendor) => {
    setSelectedVendor(vendor);
    setFormData({
      vendor_name: vendor.vendor_name,
      contact_person: vendor.contact_person,
      email: vendor.email,
      phone: vendor.phone,
      address: vendor.address,
      category: vendor.category,
      payment_terms: vendor.payment_terms.toString(),
      tax_id: vendor.tax_id || ''
    });
    setShowModal(true);
  };

  const handleDelete = async () => {
    try {
      await financeAPI.deleteVendor(selectedVendor.id);
      setShowDeleteDialog(false);
      setSelectedVendor(null);
      fetchVendors();
    } catch (error) {
      console.error('Error deleting vendor:', error);
    }
  };

  const displayData = vendors.length > 0 ? vendors : demoVendors;
  const totalPayables = displayData.reduce((sum, v) => sum + (v.balance || 0), 0);
  const activeVendors = displayData.filter(v => v.status === 'Active').length;

  return (
  <div className="space-y-6">

    {/* 🔹 Header */}
    <div className="flex flex-col sm:flex-row justify-between gap-4 sm:items-center">
      <div>
        <h1 className="text-2xl font-semibold text-white">Vendors</h1>
        <p className="text-gray-400 text-sm">
          Manage vendor relationships and payables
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
          Add Vendor
        </button>

      </div>
    </div>


    {/* 🔹 Stats */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Total Vendors</p>
        <p className="text-xl font-semibold text-white">{displayData.length}</p>
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Active Vendors</p>
        <p className="text-xl font-semibold text-green-400">{activeVendors}</p>
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Total Payables</p>
        <p className="text-xl font-semibold text-red-400">
          ${totalPayables.toLocaleString()}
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
                  setSelectedVendor(row);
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

      /* 🔹 Cards View */
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

        {displayData.map((vendor) => (
          <div
            key={vendor.id}
            className="bg-[#020617] border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition"
          >

            {/* Header */}
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="text-white font-semibold">{vendor.vendor_name}</h3>
                <p className="text-xs text-gray-400">{vendor.contact_person}</p>
              </div>

              <span className="text-xs px-2 py-1 rounded bg-gray-800 text-gray-300">
                {vendor.status}
              </span>
            </div>

            {/* Info */}
            <div className="space-y-2 text-sm">

              <div className="flex items-center gap-2 text-gray-400">
                <FiMail />
                <span>{vendor.email}</span>
              </div>

              <div className="flex items-center gap-2 text-gray-400">
                <FiPhone />
                <span>{vendor.phone}</span>
              </div>

              <div className="flex items-start gap-2 text-gray-400">
                <FiMapPin className="mt-1" />
                <span>{vendor.address}</span>
              </div>

            </div>

            {/* Footer */}
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-800">

              <span className="text-xs bg-blue-600/20 text-blue-400 px-2 py-1 rounded">
                {vendor.category}
              </span>

              <div className="text-right">
                <p className="text-xs text-gray-500">Balance</p>
                <p className={`text-sm font-semibold ${
                  vendor.balance > 0 ? 'text-red-400' : 'text-gray-400'
                }`}>
                  ${vendor.balance?.toLocaleString()}
                </p>
              </div>

            </div>

            {/* Actions */}
            <div className="flex gap-2 mt-4">

              <button
                onClick={() => handleEdit(vendor)}
                className="flex-1 px-3 py-2 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 text-sm"
              >
                Edit
              </button>

              <button
                onClick={() => {
                  setSelectedVendor(vendor);
                  setShowDeleteDialog(true);
                }}
                className="px-3 py-2 rounded-lg bg-red-600/10 text-red-400 hover:bg-red-600/20"
              >
                <FiTrash2 />
              </button>

            </div>

          </div>
        ))}

      </div>
    )}


    {/* 🔹 Modal */}
    <FormModal
      isOpen={showModal}
      onClose={() => { setShowModal(false); setSelectedVendor(null); }}
      title={selectedVendor ? 'Edit Vendor' : 'Add Vendor'}
      onSubmit={handleSubmit}
      submitText={selectedVendor ? 'Update Vendor' : 'Create Vendor'}
    >

      <div className="grid grid-cols-2 gap-4">

        <Input
          label="Vendor Name"
          value={formData.vendor_name}
          onChange={(e) => setFormData({ ...formData, vendor_name: e.target.value })}
          className="col-span-2"
        />

        <Input
          label="Contact Person"
          value={formData.contact_person}
          onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
        />

        <Input
          label="Email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />

        <Input
          label="Phone"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
        />

        <Select
          label="Category"
          options={categories}
          value={formData.category}
          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
        />

        <Select
          label="Payment Terms"
          options={[
            { value: '15', label: 'Net 15' },
            { value: '30', label: 'Net 30' }
          ]}
          value={formData.payment_terms}
          onChange={(e) => setFormData({ ...formData, payment_terms: e.target.value })}
        />

      </div>

      <Textarea
        label="Address"
        value={formData.address}
        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
        className="mt-4"
      />

    </FormModal>


    {/* 🔹 Delete Dialog */}
    <ConfirmDialog
      isOpen={showDeleteDialog}
      onClose={() => setShowDeleteDialog(false)}
      onConfirm={handleDelete}
      title="Delete Vendor"
      message={`Delete "${selectedVendor?.vendor_name}"?`}
      confirmText="Delete"
      type="danger"
    />

  </div>
);
};

export default Vendors;
