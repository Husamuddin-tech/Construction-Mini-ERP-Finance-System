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

    {/* 🔹 Header */}
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-semibold text-white">User Management</h1>
        <p className="text-gray-400 text-sm">
          Manage user accounts and permissions
        </p>
      </div>

      <button
        onClick={() => setShowModal(true)}
        className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm"
      >
        <FiPlus className="inline mr-2" />
        Add User
      </button>
    </div>


    {/* 🔹 Stats */}
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Total Users</p>
        <p className="text-xl font-semibold text-white">{displayUsers.length}</p>
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Active Users</p>
        <p className="text-xl font-semibold text-green-400">{activeUsers}</p>
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Inactive</p>
        <p className="text-xl font-semibold text-gray-400">
          {displayUsers.length - activeUsers}
        </p>
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Roles</p>
        <p className="text-xl font-semibold text-blue-400">{displayRoles.length}</p>
      </div>

    </div>


    {/* 🔹 Table */}
    <div className="bg-[#020617] border border-gray-800 rounded-xl overflow-hidden">
      <DataTable
        columns={columns}
        data={displayUsers}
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
              onClick={() => handleToggleStatus(row)}
              className={`p-2 rounded-lg ${
                row.status === 'Active'
                  ? 'text-yellow-400 hover:bg-yellow-600/10'
                  : 'text-green-400 hover:bg-green-600/10'
              }`}
            >
              {row.status === 'Active' ? <FiLock /> : <FiUnlock />}
            </button>

            <button
              onClick={() => {
                setSelectedUser(row);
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


    {/* 🔹 Roles Section */}
    <div className="bg-[#020617] border border-gray-800 rounded-xl overflow-hidden">

      <div className="px-4 py-3 border-b border-gray-800">
        <h3 className="text-white text-sm">Roles & Permissions</h3>
      </div>

      <div className="divide-y divide-gray-800">
        {displayRoles.map((role) => (
          <div
            key={role.id}
            className="p-4 flex justify-between items-center hover:bg-gray-800/40 transition"
          >
            <div className="flex items-center gap-4">

              <div className="w-10 h-10 rounded-lg bg-blue-600/20 flex items-center justify-center">
                <FiShield className="text-blue-400" />
              </div>

              <div>
                <p className="text-white font-medium">{role.name}</p>
                <p className="text-xs text-gray-400">{role.description}</p>
              </div>

            </div>

            <div className="flex items-center gap-4">

              <span className="text-xs text-gray-400">
                {displayUsers.filter(u => u.role_name === role.name).length} users
              </span>

              <button className="px-3 py-1 rounded-lg bg-gray-800 text-gray-300 hover:bg-gray-700 text-xs">
                <FiEdit2 className="inline mr-1" />
                Edit
              </button>

            </div>
          </div>
        ))}
      </div>

    </div>


    {/* 🔹 Modal */}
    <FormModal
      isOpen={showModal}
      onClose={() => { setShowModal(false); setSelectedUser(null); }}
      title={selectedUser ? 'Edit User' : 'Add User'}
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
          className="col-span-2"
        />

        <Input
          label={selectedUser ? 'New Password (optional)' : 'Password'}
          type="password"
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          className="col-span-2"
        />

        <Select
          label="Role"
          options={displayRoles.map(r => ({
            value: r.id.toString(),
            label: r.name
          }))}
          value={formData.role_id}
          onChange={(e) => setFormData({ ...formData, role_id: e.target.value })}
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


    {/* 🔹 Delete Dialog */}
    <ConfirmDialog
      isOpen={showDeleteDialog}
      onClose={() => setShowDeleteDialog(false)}
      onConfirm={handleDelete}
      title="Delete User"
      message={`Delete ${selectedUser?.first_name} ${selectedUser?.last_name}?`}
      confirmText="Delete"
      type="danger"
    />

  </div>
);
};

export default UserManagement;
