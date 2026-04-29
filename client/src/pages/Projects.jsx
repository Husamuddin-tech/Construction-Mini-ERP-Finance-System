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

    {/* 🔹 Header */}
    <div className="flex flex-col sm:flex-row justify-between gap-4 sm:items-center">
      <div>
        <h1 className="text-2xl font-semibold text-white">Projects</h1>
        <p className="text-gray-400 text-sm">
          Manage construction projects and track progress
        </p>
      </div>

      <div className="flex gap-3 flex-wrap">

        {/* Toggle */}
        <div className="flex bg-[#020617] border border-gray-800 rounded-lg overflow-hidden">
          <button
            onClick={() => setViewMode('table')}
            className={`px-3 py-2 text-sm ${
              viewMode === 'table'
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:bg-gray-800'
            }`}
          >
            Table
          </button>
          <button
            onClick={() => setViewMode('cards')}
            className={`px-3 py-2 text-sm ${
              viewMode === 'cards'
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:bg-gray-800'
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
          New Project
        </button>

      </div>
    </div>


    {/* 🔹 Stats */}
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Total Projects</p>
        <p className="text-xl font-semibold text-white">{stats.total}</p>
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">In Progress</p>
        <p className="text-xl font-semibold text-blue-400">{stats.inProgress}</p>
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Total Budget</p>
        <p className="text-xl font-semibold text-green-400">
          ${(stats.totalBudget / 1000000).toFixed(1)}M
        </p>
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <p className="text-xs text-gray-400">Total Spent</p>
        <p className="text-xl font-semibold text-yellow-400">
          ${(stats.totalCost / 1000000).toFixed(1)}M
        </p>
      </div>
    </div>


    {/* 🔹 Charts */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <h3 className="text-sm text-gray-300 mb-3">Budget Utilization (%)</h3>
        <BarChart data={budgetChartData} height={250} />
      </div>

      <div className="bg-[#020617] border border-gray-800 rounded-xl p-4">
        <h3 className="text-sm text-gray-300 mb-3">Project Status</h3>
        <DoughnutChart data={statusChartData} height={250} />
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
          sortable
          actions={(row) => (
            <div className="flex gap-2">
              <button
                className="p-2 hover:bg-gray-800 rounded text-gray-400"
                onClick={() => {
                  setSelectedProject(row);
                  setShowViewModal(true);
                }}
              >
                <FiEye />
              </button>
              <button className="p-2 hover:bg-gray-800 rounded text-gray-400">
                <FiEdit2 />
              </button>
            </div>
          )}
        />
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {displayData.map((project) => (
          <div
            key={project.id}
            className="bg-[#020617] border border-gray-800 rounded-xl p-4 hover:border-blue-500/40 transition"
          >

            {/* Header */}
            <div className="flex justify-between mb-3">
              <div>
                <p className="text-xs text-blue-400 font-mono">
                  {project.project_code}
                </p>
                <h3 className="text-white font-medium">
                  {project.project_name}
                </h3>
                <p className="text-xs text-gray-400">
                  {project.client}
                </p>
              </div>

              <span className="text-xs px-2 py-1 rounded bg-gray-800 text-gray-300">
                {project.status}
              </span>
            </div>

            {/* Location */}
            <div className="text-xs text-gray-400 mb-3 flex items-center gap-2">
              <FiMapPin />
              {project.location}
            </div>

            {/* Progress */}
            <div className="mb-3">
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Progress</span>
                <span>{project.progress}%</span>
              </div>

              <div className="w-full h-2 bg-gray-800 rounded-full">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </div>

            {/* Budget */}
            <div className="flex justify-between text-xs text-gray-400">
              <span>Budget</span>
              <span>${(project.budget / 1000000).toFixed(1)}M</span>
            </div>

            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>Spent</span>
              <span>${(project.actual_cost / 1000000).toFixed(1)}M</span>
            </div>

          </div>
        ))}
      </div>
    )}

  </div>
);
};

export default Projects;
