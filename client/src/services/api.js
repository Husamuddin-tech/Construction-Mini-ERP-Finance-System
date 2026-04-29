// ============================================
// DEMO MODE - Mock API for Vercel Deployment
// This allows the app to work without a backend
// ============================================

// Demo Users
const DEMO_USERS = [
  {
    id: '1',
    username: 'admin',
    email: 'admin@buildfinance.com',
    password: 'admin123',
    firstName: 'System',
    lastName: 'Admin',
    role: 'Admin',
    roleId: '1'
  },
  {
    id: '2',
    username: 'finance',
    email: 'finance@buildfinance.com',
    password: 'finance123',
    firstName: 'Finance',
    lastName: 'Manager',
    role: 'Finance Manager',
    roleId: '2'
  },
  {
    id: '3',
    username: 'pm',
    email: 'pm@buildfinance.com',
    password: 'pm123',
    firstName: 'Project',
    lastName: 'Manager',
    role: 'Project Manager',
    roleId: '3'
  }
];

// Demo Data
const DEMO_DATA = {
  accounts: [
    { id: '1', account_code: '1000', account_name: 'Assets', account_type: 'asset', is_active: true },
    { id: '2', account_code: '1010', account_name: 'Cash', account_type: 'asset', parent_id: '1', is_active: true },
    { id: '3', account_code: '1020', account_name: 'Accounts Receivable', account_type: 'asset', parent_id: '1', is_active: true },
    { id: '4', account_code: '2000', account_name: 'Liabilities', account_type: 'liability', is_active: true },
    { id: '5', account_code: '2010', account_name: 'Accounts Payable', account_type: 'liability', parent_id: '4', is_active: true },
    { id: '6', account_code: '3000', account_name: 'Equity', account_type: 'equity', is_active: true },
    { id: '7', account_code: '4000', account_name: 'Revenue', account_type: 'revenue', is_active: true },
    { id: '8', account_code: '4010', account_name: 'Construction Revenue', account_type: 'revenue', parent_id: '7', is_active: true },
    { id: '9', account_code: '5000', account_name: 'Expenses', account_type: 'expense', is_active: true },
    { id: '10', account_code: '5010', account_name: 'Labor Costs', account_type: 'expense', parent_id: '9', is_active: true },
    { id: '11', account_code: '5020', account_name: 'Materials', account_type: 'expense', parent_id: '9', is_active: true }
  ],
  vendors: [
    { id: '1', name: 'ABC Construction Supplies', contact_person: 'John Smith', email: 'john@abcsupplies.com', phone: '555-0101', payment_terms: 30, is_active: true },
    { id: '2', name: 'Steel Works Inc', contact_person: 'Jane Doe', email: 'jane@steelworks.com', phone: '555-0102', payment_terms: 45, is_active: true },
    { id: '3', name: 'Concrete Masters', contact_person: 'Bob Wilson', email: 'bob@concrete.com', phone: '555-0103', payment_terms: 30, is_active: true },
    { id: '4', name: 'Electric Pro Services', contact_person: 'Lisa Chen', email: 'lisa@electricpro.com', phone: '555-0104', payment_terms: 15, is_active: true }
  ],
  customers: [
    { id: '1', name: 'Metro City Development', contact_person: 'Mike Johnson', email: 'mike@metrocity.com', phone: '555-0201', payment_terms: 30, is_active: true },
    { id: '2', name: 'Sunrise Builders', contact_person: 'Sarah Williams', email: 'sarah@sunrise.com', phone: '555-0202', payment_terms: 45, is_active: true },
    { id: '3', name: 'Green Valley Homes', contact_person: 'Tom Brown', email: 'tom@greenvalley.com', phone: '555-0203', payment_terms: 30, is_active: true },
    { id: '4', name: 'Urban Space Corp', contact_person: 'Amy Davis', email: 'amy@urbanspace.com', phone: '555-0204', payment_terms: 60, is_active: true }
  ],
  invoices: [
    { id: '1', invoice_number: 'INV-2024-001', customer_id: '1', customer_name: 'Metro City Development', invoice_date: '2024-11-01', due_date: '2024-12-01', total_amount: 150000, paid_amount: 150000, status: 'paid' },
    { id: '2', invoice_number: 'INV-2024-002', customer_id: '2', customer_name: 'Sunrise Builders', invoice_date: '2024-11-15', due_date: '2024-12-15', total_amount: 85000, paid_amount: 50000, status: 'partial' },
    { id: '3', invoice_number: 'INV-2024-003', customer_id: '3', customer_name: 'Green Valley Homes', invoice_date: '2024-12-01', due_date: '2025-01-01', total_amount: 220000, paid_amount: 0, status: 'pending' },
    { id: '4', invoice_number: 'INV-2024-004', customer_id: '4', customer_name: 'Urban Space Corp', invoice_date: '2024-12-05', due_date: '2025-02-05', total_amount: 175000, paid_amount: 0, status: 'draft' }
  ],
  projects: [
    { id: '1', name: 'Metro Tower Construction', code: 'MTC-001', description: 'High-rise construction project', customer_id: '1', customer_name: 'Metro City Development', status: 'in_progress', budget: 5000000, spent: 2750000, start_date: '2024-01-15', end_date: '2025-06-30' },
    { id: '2', name: 'Sunrise Mall Renovation', code: 'SMR-001', description: 'Shopping mall renovation', customer_id: '2', customer_name: 'Sunrise Builders', status: 'in_progress', budget: 2500000, spent: 1200000, start_date: '2024-03-01', end_date: '2024-12-31' },
    { id: '3', name: 'Green Valley Housing', code: 'GVH-001', description: 'Residential housing development', customer_id: '3', customer_name: 'Green Valley Homes', status: 'planning', budget: 8000000, spent: 150000, start_date: '2025-01-01', end_date: '2026-12-31' },
    { id: '4', name: 'Urban Office Complex', code: 'UOC-001', description: 'Commercial office building', customer_id: '4', customer_name: 'Urban Space Corp', status: 'completed', budget: 3500000, spent: 3400000, start_date: '2023-06-01', end_date: '2024-09-30' }
  ],
  auditLogs: [
    { id: '1', user_id: '1', user_name: 'System Admin', action: 'LOGIN', entity_type: 'User', created_at: new Date().toISOString() },
    { id: '2', user_id: '1', user_name: 'System Admin', action: 'CREATE', entity_type: 'Invoice', entity_id: 'INV-2024-004', created_at: new Date(Date.now() - 3600000).toISOString() },
    { id: '3', user_id: '2', user_name: 'Finance Manager', action: 'UPDATE', entity_type: 'Payment', entity_id: 'PAY-001', created_at: new Date(Date.now() - 7200000).toISOString() },
    { id: '4', user_id: '3', user_name: 'Project Manager', action: 'CREATE', entity_type: 'Project', entity_id: 'GVH-001', created_at: new Date(Date.now() - 86400000).toISOString() }
  ]
};

// Helper to simulate API delay
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

// Generate JWT-like token
const generateToken = (user) => {
  return btoa(JSON.stringify({ userId: user.id, email: user.email, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 }));
};

// ============================================
// AUTH API
// ============================================

export const authAPI = {
  login: async (email, password) => {
    await delay();
    const user = DEMO_USERS.find(u => u.email === email && u.password === password);
    if (!user) {
      throw { response: { data: { message: 'Invalid credentials' }, status: 401 } };
    }
    const token = generateToken(user);
    return {
      data: {
        message: 'Login successful',
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role
        },
        token
      }
    };
  },

  register: async (userData) => {
    await delay();
    const newUser = {
      id: String(DEMO_USERS.length + 1),
      username: userData.email.split('@')[0],
      email: userData.email,
      password: userData.password,
      firstName: userData.first_name,
      lastName: userData.last_name,
      role: 'Project Manager',
      roleId: '3'
    };
    DEMO_USERS.push(newUser);
    const token = generateToken(newUser);
    return {
      data: {
        message: 'Registration successful',
        user: {
          id: newUser.id,
          username: newUser.username,
          email: newUser.email,
          firstName: newUser.firstName,
          lastName: newUser.lastName,
          role: newUser.role
        },
        token
      }
    };
  },

  getProfile: async () => {
    await delay();
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      return { data: JSON.parse(storedUser) };
    }
    throw { response: { status: 401 } };
  },

  updatePassword: async () => {
    await delay();
    return { data: { message: 'Password updated successfully' } };
  },

  logout: async () => {
    await delay();
    return { data: { message: 'Logged out successfully' } };
  }
};

// ============================================
// USER API
// ============================================

export const userAPI = {
  getAll: async () => {
    await delay();
    return {
      data: DEMO_USERS.map(u => ({
        id: u.id,
        username: u.username,
        email: u.email,
        first_name: u.firstName,
        last_name: u.lastName,
        role_name: u.role,
        is_active: true,
        created_at: '2024-01-01'
      }))
    };
  },
  getById: async (id) => {
    await delay();
    const user = DEMO_USERS.find(u => u.id === id);
    return { data: user };
  },
  update: async (id, data) => {
    await delay();
    return { data: { ...data, id } };
  },
  delete: async () => {
    await delay();
    return { data: { message: 'User deleted' } };
  },
  assignRole: async () => {
    await delay();
    return { data: { message: 'Role assigned' } };
  },
  getRoles: async () => {
    await delay();
    return {
      data: [
        { id: '1', name: 'Admin', description: 'Full system access' },
        { id: '2', name: 'Finance Manager', description: 'Finance module access' },
        { id: '3', name: 'Project Manager', description: 'Project management access' }
      ]
    };
  },
  getPermissions: async () => {
    await delay();
    return { data: [] };
  }
};

// ============================================
// FINANCE API
// ============================================

export const financeAPI = {
  getAccounts: async () => {
    await delay();
    return { data: DEMO_DATA.accounts };
  },
  createAccount: async (data) => {
    await delay();
    const newAccount = { id: String(DEMO_DATA.accounts.length + 1), ...data };
    DEMO_DATA.accounts.push(newAccount);
    return { data: newAccount };
  },
  updateAccount: async (id, data) => {
    await delay();
    return { data: { id, ...data } };
  },
  deleteAccount: async () => {
    await delay();
    return { data: { message: 'Account deleted' } };
  },

  getJournalEntries: async () => {
    await delay();
    return {
      data: [
        { id: '1', entry_date: '2024-12-01', description: 'Revenue from Metro Tower', debit: 150000, credit: 0, account_name: 'Construction Revenue' },
        { id: '2', entry_date: '2024-12-01', description: 'Revenue from Metro Tower', debit: 0, credit: 150000, account_name: 'Accounts Receivable' },
        { id: '3', entry_date: '2024-12-05', description: 'Materials purchase', debit: 45000, credit: 0, account_name: 'Materials' },
        { id: '4', entry_date: '2024-12-05', description: 'Materials purchase', debit: 0, credit: 45000, account_name: 'Accounts Payable' }
      ]
    };
  },
  getJournalEntryById: async (id) => {
    await delay();
    return { data: { id, entry_date: '2024-12-01', description: 'Sample entry' } };
  },
  createJournalEntry: async (data) => {
    await delay();
    return { data: { id: 'new', ...data } };
  },
  approveJournalEntry: async () => {
    await delay();
    return { data: { message: 'Approved' } };
  },

  getInvoices: async () => {
    await delay();
    return { data: DEMO_DATA.invoices };
  },
  createInvoice: async (data) => {
    await delay();
    return { data: { id: 'new', ...data } };
  },
  updateInvoice: async (id, data) => {
    await delay();
    return { data: { id, ...data } };
  },
  recordPayment: async () => {
    await delay();
    return { data: { message: 'Payment recorded' } };
  },
  getInvoicePayments: async () => {
    await delay();
    return { data: [] };
  },

  getVendors: async () => {
    await delay();
    return { data: DEMO_DATA.vendors };
  },
  createVendor: async (data) => {
    await delay();
    const newVendor = { id: String(DEMO_DATA.vendors.length + 1), ...data };
    DEMO_DATA.vendors.push(newVendor);
    return { data: newVendor };
  },
  updateVendor: async (id, data) => {
    await delay();
    return { data: { id, ...data } };
  },

  getCustomers: async () => {
    await delay();
    return { data: DEMO_DATA.customers };
  },
  createCustomer: async (data) => {
    await delay();
    const newCustomer = { id: String(DEMO_DATA.customers.length + 1), ...data };
    DEMO_DATA.customers.push(newCustomer);
    return { data: newCustomer };
  },
  updateCustomer: async (id, data) => {
    await delay();
    return { data: { id, ...data } };
  },

  getExchangeRates: async () => {
    await delay();
    return {
      data: [
        { id: '1', code: 'USD', name: 'US Dollar', symbol: '$', exchange_rate: 1, is_base: true },
        { id: '2', code: 'EUR', name: 'Euro', symbol: '€', exchange_rate: 0.85 },
        { id: '3', code: 'INR', name: 'Indian Rupee', symbol: '₹', exchange_rate: 83.5 },
        { id: '4', code: 'GBP', name: 'British Pound', symbol: '£', exchange_rate: 0.73 }
      ]
    };
  },
  addExchangeRate: async (data) => {
    await delay();
    return { data };
  },
  convertCurrency: async (amount, from, to) => {
    await delay();
    return { data: { amount, from, to, converted: amount * 0.85 } };
  },

  getBalanceSheet: async () => {
    await delay();
    return {
      data: {
        assets: { total: 8500000, items: [{ name: 'Cash', amount: 2500000 }, { name: 'Accounts Receivable', amount: 4200000 }, { name: 'Equipment', amount: 1800000 }] },
        liabilities: { total: 3200000, items: [{ name: 'Accounts Payable', amount: 1800000 }, { name: 'Loans', amount: 1400000 }] },
        equity: { total: 5300000 }
      }
    };
  },
  getProfitLoss: async () => {
    await delay();
    return {
      data: {
        revenue: 12500000,
        expenses: 9800000,
        netIncome: 2700000
      }
    };
  },
  getCashFlow: async () => {
    await delay();
    return {
      data: {
        operating: 3200000,
        investing: -1500000,
        financing: -800000,
        netChange: 900000
      }
    };
  }
};

// ============================================
// PROJECT API
// ============================================

export const projectAPI = {
  getAll: async () => {
    await delay();
    return { data: DEMO_DATA.projects };
  },
  getById: async (id) => {
    await delay();
    const project = DEMO_DATA.projects.find(p => p.id === id);
    return { data: project };
  },
  create: async (data) => {
    await delay();
    const newProject = { id: String(DEMO_DATA.projects.length + 1), ...data };
    DEMO_DATA.projects.push(newProject);
    return { data: newProject };
  },
  update: async (id, data) => {
    await delay();
    return { data: { id, ...data } };
  },
  delete: async () => {
    await delay();
    return { data: { message: 'Project deleted' } };
  },
  getBudgetSummary: async () => {
    await delay();
    return {
      data: {
        totalBudget: 19000000,
        totalSpent: 7500000,
        remaining: 11500000,
        variance: 0
      }
    };
  },
  getProgress: async () => {
    await delay();
    return { data: { progress: 65 } };
  },
  addProgress: async () => {
    await delay();
    return { data: { message: 'Progress added' } };
  }
};

// ============================================
// INSIGHTS API
// ============================================

export const insightAPI = {
  getProjectRisk: async () => {
    await delay();
    return {
      data: {
        riskScore: 35,
        riskLevel: 'Medium',
        factors: [
          { name: 'Budget Variance', score: 25, status: 'low' },
          { name: 'Schedule Delay', score: 45, status: 'medium' },
          { name: 'Resource Availability', score: 30, status: 'low' },
          { name: 'Weather Impact', score: 40, status: 'medium' }
        ]
      }
    };
  },
  getAllRisks: async () => {
    await delay();
    return {
      data: DEMO_DATA.projects.map(p => ({
        projectId: p.id,
        projectName: p.name,
        riskScore: Math.floor(Math.random() * 60) + 20,
        riskLevel: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)]
      }))
    };
  },
  getCashFlowForecast: async () => {
    await delay();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return {
      data: months.map(month => ({
        month,
        inflow: Math.floor(Math.random() * 500000) + 800000,
        outflow: Math.floor(Math.random() * 400000) + 600000
      }))
    };
  },
  getProjectHealth: async () => {
    await delay();
    return {
      data: {
        healthy: 2,
        atRisk: 1,
        critical: 0,
        completed: 1
      }
    };
  },
  getBudgetInsights: async () => {
    await delay();
    return {
      data: {
        onBudget: 3,
        overBudget: 1,
        underBudget: 0,
        totalVariance: -150000
      }
    };
  }
};

// ============================================
// DASHBOARD API
// ============================================

export const dashboardAPI = {
  getKPIs: async () => {
    await delay();
    return {
      data: {
        totalRevenue: 12500000,
        totalExpenses: 9800000,
        netProfit: 2700000,
        profitMargin: 21.6,
        activeProjects: 3,
        completedProjects: 1,
        pendingInvoices: 455000,
        overduePayables: 125000
      }
    };
  },
  getAlerts: async () => {
    await delay();
    return {
      data: [
        { id: '1', type: 'warning', message: 'Invoice INV-2024-002 is overdue', created_at: new Date().toISOString() },
        { id: '2', type: 'info', message: 'Project MTC-001 is 55% complete', created_at: new Date().toISOString() },
        { id: '3', type: 'success', message: 'Payment received from Metro City Development', created_at: new Date().toISOString() }
      ]
    };
  },
  getCashFlowTrend: async () => {
    await delay();
    return {
      data: [
        { month: 'Jul', inflow: 850000, outflow: 720000 },
        { month: 'Aug', inflow: 920000, outflow: 780000 },
        { month: 'Sep', inflow: 1100000, outflow: 850000 },
        { month: 'Oct', inflow: 980000, outflow: 920000 },
        { month: 'Nov', inflow: 1250000, outflow: 980000 },
        { month: 'Dec', inflow: 1400000, outflow: 1050000 }
      ]
    };
  },
  getBudgetVsActual: async () => {
    await delay();
    return {
      data: DEMO_DATA.projects.map(p => ({
        project: p.name,
        budget: p.budget,
        actual: p.spent,
        variance: p.budget - p.spent
      }))
    };
  },
  getARAPSummary: async () => {
    await delay();
    return {
      data: {
        receivables: { total: 455000, current: 220000, overdue30: 150000, overdue60: 85000, overdue90: 0 },
        payables: { total: 325000, current: 200000, overdue30: 100000, overdue60: 25000, overdue90: 0 }
      }
    };
  },
  getRecentActivity: async () => {
    await delay();
    return {
      data: [
        { id: '1', action: 'Invoice Created', entity: 'INV-2024-004', user: 'Admin', timestamp: new Date().toISOString() },
        { id: '2', action: 'Payment Received', entity: 'INV-2024-001', user: 'Finance Manager', timestamp: new Date(Date.now() - 3600000).toISOString() },
        { id: '3', action: 'Project Updated', entity: 'MTC-001', user: 'Project Manager', timestamp: new Date(Date.now() - 7200000).toISOString() }
      ]
    };
  }
};

// ============================================
// ADMIN API
// ============================================

export const adminAPI = {
  getAuditLogs: async () => {
    await delay();
    return { data: DEMO_DATA.auditLogs };
  },
  getSystemStats: async () => {
    await delay();
    return {
      data: {
        totalUsers: 3,
        activeUsers: 3,
        totalTransactions: 156,
        storageUsed: '2.4 GB'
      }
    };
  },
  getIntegrations: async () => {
    await delay();
    return {
      data: [
        { id: '1', name: 'QuickBooks', status: 'connected', lastSync: new Date().toISOString() },
        { id: '2', name: 'Stripe', status: 'connected', lastSync: new Date().toISOString() }
      ]
    };
  },
  createIntegration: async (data) => {
    await delay();
    return { data };
  },
  toggleIntegration: async () => {
    await delay();
    return { data: { message: 'Integration toggled' } };
  },
  deleteIntegration: async () => {
    await delay();
    return { data: { message: 'Integration deleted' } };
  }
};
