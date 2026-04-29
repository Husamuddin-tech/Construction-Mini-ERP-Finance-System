import { useState, useEffect } from 'react';
import { FiPlus, FiDownload, FiEdit2, FiEye, FiCalendar, FiDollarSign, FiUsers, FiMapPin } from 'react-icons/fi';
import { projectAPI } from '../services/api';
import DataTable from '../components/DataTable';
import { Modal, FormModal } from '../components/Modal';
import { Input, Textarea, Select, DatePicker } from '../components/FormElements';
import { Card } from '../components/Card';
import { BarChart, DoughnutChart } from '../components/Charts';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [viewMode, setViewMode] = useState('table');

  const [formData, setFormData] = useState({
    project_name: '',
    project_code: '',
    client: '',
    location: '',
    start_date: '',
    end_date: '',
    budget: '',
    status: 'Planning',
    description: ''
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await projectAPI.getAll();
      setProjects(response.data.data || demoProjects);
    } catch (error) {
      console.error('Error fetching projects:', error);
      setProjects(demoProjects);
    } finally {
      setLoading(false);
    }
  };

  const demoProjects = [
    {
      id: 1,
      project_code: 'PRJ-001',
      project_name: 'Marina Tower',
      client: 'Marina Development Corp',
      location: 'Dubai Marina',
      start_date: '2023-06-01',
      end_date: '2025-06-01',
      budget: 15000000,
      actual_cost: 11250000,
      progress: 75,
      status: 'In Progress'
    },
    {
      id: 2,
      project_code: 'PRJ-002',
      project_name: 'Office Complex',
      client: 'Office Complex LLC',
      location: 'Business Bay',
      start_date: '2023-09-01',
      end_date: '2025-03-01',
      budget: 8500000,
      actual_cost: 6970000,
      progress: 82,
      status: 'In Progress'
    },
    {
      id: 3,
      project_code: 'PRJ-003',
      project_name: 'Retail Center',
      client: 'Retail Center Inc',
      location: 'Downtown',
      start_date: '2024-01-15',
      end_date: '2025-07-15',
      budget: 5500000,
      actual_cost: 2475000,
      progress: 45,
      status: 'In Progress'
    },
    {
      id: 4,
      project_code: 'PRJ-004',
      project_name: 'Hospital Wing',
      client: 'Hospital Group',
      location: 'Medical City',
      start_date: '2023-03-01',
      end_date: '2024-12-01',
      budget: 12000000,
      actual_cost: 8160000,
      progress: 68,
      status: 'In Progress'
    },
    {
      id: 5,
      project_code: 'PRJ-005',
      project_name: 'School Building',
      client: 'School District Board',
      location: 'Education Zone',
      start_date: '2023-01-01',
      end_date: '2024-06-30',
      budget: 4200000,
      actual_cost: 3864000,
      progress: 92,
      status: 'Near Completion'
    },
    {
      id: 6,
      project_code: 'PRJ-006',
      project_name: 'Residential Complex',
      client: 'Home Builders Ltd',
      location: 'Palm Jumeirah',
      start_date: '2024-03-01',
      end_date: '2026-03-01',
      budget: 25000000,
      actual_cost: 0,
      progress: 5,
      status: 'Planning'
    }
  ];

  const columns = [
    { 
      key: 'project_code', 
      label: 'Code', 
      sortable: true,
      render: (value) => <span className="font-mono text-blue-600">{value}</span>
    },
    { 
      key: 'project_name', 
      label: 'Project Name', 
      sortable: true,
      render: (value) => <span className="font-medium">{value}</span>
    },
    { key: 'client', label: 'Client', sortable: true },
    { key: 'location', label: 'Location' },
    { 
      key: 'budget', 
      label: 'Budget', 
      sortable: true,
      render: (value) => <span className="font-medium">${(value / 1000000).toFixed(1)}M</span>
    },
    { 
      key: 'progress', 
      label: 'Progress', 
      sortable: true,
      render: (value) => (
        <div className="flex items-center gap-2">
          <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full ${
                value >= 80 ? 'bg-green-500' :
                value >= 50 ? 'bg-blue-500' :
                value >= 25 ? 'bg-yellow-500' : 'bg-gray-400'
              }`}
              style={{ width: `${value}%` }}
            />
          </div>
          <span className="text-sm text-gray-600">{value}%</span>
        </div>
      )
    },
    { 
      key: 'status', 
      label: 'Status',
      render: (value) => {
        const colors = {
          'Planning': 'bg-gray-100 text-gray-700',
          'In Progress': 'badge-info',
          'On Hold': 'badge-warning',
          'Near Completion': 'bg-blue-100 text-blue-700',
          'Completed': 'badge-success',
          'Cancelled': 'badge-danger'
        };
        return <span className={`badge ${colors[value]}`}>{value}</span>;
      }
    }
  ];

  const displayData = projects.length > 0 ? projects : demoProjects;

  const stats = {
    total: displayData.length,
    inProgress: displayData.filter(p => p.status === 'In Progress').length,
    totalBudget: displayData.reduce((sum, p) => sum + p.budget, 0),
    totalCost: displayData.reduce((sum, p) => sum + p.actual_cost, 0)
  };

  const budgetChartData = {
    labels: displayData.slice(0, 5).map(p => p.project_name),
    datasets: [{
      label: 'Budget vs Actual',
      data: displayData.slice(0, 5).map(p => ((p.actual_cost / p.budget) * 100).toFixed(1)),
      backgroundColor: displayData.slice(0, 5).map(p => 
        p.actual_cost / p.budget > 0.9 ? '#EF4444' :
        p.actual_cost / p.budget > 0.7 ? '#F59E0B' : '#10B981'
      )
    }]
  };

  const statusChartData = {
    labels: ['Planning', 'In Progress', 'Near Completion', 'Completed'],
    datasets: [{
      data: [
        displayData.filter(p => p.status === 'Planning').length,
        displayData.filter(p => p.status === 'In Progress').length,
        displayData.filter(p => p.status === 'Near Completion').length,
        displayData.filter(p => p.status === 'Completed').length
      ],
      backgroundColor: ['#9CA3AF', '#3B82F6', '#8B5CF6', '#10B981']
    }]
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedProject) {
        await projectAPI.update(selectedProject.id, formData);
      } else {
        await projectAPI.create(formData);
      }
      setShowModal(false);
      setSelectedProject(null);
      fetchProjects();
    } catch (error) {
      console.error('Error saving project:', error);
    }
  };

  const statuses = [
    { value: 'Planning', label: 'Planning' },
    { value: 'In Progress', label: 'In Progress' },
    { value: 'On Hold', label: 'On Hold' },
    { value: 'Near Completion', label: 'Near Completion' },
    { value: 'Completed', label: 'Completed' }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-gray-500">Manage construction projects and track progress</p>
        </div>
        <div className="flex gap-3">
          <div className="flex border rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-2 text-sm ${viewMode === 'table' ? 'bg-gray-100' : 'bg-white'}`}
            >
              Table
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`px-3 py-2 text-sm ${viewMode === 'cards' ? 'bg-gray-100' : 'bg-white'}`}
            >
              Cards
            </button>
          </div>
          <button className="btn btn-secondary">
            <FiDownload className="mr-2" />
            Export
          </button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <FiPlus className="mr-2" />
            New Project
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-sm text-gray-500">Total Projects</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500">In Progress</p>
          <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500">Total Budget</p>
          <p className="text-2xl font-bold text-green-600">${(stats.totalBudget / 1000000).toFixed(1)}M</p>
        </div>
        <div className="card p-4">
          <p className="text-sm text-gray-500">Total Spent</p>
          <p className="text-2xl font-bold text-orange-600">${(stats.totalCost / 1000000).toFixed(1)}M</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Budget Utilization (%)</h3>
          </div>
          <div className="p-6">
            <BarChart data={budgetChartData} height={250} />
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Project Status</h3>
          </div>
          <div className="p-6">
            <DoughnutChart data={statusChartData} height={250} />
          </div>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'table' ? (
        <DataTable
          columns={columns}
          data={displayData}
          loading={loading}
          searchable
          sortable
          actions={(row) => (
            <div className="flex gap-2">
              <button 
                className="p-2 hover:bg-gray-100 rounded-lg text-gray-600"
                onClick={() => { setSelectedProject(row); setShowViewModal(true); }}
              >
                <FiEye />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg text-gray-600">
                <FiEdit2 />
              </button>
            </div>
          )}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayData.map((project) => (
            <Card key={project.id} className="hover:shadow-md transition-shadow">
              <div className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="text-xs font-mono text-blue-600">{project.project_code}</p>
                    <h3 className="font-semibold text-gray-900">{project.project_name}</h3>
                    <p className="text-sm text-gray-500">{project.client}</p>
                  </div>
                  <span className={`badge ${
                    project.status === 'In Progress' ? 'badge-info' :
                    project.status === 'Completed' ? 'badge-success' :
                    project.status === 'Near Completion' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {project.status}
                  </span>
                </div>
                
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                  <FiMapPin className="text-gray-400" />
                  <span>{project.location}</span>
                </div>

                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-500">Progress</span>
                    <span className="font-medium">{project.progress}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        project.progress >= 80 ? 'bg-green-500' :
                        project.progress >= 50 ? 'bg-blue-500' :
                        project.progress >= 25 ? 'bg-yellow-500' : 'bg-gray-400'
                      }`}
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-xs text-gray-500">Budget</p>
                    <p className="font-semibold">${(project.budget / 1000000).toFixed(1)}M</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Spent</p>
                    <p className={`font-semibold ${
                      project.actual_cost / project.budget > 0.9 ? 'text-red-600' : 'text-gray-900'
                    }`}>
                      ${(project.actual_cost / 1000000).toFixed(1)}M
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-4 text-xs text-gray-500">
                  <FiCalendar />
                  <span>{project.start_date} - {project.end_date}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <FormModal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setSelectedProject(null); }}
        title={selectedProject ? 'Edit Project' : 'Create New Project'}
        onSubmit={handleSubmit}
        submitText={selectedProject ? 'Update Project' : 'Create Project'}
      >
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Project Code"
            value={formData.project_code}
            onChange={(e) => setFormData({ ...formData, project_code: e.target.value })}
            placeholder="PRJ-007"
            required
          />
          <Input
            label="Project Name"
            value={formData.project_name}
            onChange={(e) => setFormData({ ...formData, project_name: e.target.value })}
            required
          />
          <Input
            label="Client"
            value={formData.client}
            onChange={(e) => setFormData({ ...formData, client: e.target.value })}
            required
          />
          <Input
            label="Location"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
          />
          <Input
            type="date"
            label="Start Date"
            value={formData.start_date}
            onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
            required
          />
          <Input
            type="date"
            label="End Date"
            value={formData.end_date}
            onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
            required
          />
          <Input
            type="number"
            label="Budget"
            value={formData.budget}
            onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
            required
          />
          <Select
            label="Status"
            options={statuses}
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          />
        </div>
        <Textarea
          label="Description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="mt-4"
          rows={3}
        />
      </FormModal>

      {/* View Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        title="Project Details"
        size="lg"
      >
        {selectedProject && (
          <div className="space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-mono text-blue-600">{selectedProject.project_code}</p>
                <h3 className="text-xl font-bold text-gray-900">{selectedProject.project_name}</h3>
                <p className="text-gray-500">{selectedProject.client}</p>
              </div>
              <span className={`badge ${
                selectedProject.status === 'In Progress' ? 'badge-info' : 'badge-success'
              }`}>
                {selectedProject.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-500">Location</p>
                <p className="font-medium">{selectedProject.location}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Timeline</p>
                <p className="font-medium">{selectedProject.start_date} - {selectedProject.end_date}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Budget</p>
                <p className="font-medium text-lg">${selectedProject.budget?.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Actual Cost</p>
                <p className="font-medium text-lg">${selectedProject.actual_cost?.toLocaleString()}</p>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500">Progress</span>
                <span className="font-medium">{selectedProject.progress}%</span>
              </div>
              <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${selectedProject.progress}%` }}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button className="btn btn-secondary" onClick={() => setShowViewModal(false)}>
                Close
              </button>
              <button className="btn btn-primary">
                View Full Details
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Projects;
