const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Create database file in the server directory
const dbPath = path.join(__dirname, '..', 'data', 'construction_erp.db');

// Ensure data directory exists
const fs = require('fs');
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Create database connection
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

console.log('Connected to SQLite database');

// Initialize database schema
const initializeDatabase = () => {
  // Create tables
  db.exec(`
    -- Roles table
    CREATE TABLE IF NOT EXISTS roles (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Permissions table
    CREATE TABLE IF NOT EXISTS permissions (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      description TEXT,
      module TEXT NOT NULL
    );

    -- Role permissions junction table
    CREATE TABLE IF NOT EXISTS role_permissions (
      role_id TEXT REFERENCES roles(id) ON DELETE CASCADE,
      permission_id TEXT REFERENCES permissions(id) ON DELETE CASCADE,
      PRIMARY KEY (role_id, permission_id)
    );

    -- Users table
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      first_name TEXT,
      last_name TEXT,
      role_id TEXT REFERENCES roles(id),
      is_active INTEGER DEFAULT 1,
      last_login DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Audit logs table
    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id),
      action TEXT NOT NULL,
      entity_type TEXT,
      entity_id TEXT,
      old_values TEXT,
      new_values TEXT,
      ip_address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Chart of accounts
    CREATE TABLE IF NOT EXISTS chart_of_accounts (
      id TEXT PRIMARY KEY,
      account_code TEXT UNIQUE NOT NULL,
      account_name TEXT NOT NULL,
      account_type TEXT NOT NULL,
      parent_account_id TEXT REFERENCES chart_of_accounts(id),
      description TEXT,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Currencies table
    CREATE TABLE IF NOT EXISTS currencies (
      id TEXT PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      symbol TEXT,
      exchange_rate REAL DEFAULT 1.0,
      is_base INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1
    );

    -- General ledger entries
    CREATE TABLE IF NOT EXISTS general_ledger (
      id TEXT PRIMARY KEY,
      entry_date DATE NOT NULL,
      account_id TEXT REFERENCES chart_of_accounts(id),
      description TEXT,
      debit REAL DEFAULT 0,
      credit REAL DEFAULT 0,
      currency_id TEXT REFERENCES currencies(id),
      exchange_rate REAL DEFAULT 1.0,
      reference_type TEXT,
      reference_id TEXT,
      created_by TEXT REFERENCES users(id),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Vendors table
    CREATE TABLE IF NOT EXISTS vendors (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      contact_person TEXT,
      email TEXT,
      phone TEXT,
      address TEXT,
      tax_id TEXT,
      payment_terms INTEGER DEFAULT 30,
      credit_limit REAL,
      currency_id TEXT REFERENCES currencies(id),
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Customers table
    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      contact_person TEXT,
      email TEXT,
      phone TEXT,
      address TEXT,
      tax_id TEXT,
      payment_terms INTEGER DEFAULT 30,
      credit_limit REAL,
      currency_id TEXT REFERENCES currencies(id),
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Invoices table (AR)
    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      invoice_number TEXT UNIQUE NOT NULL,
      customer_id TEXT REFERENCES customers(id),
      invoice_date DATE NOT NULL,
      due_date DATE NOT NULL,
      subtotal REAL DEFAULT 0,
      tax_amount REAL DEFAULT 0,
      total_amount REAL DEFAULT 0,
      paid_amount REAL DEFAULT 0,
      currency_id TEXT REFERENCES currencies(id),
      exchange_rate REAL DEFAULT 1.0,
      status TEXT DEFAULT 'draft',
      notes TEXT,
      created_by TEXT REFERENCES users(id),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Bills table (AP)
    CREATE TABLE IF NOT EXISTS bills (
      id TEXT PRIMARY KEY,
      bill_number TEXT UNIQUE NOT NULL,
      vendor_id TEXT REFERENCES vendors(id),
      bill_date DATE NOT NULL,
      due_date DATE NOT NULL,
      subtotal REAL DEFAULT 0,
      tax_amount REAL DEFAULT 0,
      total_amount REAL DEFAULT 0,
      paid_amount REAL DEFAULT 0,
      currency_id TEXT REFERENCES currencies(id),
      exchange_rate REAL DEFAULT 1.0,
      status TEXT DEFAULT 'draft',
      notes TEXT,
      created_by TEXT REFERENCES users(id),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Projects table
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      code TEXT UNIQUE,
      description TEXT,
      customer_id TEXT REFERENCES customers(id),
      start_date DATE,
      end_date DATE,
      budget REAL,
      status TEXT DEFAULT 'planning',
      manager_id TEXT REFERENCES users(id),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- AI Insights table
    CREATE TABLE IF NOT EXISTS ai_insights (
      id TEXT PRIMARY KEY,
      insight_type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      severity TEXT DEFAULT 'info',
      related_entity_type TEXT,
      related_entity_id TEXT,
      data TEXT,
      is_read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed initial data if tables are empty
  seedInitialData();
};

const seedInitialData = () => {
  const { v4: uuidv4 } = require('uuid');

  // Check if roles exist
  const rolesCount = db.prepare('SELECT COUNT(*) as count FROM roles').get().count;
  
  if (rolesCount === 0) {
    console.log('Seeding initial data...');

    // Insert roles
    const adminRoleId = uuidv4();
    const financeRoleId = uuidv4();
    const pmRoleId = uuidv4();

    db.prepare(`INSERT INTO roles (id, name, description) VALUES (?, ?, ?)`).run(
      adminRoleId, 'Admin', 'Full system access'
    );
    db.prepare(`INSERT INTO roles (id, name, description) VALUES (?, ?, ?)`).run(
      financeRoleId, 'Finance Manager', 'Access to finance module'
    );
    db.prepare(`INSERT INTO roles (id, name, description) VALUES (?, ?, ?)`).run(
      pmRoleId, 'Project Manager', 'Access to project management'
    );

    // Insert currencies
    const usdId = uuidv4();
    db.prepare(`INSERT INTO currencies (id, code, name, symbol, is_base, is_active) VALUES (?, ?, ?, ?, ?, ?)`).run(
      usdId, 'USD', 'US Dollar', '$', 1, 1
    );
    db.prepare(`INSERT INTO currencies (id, code, name, symbol, exchange_rate, is_active) VALUES (?, ?, ?, ?, ?, ?)`).run(
      uuidv4(), 'EUR', 'Euro', '€', 0.85, 1
    );
    db.prepare(`INSERT INTO currencies (id, code, name, symbol, exchange_rate, is_active) VALUES (?, ?, ?, ?, ?, ?)`).run(
      uuidv4(), 'INR', 'Indian Rupee', '₹', 83.5, 1
    );

    // Insert demo users with hashed passwords
    const adminPassword = bcrypt.hashSync('admin123', 10);
    const financePassword = bcrypt.hashSync('finance123', 10);
    const pmPassword = bcrypt.hashSync('pm123', 10);

    db.prepare(`INSERT INTO users (id, username, email, password_hash, first_name, last_name, role_id, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
      uuidv4(), 'admin', 'admin@buildfinance.com', adminPassword, 'System', 'Admin', adminRoleId, 1
    );
    db.prepare(`INSERT INTO users (id, username, email, password_hash, first_name, last_name, role_id, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
      uuidv4(), 'finance', 'finance@buildfinance.com', financePassword, 'Finance', 'Manager', financeRoleId, 1
    );
    db.prepare(`INSERT INTO users (id, username, email, password_hash, first_name, last_name, role_id, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
      uuidv4(), 'pm', 'pm@buildfinance.com', pmPassword, 'Project', 'Manager', pmRoleId, 1
    );

    // Insert chart of accounts
    const assetId = uuidv4();
    const liabilityId = uuidv4();
    const equityId = uuidv4();
    const revenueId = uuidv4();
    const expenseId = uuidv4();

    db.prepare(`INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, is_active) VALUES (?, ?, ?, ?, ?)`).run(
      assetId, '1000', 'Assets', 'asset', 1
    );
    db.prepare(`INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, is_active) VALUES (?, ?, ?, ?, ?)`).run(
      liabilityId, '2000', 'Liabilities', 'liability', 1
    );
    db.prepare(`INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, is_active) VALUES (?, ?, ?, ?, ?)`).run(
      equityId, '3000', 'Equity', 'equity', 1
    );
    db.prepare(`INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, is_active) VALUES (?, ?, ?, ?, ?)`).run(
      revenueId, '4000', 'Revenue', 'revenue', 1
    );
    db.prepare(`INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, is_active) VALUES (?, ?, ?, ?, ?)`).run(
      expenseId, '5000', 'Expenses', 'expense', 1
    );

    // Sub-accounts
    db.prepare(`INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, is_active) VALUES (?, ?, ?, ?, ?, ?)`).run(
      uuidv4(), '1010', 'Cash', 'asset', assetId, 1
    );
    db.prepare(`INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, is_active) VALUES (?, ?, ?, ?, ?, ?)`).run(
      uuidv4(), '1020', 'Accounts Receivable', 'asset', assetId, 1
    );
    db.prepare(`INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, is_active) VALUES (?, ?, ?, ?, ?, ?)`).run(
      uuidv4(), '2010', 'Accounts Payable', 'liability', liabilityId, 1
    );
    db.prepare(`INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, is_active) VALUES (?, ?, ?, ?, ?, ?)`).run(
      uuidv4(), '4010', 'Construction Revenue', 'revenue', revenueId, 1
    );
    db.prepare(`INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, is_active) VALUES (?, ?, ?, ?, ?, ?)`).run(
      uuidv4(), '5010', 'Labor Costs', 'expense', expenseId, 1
    );
    db.prepare(`INSERT INTO chart_of_accounts (id, account_code, account_name, account_type, parent_account_id, is_active) VALUES (?, ?, ?, ?, ?, ?)`).run(
      uuidv4(), '5020', 'Materials', 'expense', expenseId, 1
    );

    // Insert sample vendors
    db.prepare(`INSERT INTO vendors (id, name, contact_person, email, phone, payment_terms, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)`).run(
      uuidv4(), 'ABC Construction Supplies', 'John Smith', 'john@abcsupplies.com', '555-0101', 30, 1
    );
    db.prepare(`INSERT INTO vendors (id, name, contact_person, email, phone, payment_terms, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)`).run(
      uuidv4(), 'Steel Works Inc', 'Jane Doe', 'jane@steelworks.com', '555-0102', 45, 1
    );

    // Insert sample customers
    const customer1Id = uuidv4();
    const customer2Id = uuidv4();
    db.prepare(`INSERT INTO customers (id, name, contact_person, email, phone, payment_terms, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)`).run(
      customer1Id, 'Metro City Development', 'Mike Johnson', 'mike@metrocity.com', '555-0201', 30, 1
    );
    db.prepare(`INSERT INTO customers (id, name, contact_person, email, phone, payment_terms, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)`).run(
      customer2Id, 'Sunrise Builders', 'Sarah Williams', 'sarah@sunrise.com', '555-0202', 45, 1
    );

    // Insert sample projects
    db.prepare(`INSERT INTO projects (id, name, code, description, customer_id, status, budget) VALUES (?, ?, ?, ?, ?, ?, ?)`).run(
      uuidv4(), 'Metro Tower Construction', 'MTC-001', 'High-rise construction project', customer1Id, 'in_progress', 5000000
    );
    db.prepare(`INSERT INTO projects (id, name, code, description, customer_id, status, budget) VALUES (?, ?, ?, ?, ?, ?, ?)`).run(
      uuidv4(), 'Sunrise Mall Renovation', 'SMR-001', 'Shopping mall renovation', customer2Id, 'planning', 2500000
    );

    console.log('Initial data seeded successfully!');
  }
};

// Query helper function (compatible with pg-style interface)
const query = async (text, params = []) => {
  try {
    // Convert PostgreSQL $1, $2 placeholders to SQLite ? placeholders
    let sqliteText = text;
    let paramIndex = 1;
    while (sqliteText.includes('$' + paramIndex)) {
      sqliteText = sqliteText.replace('$' + paramIndex, '?');
      paramIndex++;
    }

    // Handle RETURNING clause (SQLite doesn't support it the same way)
    const hasReturning = sqliteText.toLowerCase().includes('returning');
    
    if (hasReturning) {
      // For INSERT/UPDATE with RETURNING, we need to handle it differently
      const returningMatch = sqliteText.match(/returning\s+(.+?)(?:;|$)/i);
      sqliteText = sqliteText.replace(/\s*returning\s+.+?(?:;|$)/i, '');
      
      if (sqliteText.trim().toLowerCase().startsWith('insert')) {
        const stmt = db.prepare(sqliteText);
        const info = stmt.run(...params);
        
        // Get the inserted row
        const tableName = sqliteText.match(/insert\s+into\s+(\w+)/i)?.[1];
        if (tableName) {
          const row = db.prepare(`SELECT * FROM ${tableName} WHERE rowid = ?`).get(info.lastInsertRowid);
          return { rows: [row], rowCount: 1 };
        }
        return { rows: [], rowCount: info.changes };
      } else if (sqliteText.trim().toLowerCase().startsWith('update')) {
        const stmt = db.prepare(sqliteText);
        const info = stmt.run(...params);
        return { rows: [], rowCount: info.changes };
      }
    }

    // Check if it's a SELECT query
    if (sqliteText.trim().toLowerCase().startsWith('select')) {
      const stmt = db.prepare(sqliteText);
      const rows = stmt.all(...params);
      return { rows, rowCount: rows.length };
    } else {
      // INSERT, UPDATE, DELETE
      const stmt = db.prepare(sqliteText);
      const info = stmt.run(...params);
      return { rows: [], rowCount: info.changes, lastInsertRowid: info.lastInsertRowid };
    }
  } catch (error) {
    console.error('Database query error:', error);
    console.error('Query:', text);
    console.error('Params:', params);
    throw error;
  }
};

// Initialize database on module load
initializeDatabase();

module.exports = {
  query,
  db,
  pool: { query } // Compatibility layer
};
