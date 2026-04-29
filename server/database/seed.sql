-- Seed Data for Construction ERP
-- This file contains sample data for testing and development

-- ============================================
-- ROLES
-- ============================================

INSERT INTO roles (name, description) VALUES
('Admin', 'Full system access with all permissions'),
('Finance Manager', 'Access to all finance modules and reports'),
('Project Manager', 'Access to project management and related finances');

-- ============================================
-- PERMISSIONS
-- ============================================

INSERT INTO permissions (name, description, module) VALUES
-- User Management
('users.view', 'View users list', 'Users'),
('users.create', 'Create new users', 'Users'),
('users.edit', 'Edit user details', 'Users'),
('users.delete', 'Delete users', 'Users'),
('users.assign_role', 'Assign roles to users', 'Users'),

-- Finance
('finance.view', 'View financial data', 'Finance'),
('finance.accounts.manage', 'Manage chart of accounts', 'Finance'),
('finance.journal.create', 'Create journal entries', 'Finance'),
('finance.journal.approve', 'Approve journal entries', 'Finance'),
('finance.invoices.manage', 'Manage invoices', 'Finance'),
('finance.payments.manage', 'Manage payments', 'Finance'),
('finance.reports.view', 'View financial reports', 'Finance'),

-- Projects
('projects.view', 'View projects', 'Projects'),
('projects.create', 'Create new projects', 'Projects'),
('projects.edit', 'Edit project details', 'Projects'),
('projects.delete', 'Delete projects', 'Projects'),
('projects.progress.update', 'Update project progress', 'Projects'),

-- System Admin
('admin.audit_logs', 'View audit logs', 'Admin'),
('admin.integrations', 'Manage integrations', 'Admin'),
('admin.settings', 'Manage system settings', 'Admin');

-- ============================================
-- USERS (Password: password123 - hashed with bcrypt)
-- ============================================

INSERT INTO users (username, email, password_hash, first_name, last_name, role_id) VALUES
('admin', 'admin@construction-erp.com', '$2a$10$rOzJqQZQGhPQ8YVGTxdaOeKqHqFqEJGLJZ8TGO3JqJU8Vf8XKyQxK', 'System', 'Administrator', 1),
('finance_manager', 'finance@construction-erp.com', '$2a$10$rOzJqQZQGhPQ8YVGTxdaOeKqHqFqEJGLJZ8TGO3JqJU8Vf8XKyQxK', 'John', 'Finance', 2),
('project_manager', 'pm@construction-erp.com', '$2a$10$rOzJqQZQGhPQ8YVGTxdaOeKqHqFqEJGLJZ8TGO3JqJU8Vf8XKyQxK', 'Sarah', 'Builder', 3);

-- ============================================
-- CUSTOMERS
-- ============================================

INSERT INTO customers (name, email, phone, address, city, country, tax_id, credit_limit, payment_terms) VALUES
('Metro City Development', 'info@metrocity.com', '+1-555-0101', '123 Main Street', 'New York', 'USA', 'TX-123456', 500000.00, 30),
('Skyline Towers Inc', 'contact@skylinetowers.com', '+1-555-0102', '456 Tower Avenue', 'Chicago', 'USA', 'TX-234567', 750000.00, 45),
('Green Builders LLC', 'hello@greenbuilders.com', '+1-555-0103', '789 Eco Lane', 'Portland', 'USA', 'TX-345678', 300000.00, 30),
('Harbor Construction Co', 'sales@harborconstruction.com', '+1-555-0104', '321 Waterfront Blvd', 'Seattle', 'USA', 'TX-456789', 600000.00, 60),
('Summit Properties', 'info@summitproperties.com', '+1-555-0105', '555 Mountain View', 'Denver', 'USA', 'TX-567890', 400000.00, 30);

-- ============================================
-- VENDORS
-- ============================================

INSERT INTO vendors (name, email, phone, address, city, country, tax_id, payment_terms) VALUES
('Steel Supply Corp', 'orders@steelsupply.com', '+1-555-0201', '100 Industrial Park', 'Pittsburgh', 'USA', 'VN-100001', 30),
('Concrete Masters', 'sales@concretemasters.com', '+1-555-0202', '200 Cement Road', 'Cleveland', 'USA', 'VN-100002', 15),
('Electric Solutions Inc', 'info@electricsolutions.com', '+1-555-0203', '300 Power Street', 'Dallas', 'USA', 'VN-100003', 30),
('Plumbing Pros', 'contact@plumbingpros.com', '+1-555-0204', '400 Pipeline Ave', 'Houston', 'USA', 'VN-100004', 30),
('Equipment Rentals LLC', 'rentals@equipmentrentals.com', '+1-555-0205', '500 Heavy Machinery Blvd', 'Phoenix', 'USA', 'VN-100005', 7);

-- ============================================
-- CHART OF ACCOUNTS
-- ============================================

-- Assets
INSERT INTO accounts (account_code, name, type, sub_type, description) VALUES
('1000', 'Assets', 'Asset', NULL, 'Parent account for all assets'),
('1100', 'Current Assets', 'Asset', 'Current Asset', 'Short-term assets'),
('1110', 'Cash', 'Asset', 'Current Asset', 'Cash on hand and in banks'),
('1120', 'Accounts Receivable', 'Asset', 'Current Asset', 'Amounts owed by customers'),
('1130', 'Inventory', 'Asset', 'Current Asset', 'Construction materials inventory'),
('1200', 'Fixed Assets', 'Asset', 'Fixed Asset', 'Long-term assets'),
('1210', 'Equipment', 'Asset', 'Fixed Asset', 'Construction equipment'),
('1220', 'Vehicles', 'Asset', 'Fixed Asset', 'Company vehicles'),
('1230', 'Buildings', 'Asset', 'Fixed Asset', 'Company owned buildings');

-- Liabilities
INSERT INTO accounts (account_code, name, type, sub_type, description) VALUES
('2000', 'Liabilities', 'Liability', NULL, 'Parent account for all liabilities'),
('2100', 'Current Liabilities', 'Liability', 'Current Liability', 'Short-term liabilities'),
('2110', 'Accounts Payable', 'Liability', 'Current Liability', 'Amounts owed to vendors'),
('2120', 'Accrued Expenses', 'Liability', 'Current Liability', 'Expenses incurred but not yet paid'),
('2130', 'Short-term Loans', 'Liability', 'Current Liability', 'Loans due within one year'),
('2200', 'Long-term Liabilities', 'Liability', 'Long-term Liability', 'Long-term obligations'),
('2210', 'Bank Loans', 'Liability', 'Long-term Liability', 'Long-term bank financing'),
('2220', 'Mortgage Payable', 'Liability', 'Long-term Liability', 'Property mortgages');

-- Equity
INSERT INTO accounts (account_code, name, type, sub_type, description) VALUES
('3000', 'Equity', 'Equity', NULL, 'Owner equity accounts'),
('3100', 'Common Stock', 'Equity', 'Capital', 'Issued common stock'),
('3200', 'Retained Earnings', 'Equity', 'Retained Earnings', 'Accumulated profits');

-- Revenue
INSERT INTO accounts (account_code, name, type, sub_type, description) VALUES
('4000', 'Revenue', 'Revenue', NULL, 'Income accounts'),
('4100', 'Construction Revenue', 'Revenue', 'Operating Revenue', 'Income from construction projects'),
('4200', 'Consulting Revenue', 'Revenue', 'Operating Revenue', 'Income from consulting services'),
('4300', 'Other Income', 'Revenue', 'Other Revenue', 'Miscellaneous income');

-- Expenses
INSERT INTO accounts (account_code, name, type, sub_type, description) VALUES
('5000', 'Expenses', 'Expense', NULL, 'Cost accounts'),
('5100', 'Cost of Goods Sold', 'Expense', 'COGS', 'Direct costs of construction'),
('5110', 'Materials Cost', 'Expense', 'COGS', 'Construction materials'),
('5120', 'Labor Cost', 'Expense', 'COGS', 'Direct labor costs'),
('5130', 'Subcontractor Cost', 'Expense', 'COGS', 'Subcontractor expenses'),
('5200', 'Operating Expenses', 'Expense', 'Operating', 'General operating costs'),
('5210', 'Salaries & Wages', 'Expense', 'Operating', 'Employee compensation'),
('5220', 'Rent Expense', 'Expense', 'Operating', 'Office and facility rent'),
('5230', 'Utilities', 'Expense', 'Operating', 'Electricity, water, gas'),
('5240', 'Insurance', 'Expense', 'Operating', 'Business insurance'),
('5250', 'Depreciation', 'Expense', 'Operating', 'Asset depreciation');

-- Update parent IDs
UPDATE accounts SET parent_id = (SELECT id FROM accounts WHERE account_code = '1000') WHERE account_code IN ('1100', '1200');
UPDATE accounts SET parent_id = (SELECT id FROM accounts WHERE account_code = '1100') WHERE account_code IN ('1110', '1120', '1130');
UPDATE accounts SET parent_id = (SELECT id FROM accounts WHERE account_code = '1200') WHERE account_code IN ('1210', '1220', '1230');
UPDATE accounts SET parent_id = (SELECT id FROM accounts WHERE account_code = '2000') WHERE account_code IN ('2100', '2200');
UPDATE accounts SET parent_id = (SELECT id FROM accounts WHERE account_code = '2100') WHERE account_code IN ('2110', '2120', '2130');
UPDATE accounts SET parent_id = (SELECT id FROM accounts WHERE account_code = '2200') WHERE account_code IN ('2210', '2220');
UPDATE accounts SET parent_id = (SELECT id FROM accounts WHERE account_code = '3000') WHERE account_code IN ('3100', '3200');
UPDATE accounts SET parent_id = (SELECT id FROM accounts WHERE account_code = '4000') WHERE account_code IN ('4100', '4200', '4300');
UPDATE accounts SET parent_id = (SELECT id FROM accounts WHERE account_code = '5000') WHERE account_code IN ('5100', '5200');
UPDATE accounts SET parent_id = (SELECT id FROM accounts WHERE account_code = '5100') WHERE account_code IN ('5110', '5120', '5130');
UPDATE accounts SET parent_id = (SELECT id FROM accounts WHERE account_code = '5200') WHERE account_code IN ('5210', '5220', '5230', '5240', '5250');

-- ============================================
-- PROJECTS
-- ============================================

INSERT INTO projects (name, description, customer_id, manager_id, budget, spent, status, priority, start_date, end_date, progress_percent) VALUES
('Downtown Office Tower', 'Construction of a 25-story office building in downtown area', 1, 3, 5000000.00, 3200000.00, 'Active', 'High', '2024-01-15', '2025-06-30', 60),
('Riverside Apartments', 'Development of 150-unit residential complex', 2, 3, 8000000.00, 7500000.00, 'Active', 'Critical', '2023-06-01', '2024-12-31', 85),
('Green Tech Campus', 'Eco-friendly technology park construction', 3, 3, 3500000.00, 1200000.00, 'Active', 'Medium', '2024-03-01', '2025-09-30', 35),
('Harbor Bridge Renovation', 'Renovation and expansion of harbor bridge', 4, 3, 2000000.00, 450000.00, 'Active', 'Medium', '2024-06-01', '2025-03-31', 20),
('Mountain View Mall', 'Shopping center construction project', 5, 3, 6000000.00, 1800000.00, 'On Hold', 'Low', '2024-02-01', '2025-12-31', 25);

-- ============================================
-- PROJECT PROGRESS
-- ============================================

INSERT INTO project_progress (project_id, date, planned_progress, actual_progress, planned_spend, actual_spend, notes, reported_by) VALUES
-- Downtown Office Tower
(1, '2024-03-31', 20, 18, 1000000.00, 950000.00, 'Slight delay due to weather', 3),
(1, '2024-06-30', 40, 38, 2000000.00, 2100000.00, 'Back on track, minor cost overrun', 3),
(1, '2024-09-30', 60, 60, 3000000.00, 3200000.00, 'On schedule, within budget tolerance', 3),

-- Riverside Apartments
(2, '2024-03-31', 50, 48, 4000000.00, 4200000.00, 'Minor delay in material delivery', 3),
(2, '2024-06-30', 70, 65, 5600000.00, 5800000.00, 'Labor shortage affecting progress', 3),
(2, '2024-09-30', 85, 85, 7000000.00, 7500000.00, 'Caught up but over budget', 3),

-- Green Tech Campus
(3, '2024-06-30', 20, 22, 700000.00, 680000.00, 'Ahead of schedule', 3),
(3, '2024-09-30', 35, 35, 1200000.00, 1200000.00, 'On track', 3),

-- Harbor Bridge Renovation
(4, '2024-09-30', 25, 20, 500000.00, 450000.00, 'Weather delays', 3);

-- ============================================
-- INVOICES - RECEIVABLE
-- ============================================

INSERT INTO invoices (invoice_number, type, customer_id, project_id, invoice_date, due_date, subtotal, tax_amount, total_amount, paid_amount, status, created_by) VALUES
('INV-2024-001', 'Receivable', 1, 1, '2024-01-31', '2024-03-01', 500000.00, 40000.00, 540000.00, 540000.00, 'Paid', 2),
('INV-2024-002', 'Receivable', 1, 1, '2024-04-30', '2024-05-30', 750000.00, 60000.00, 810000.00, 810000.00, 'Paid', 2),
('INV-2024-003', 'Receivable', 1, 1, '2024-07-31', '2024-08-30', 800000.00, 64000.00, 864000.00, 500000.00, 'Partial', 2),
('INV-2024-004', 'Receivable', 2, 2, '2024-02-28', '2024-03-29', 1000000.00, 80000.00, 1080000.00, 1080000.00, 'Paid', 2),
('INV-2024-005', 'Receivable', 2, 2, '2024-05-31', '2024-06-30', 1500000.00, 120000.00, 1620000.00, 1620000.00, 'Paid', 2),
('INV-2024-006', 'Receivable', 2, 2, '2024-08-31', '2024-09-30', 1200000.00, 96000.00, 1296000.00, 0.00, 'Overdue', 2),
('INV-2024-007', 'Receivable', 3, 3, '2024-06-30', '2024-07-30', 400000.00, 32000.00, 432000.00, 432000.00, 'Paid', 2),
('INV-2024-008', 'Receivable', 3, 3, '2024-09-30', '2024-10-30', 350000.00, 28000.00, 378000.00, 0.00, 'Sent', 2),
('INV-2024-009', 'Receivable', 4, 4, '2024-09-30', '2024-10-30', 200000.00, 16000.00, 216000.00, 216000.00, 'Paid', 2),
('INV-2024-010', 'Receivable', 5, 5, '2024-04-30', '2024-05-30', 600000.00, 48000.00, 648000.00, 648000.00, 'Paid', 2);

-- ============================================
-- INVOICES - PAYABLE
-- ============================================

INSERT INTO invoices (invoice_number, type, vendor_id, project_id, invoice_date, due_date, subtotal, tax_amount, total_amount, paid_amount, status, created_by) VALUES
('BILL-2024-001', 'Payable', 1, 1, '2024-02-15', '2024-03-16', 150000.00, 12000.00, 162000.00, 162000.00, 'Paid', 2),
('BILL-2024-002', 'Payable', 2, 1, '2024-03-20', '2024-04-04', 80000.00, 6400.00, 86400.00, 86400.00, 'Paid', 2),
('BILL-2024-003', 'Payable', 1, 2, '2024-04-10', '2024-05-10', 200000.00, 16000.00, 216000.00, 216000.00, 'Paid', 2),
('BILL-2024-004', 'Payable', 3, 2, '2024-05-15', '2024-06-14', 120000.00, 9600.00, 129600.00, 129600.00, 'Paid', 2),
('BILL-2024-005', 'Payable', 4, 2, '2024-06-20', '2024-07-20', 95000.00, 7600.00, 102600.00, 50000.00, 'Partial', 2),
('BILL-2024-006', 'Payable', 5, 3, '2024-07-01', '2024-07-08', 45000.00, 3600.00, 48600.00, 48600.00, 'Paid', 2),
('BILL-2024-007', 'Payable', 1, 4, '2024-08-15', '2024-09-14', 75000.00, 6000.00, 81000.00, 0.00, 'Sent', 2),
('BILL-2024-008', 'Payable', 2, 4, '2024-09-01', '2024-09-16', 60000.00, 4800.00, 64800.00, 0.00, 'Overdue', 2);

-- ============================================
-- PAYMENTS
-- ============================================

INSERT INTO payments (payment_number, invoice_id, payment_date, amount, payment_method, reference, created_by) VALUES
('PAY-2024-001', 1, '2024-02-28', 540000.00, 'Bank Transfer', 'TRN-123456', 2),
('PAY-2024-002', 2, '2024-05-28', 810000.00, 'Bank Transfer', 'TRN-123457', 2),
('PAY-2024-003', 3, '2024-09-15', 500000.00, 'Bank Transfer', 'TRN-123458', 2),
('PAY-2024-004', 4, '2024-03-25', 1080000.00, 'Bank Transfer', 'TRN-123459', 2),
('PAY-2024-005', 5, '2024-06-28', 1620000.00, 'Bank Transfer', 'TRN-123460', 2),
('PAY-2024-006', 7, '2024-07-28', 432000.00, 'Bank Transfer', 'TRN-123461', 2),
('PAY-2024-007', 9, '2024-10-25', 216000.00, 'Check', 'CHK-789012', 2),
('PAY-2024-008', 10, '2024-05-28', 648000.00, 'Bank Transfer', 'TRN-123462', 2);

-- ============================================
-- JOURNAL ENTRIES
-- ============================================

INSERT INTO journal_entries (entry_number, entry_date, description, reference, status, total_debit, total_credit, created_by, approved_by, approved_at) VALUES
('JE-2024-001', '2024-01-01', 'Opening balances', 'Opening', 'Approved', 1500000.00, 1500000.00, 1, 1, '2024-01-01'),
('JE-2024-002', '2024-01-31', 'Monthly depreciation', 'DEP-JAN', 'Approved', 25000.00, 25000.00, 2, 1, '2024-02-01'),
('JE-2024-003', '2024-02-28', 'Monthly depreciation', 'DEP-FEB', 'Approved', 25000.00, 25000.00, 2, 1, '2024-03-01'),
('JE-2024-004', '2024-09-30', 'Accrued expenses', 'ACC-SEP', 'Pending', 45000.00, 45000.00, 2, NULL, NULL);

-- ============================================
-- JOURNAL ENTRY LINES
-- ============================================

-- Opening balances
INSERT INTO journal_entry_lines (journal_entry_id, account_id, description, debit, credit) VALUES
(1, (SELECT id FROM accounts WHERE account_code = '1110'), 'Opening cash balance', 800000.00, 0.00),
(1, (SELECT id FROM accounts WHERE account_code = '1120'), 'Opening receivables', 200000.00, 0.00),
(1, (SELECT id FROM accounts WHERE account_code = '1210'), 'Opening equipment', 500000.00, 0.00),
(1, (SELECT id FROM accounts WHERE account_code = '2110'), 'Opening payables', 0.00, 150000.00),
(1, (SELECT id FROM accounts WHERE account_code = '3100'), 'Common stock', 0.00, 500000.00),
(1, (SELECT id FROM accounts WHERE account_code = '3200'), 'Retained earnings', 0.00, 850000.00);

-- Monthly depreciation entries
INSERT INTO journal_entry_lines (journal_entry_id, account_id, description, debit, credit) VALUES
(2, (SELECT id FROM accounts WHERE account_code = '5250'), 'Depreciation expense', 25000.00, 0.00),
(2, (SELECT id FROM accounts WHERE account_code = '1210'), 'Accumulated depreciation', 0.00, 25000.00),
(3, (SELECT id FROM accounts WHERE account_code = '5250'), 'Depreciation expense', 25000.00, 0.00),
(3, (SELECT id FROM accounts WHERE account_code = '1210'), 'Accumulated depreciation', 0.00, 25000.00);

-- Accrued expenses
INSERT INTO journal_entry_lines (journal_entry_id, account_id, description, debit, credit) VALUES
(4, (SELECT id FROM accounts WHERE account_code = '5230'), 'Utilities accrual', 15000.00, 0.00),
(4, (SELECT id FROM accounts WHERE account_code = '5240'), 'Insurance accrual', 30000.00, 0.00),
(4, (SELECT id FROM accounts WHERE account_code = '2120'), 'Accrued expenses payable', 0.00, 45000.00);

-- ============================================
-- EXCHANGE RATES
-- ============================================

INSERT INTO exchange_rates (from_currency, to_currency, rate, effective_date) VALUES
('USD', 'EUR', 0.920000, '2024-10-01'),
('USD', 'GBP', 0.790000, '2024-10-01'),
('USD', 'CAD', 1.370000, '2024-10-01'),
('USD', 'MXN', 17.150000, '2024-10-01'),
('EUR', 'USD', 1.087000, '2024-10-01'),
('GBP', 'USD', 1.265000, '2024-10-01');

-- ============================================
-- RISK LOGS
-- ============================================

INSERT INTO risk_logs (project_id, risk_score, risk_level, factors, calculated_at) VALUES
(1, 35, 'Medium', '{"budget_overrun": 15, "schedule_delay": 10, "progress_mismatch": 10}', '2024-10-01'),
(2, 72, 'High', '{"budget_overrun": 30, "delayed_invoices": 25, "progress_mismatch": 17}', '2024-10-01'),
(3, 15, 'Low', '{"budget_overrun": 5, "schedule_delay": 5, "progress_mismatch": 5}', '2024-10-01'),
(4, 28, 'Medium', '{"budget_overrun": 8, "schedule_delay": 15, "progress_mismatch": 5}', '2024-10-01'),
(5, 45, 'High', '{"budget_overrun": 20, "project_on_hold": 25}', '2024-10-01');

-- ============================================
-- AUDIT LOGS
-- ============================================

INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, ip_address, created_at) VALUES
(1, 'CREATE', 'User', 2, '{"username": "finance_manager", "role": "Finance Manager"}', '192.168.1.1', '2024-01-01 09:00:00'),
(1, 'CREATE', 'User', 3, '{"username": "project_manager", "role": "Project Manager"}', '192.168.1.1', '2024-01-01 09:05:00'),
(1, 'CREATE', 'Project', 1, '{"name": "Downtown Office Tower", "budget": 5000000}', '192.168.1.1', '2024-01-15 10:00:00'),
(1, 'CREATE', 'Project', 2, '{"name": "Riverside Apartments", "budget": 8000000}', '192.168.1.1', '2023-06-01 10:00:00'),
(2, 'CREATE', 'Invoice', 1, '{"invoice_number": "INV-2024-001", "amount": 540000}', '192.168.1.2', '2024-01-31 14:00:00'),
(2, 'UPDATE', 'Invoice', 1, '{"status": "Paid"}', '192.168.1.2', '2024-02-28 11:00:00'),
(3, 'UPDATE', 'Project', 1, '{"progress_percent": 60}', '192.168.1.3', '2024-09-30 16:00:00');

-- ============================================
-- INTEGRATIONS
-- ============================================

INSERT INTO integrations (name, type, config, is_active, last_sync) VALUES
('QuickBooks Online', 'OAuth', '{"client_id": "xxx", "connected": false}', FALSE, NULL),
('Stripe Payments', 'API', '{"api_key": "xxx", "webhook_secret": "xxx"}', FALSE, NULL),
('Slack Notifications', 'Webhook', '{"webhook_url": "https://hooks.slack.com/xxx"}', FALSE, NULL);

-- ============================================
-- UPDATE ACCOUNT BALANCES
-- ============================================

UPDATE accounts SET balance = 800000.00 WHERE account_code = '1110';
UPDATE accounts SET balance = 200000.00 WHERE account_code = '1120';
UPDATE accounts SET balance = 450000.00 WHERE account_code = '1210';
UPDATE accounts SET balance = 150000.00 WHERE account_code = '2110';
UPDATE accounts SET balance = 500000.00 WHERE account_code = '3100';
UPDATE accounts SET balance = 850000.00 WHERE account_code = '3200';
