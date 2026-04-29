import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiLock, FiUnlock, FiMail, FiShield } from 'react-icons/fi';
import { userAPI, adminAPI } from '../../services/api';
import DataTable from '../../components/DataTable';
import { FormModal, ConfirmDialog } from '../../components/Modal';
import { Input, Select, Checkbox } from '../../components/FormElements';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    role_id: '',
    status: 'Active'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersRes, rolesRes] = await Promise.all([
        userAPI.getAll(),
        adminAPI.getRoles()
      ]);
      setUsers(usersRes.data.data || demoUsers);
      setRoles(rolesRes.data.data || demoRoles);
    } catch (error) {
      console.error('Error fetching data:', error);
      setUsers(demoUsers);
      setRoles(demoRoles);
    } finally {
      setLoading(false);
    }
  };

  const demoUsers = [
    {
      id: 1,
      first_name: 'Ahmed',
      last_name: 'Admin',
      email: 'admin@buildfinance.com',
      role_name: 'Admin',
      status: 'Active',
      last_login: '2024-01-15 09:30:00',
      created_at: '2023-06-01'
    },
    {
      id: 2,
      first_name: 'Sarah',
      last_name: 'Finance',
      email: 'finance@buildfinance.com',
      role_name: 'Finance Manager',
      status: 'Active',
      last_login: '2024-01-15 08:45:00',
      created_at: '2023-06-15'
    },
    {
      id: 3,
      first_name: 'John',
      last_name: 'Project',
      email: 'pm@buildfinance.com',
      role_name: 'Project Manager',
      status: 'Active',
      last_login: '2024-01-14 16:20:00',
      created_at: '2023-07-01'
    },
    {
      id: 4,
      first_name: 'Emily',
      last_name: 'Chen',
      email: 'emily@buildfinance.com',
      role_name: 'Finance Manager',
      status: 'Inactive',
      last_login: '2024-01-10 11:00:00',
      created_at: '2023-08-15'
    },
    {
      id: 5,
      first_name: 'Michael',
      last_name: 'Brown',
      email: 'michael@buildfinance.com',
      role_name: 'Project Manager',
      status: 'Active',
      last_login: '2024-01-15 10:15:00',
      created_at: '2023-09-01'
    }
  ];

  const demoRoles = [
    { id: 1, name: 'Admin', description: 'Full system access' },
    { id: 2, name: 'Finance Manager', description: 'Finance module access' },
    { id: 3, name: 'Project Manager', description: 'Project management access' }
  ];

  const columns = [
    { 
      key: 'first_name', 
      label: 'Name', 
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
            <span className="text-blue-600 font-medium">
              {value?.charAt(0)}{row.last_name?.charAt(0)}
            </span>
          </div>
          <div>
            <p className="font-medium text-gray-900">{value} {row.last_name}</p>
            <p className="text-sm text-gray-500">{row.email}</p>
          </div>
        </div>
      )
    },
    { 
      key: 'role_name', 
      label: 'Role',
      render: (value) => {
        const colors = {
          'Admin': 'bg-purple-100 text-purple-800',
          'Finance Manager': 'bg-blue-100 text-blue-800',
          'Project Manager': 'bg-green-100 text-green-800'
        };
        return (
          <span className={`badge ${colors[value] || 'bg-gray-100'}`}>
            <FiShield className="mr-1" />
            {value}
          </span>
        );
      }
    },
    { 
      key: 'status', 
      label: 'Status',
      render: (value) => (
        <span className={`badge ${value === 'Active' ? 'badge-success' : 'bg-gray-100 text-gray-600'}`}>
          {value === 'Active' ? <FiUnlock className="mr-1" /> : <FiLock className="mr-1" />}
          {value}
        </span>
      )
    },
    { key: 'last_login', label: 'Last Login', sortable: true },
    { key: 'created_at', label: 'Created', sortable: true }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedUser) {
        await userAPI.update(selectedUser.id, formData);
      } else {
        await userAPI.create(formData);
      }
      setShowModal(false);
      setSelectedUser(null);
      setFormData({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        role_id: '',
        status: 'Active'
      });
      fetchData();
    } catch (error) {
      console.error('Error saving user:', error);
    }
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setFormData({
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      password: '',
      role_id: user.role_id?.toString() || '',
      status: user.status
    });
    setShowModal(true);
  };

  const handleDelete = async () => {
    try {
      await userAPI.delete(selectedUser.id);
      setShowDeleteDialog(false);
      setSelectedUser(null);
      fetchData();
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const handleToggleStatus = async (user) => {
    try {
      await userAPI.update(user.id, {
        status: user.status === 'Active' ? 'Inactive' : 'Active'
      });
      fetchData();
    } catch (error) {
      console.error('Error updating user status:', error);
    }
  };

  const displayUsers = users.length > 0 ? users : demoUsers;
  const displayRoles = roles.length > 0 ? roles : demoRoles;

  const activeUsers = displayUsers.filter(u => u.status === 'Active').length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-500">Manage user accounts and permissions</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <FiPlus className="mr-2" />
          Add User
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-sm text-gray-500">Total Users</p>
          <p className="text-2xl font-bold text-gray-900">{displayUsers.length}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500">Active Users</p>
          <p className="text-2xl font-bold text-green-600">{activeUsers}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500">Inactive Users</p>
          <p className="text-2xl font-bold text-gray-400">{displayUsers.length - activeUsers}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500">Roles</p>
          <p className="text-2xl font-bold text-blue-600">{displayRoles.length}</p>
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={displayUsers}
        loading={loading}
        searchable
        sortable
        actions={(row) => (
          <div className="flex gap-2">
            <button 
              className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
              onClick={() => handleEdit(row)}
              title="Edit"
            >
              <FiEdit2 />
            </button>
            <button 
              className={`p-2 rounded-lg ${row.status === 'Active' ? 'hover:bg-yellow-50 text-yellow-600' : 'hover:bg-green-50 text-green-600'}`}
              onClick={() => handleToggleStatus(row)}
              title={row.status === 'Active' ? 'Deactivate' : 'Activate'}
            >
              {row.status === 'Active' ? <FiLock /> : <FiUnlock />}
            </button>
            <button 
              className="p-2 hover:bg-red-50 rounded-lg text-red-600"
              onClick={() => { setSelectedUser(row); setShowDeleteDialog(true); }}
              title="Delete"
            >
              <FiTrash2 />
            </button>
          </div>
        )}
      />

      {/* Roles Section */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Roles & Permissions</h3>
        </div>
        <div className="divide-y">
          {displayRoles.map((role) => (
            <div key={role.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <FiShield className="text-blue-600" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">{role.name}</h4>
                  <p className="text-sm text-gray-500">{role.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-500">
                  {displayUsers.filter(u => u.role_name === role.name).length} users
                </span>
                <button className="btn btn-secondary text-sm">
                  <FiEdit2 className="mr-1" />
                  Edit Permissions
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create/Edit Modal */}
      <FormModal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setSelectedUser(null); }}
        title={selectedUser ? 'Edit User' : 'Add New User'}
        onSubmit={handleSubmit}
        submitText={selectedUser ? 'Update User' : 'Create User'}
      >
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="First Name"
            value={formData.first_name}
            onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
            required
          />
          <Input
            label="Last Name"
            value={formData.last_name}
            onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
            required
          />
          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            className="col-span-2"
          />
          <Input
            label={selectedUser ? 'New Password (leave blank to keep)' : 'Password'}
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required={!selectedUser}
            className="col-span-2"
          />
          <Select
            label="Role"
            options={displayRoles.map(r => ({ value: r.id.toString(), label: r.name }))}
            value={formData.role_id}
            onChange={(e) => setFormData({ ...formData, role_id: e.target.value })}
            required
          />
          <Select
            label="Status"
            options={[
              { value: 'Active', label: 'Active' },
              { value: 'Inactive', label: 'Inactive' }
            ]}
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          />
        </div>
      </FormModal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="Delete User"
        message={`Are you sure you want to delete "${selectedUser?.first_name} ${selectedUser?.last_name}"? This action cannot be undone.`}
        confirmText="Delete"
        type="danger"
      />
    </div>
  );
};

export default UserManagement;
