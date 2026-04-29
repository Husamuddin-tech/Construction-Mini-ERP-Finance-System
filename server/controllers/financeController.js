const db = require('../config/db');
const { v4: uuidv4 } = require('uuid');

// ============================================
// CHART OF ACCOUNTS
// ============================================

// Get all accounts
exports.getAccounts = async (req, res) => {
  try {
    const { type, active } = req.query;

    let whereClause = 'WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (type) {
      whereClause += ` AND a.type = $${paramIndex}`;
      params.push(type);
      paramIndex++;
    }

    if (active !== undefined) {
      whereClause += ` AND a.is_active = $${paramIndex}`;
      params.push(active === 'true');
      paramIndex++;
    }

    const result = await db.query(
      `SELECT a.id, a.account_code, a.name, a.type, a.sub_type, 
              a.parent_id, p.name as parent_name, a.description, 
              a.is_active, a.balance, a.currency, a.created_at
       FROM accounts a
       LEFT JOIN accounts p ON a.parent_id = p.id
       ${whereClause}
       ORDER BY a.account_code`,
      params
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get accounts error:', error);
    res.status(500).json({ message: 'Error fetching accounts', error: error.message });
  }
};

// Create account
exports.createAccount = async (req, res) => {
  try {
    const { accountCode, name, type, subType, parentId, description, currency } = req.body;

    // Check if account code exists
    const existing = await db.query(
      'SELECT id FROM accounts WHERE account_code = $1',
      [accountCode]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ message: 'Account code already exists' });
    }

    const result = await db.query(
      `INSERT INTO accounts (account_code, name, type, sub_type, parent_id, description, currency)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [accountCode, name, type, subType, parentId, description, currency || 'USD']
    );

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, 'CREATE', 'Account', result.rows[0].id, JSON.stringify(req.body), req.ip]
    );

    res.status(201).json({
      message: 'Account created successfully',
      account: result.rows[0]
    });
  } catch (error) {
    console.error('Create account error:', error);
    res.status(500).json({ message: 'Error creating account', error: error.message });
  }
};

// Update account
exports.updateAccount = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, subType, parentId, description, isActive } = req.body;

    const result = await db.query(
      `UPDATE accounts 
       SET name = $1, sub_type = $2, parent_id = $3, description = $4, 
           is_active = $5, updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING *`,
      [name, subType, parentId, description, isActive, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Account not found' });
    }

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, 'UPDATE', 'Account', id, JSON.stringify(req.body), req.ip]
    );

    res.json({
      message: 'Account updated successfully',
      account: result.rows[0]
    });
  } catch (error) {
    console.error('Update account error:', error);
    res.status(500).json({ message: 'Error updating account', error: error.message });
  }
};

// Delete account
exports.deleteAccount = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if account has transactions
    const txnCheck = await db.query(
      'SELECT id FROM transactions WHERE account_id = $1 LIMIT 1',
      [id]
    );

    if (txnCheck.rows.length > 0) {
      return res.status(400).json({ message: 'Cannot delete account with transactions' });
    }

    const result = await db.query(
      'DELETE FROM accounts WHERE id = $1 RETURNING id, account_code, name',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Account not found' });
    }

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, 'DELETE', 'Account', id, JSON.stringify(result.rows[0]), req.ip]
    );

    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ message: 'Error deleting account', error: error.message });
  }
};

// ============================================
// JOURNAL ENTRIES
// ============================================

// Get all journal entries
exports.getJournalEntries = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, startDate, endDate } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (status) {
      whereClause += ` AND je.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (startDate) {
      whereClause += ` AND je.entry_date >= $${paramIndex}`;
      params.push(startDate);
      paramIndex++;
    }

    if (endDate) {
      whereClause += ` AND je.entry_date <= $${paramIndex}`;
      params.push(endDate);
      paramIndex++;
    }

    // Get total count
    const countResult = await db.query(
      `SELECT COUNT(*) FROM journal_entries je ${whereClause}`,
      params
    );

    // Get entries
    const result = await db.query(
      `SELECT je.*, 
              u1.username as created_by_name,
              u2.username as approved_by_name
       FROM journal_entries je
       LEFT JOIN users u1 ON je.created_by = u1.id
       LEFT JOIN users u2 ON je.approved_by = u2.id
       ${whereClause}
       ORDER BY je.entry_date DESC, je.id DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset]
    );

    res.json({
      entries: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(countResult.rows[0].count / limit)
      }
    });
  } catch (error) {
    console.error('Get journal entries error:', error);
    res.status(500).json({ message: 'Error fetching journal entries', error: error.message });
  }
};

// Get journal entry with lines
exports.getJournalEntryById = async (req, res) => {
  try {
    const { id } = req.params;

    const entryResult = await db.query(
      `SELECT je.*, 
              u1.username as created_by_name,
              u2.username as approved_by_name
       FROM journal_entries je
       LEFT JOIN users u1 ON je.created_by = u1.id
       LEFT JOIN users u2 ON je.approved_by = u2.id
       WHERE je.id = $1`,
      [id]
    );

    if (entryResult.rows.length === 0) {
      return res.status(404).json({ message: 'Journal entry not found' });
    }

    const linesResult = await db.query(
      `SELECT jel.*, a.account_code, a.name as account_name
       FROM journal_entry_lines jel
       JOIN accounts a ON jel.account_id = a.id
       WHERE jel.journal_entry_id = $1
       ORDER BY jel.id`,
      [id]
    );

    res.json({
      ...entryResult.rows[0],
      lines: linesResult.rows
    });
  } catch (error) {
    console.error('Get journal entry error:', error);
    res.status(500).json({ message: 'Error fetching journal entry', error: error.message });
  }
};

// Create journal entry
exports.createJournalEntry = async (req, res) => {
  const client = await db.getClient();
  
  try {
    const { entryDate, description, reference, lines } = req.body;

    // Validate lines balance
    const totalDebit = lines.reduce((sum, line) => sum + (parseFloat(line.debit) || 0), 0);
    const totalCredit = lines.reduce((sum, line) => sum + (parseFloat(line.credit) || 0), 0);

    if (Math.abs(totalDebit - totalCredit) > 0.01) {
      return res.status(400).json({ message: 'Debits and credits must be equal' });
    }

    await client.query('BEGIN');

    // Generate entry number
    const countResult = await client.query(
      "SELECT COUNT(*) FROM journal_entries WHERE entry_date >= DATE_TRUNC('year', CURRENT_DATE)"
    );
    const entryNumber = `JE-${new Date().getFullYear()}-${String(parseInt(countResult.rows[0].count) + 1).padStart(4, '0')}`;

    // Create entry
    const entryResult = await client.query(
      `INSERT INTO journal_entries (entry_number, entry_date, description, reference, 
                                     total_debit, total_credit, status, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, 'Draft', $7)
       RETURNING *`,
      [entryNumber, entryDate, description, reference, totalDebit, totalCredit, req.user.id]
    );

    const entry = entryResult.rows[0];

    // Create lines
    for (const line of lines) {
      await client.query(
        `INSERT INTO journal_entry_lines (journal_entry_id, account_id, description, debit, credit)
         VALUES ($1, $2, $3, $4, $5)`,
        [entry.id, line.accountId, line.description, line.debit || 0, line.credit || 0]
      );
    }

    await client.query('COMMIT');

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, 'CREATE', 'JournalEntry', entry.id, JSON.stringify(req.body), req.ip]
    );

    res.status(201).json({
      message: 'Journal entry created successfully',
      entry
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create journal entry error:', error);
    res.status(500).json({ message: 'Error creating journal entry', error: error.message });
  } finally {
    client.release();
  }
};

// Approve journal entry
exports.approveJournalEntry = async (req, res) => {
  const client = await db.getClient();

  try {
    const { id } = req.params;

    await client.query('BEGIN');

    // Get entry
    const entryResult = await client.query(
      'SELECT * FROM journal_entries WHERE id = $1',
      [id]
    );

    if (entryResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Journal entry not found' });
    }

    const entry = entryResult.rows[0];

    if (entry.status === 'Approved') {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Journal entry already approved' });
    }

    // Update entry status
    await client.query(
      `UPDATE journal_entries 
       SET status = 'Approved', approved_by = $1, approved_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [req.user.id, id]
    );

    // Get entry lines
    const linesResult = await client.query(
      'SELECT * FROM journal_entry_lines WHERE journal_entry_id = $1',
      [id]
    );

    // Create transactions and update account balances
    for (const line of linesResult.rows) {
      // Create transaction
      await client.query(
        `INSERT INTO transactions (transaction_date, account_id, description, debit, credit, reference_type, reference_id)
         VALUES ($1, $2, $3, $4, $5, 'Journal', $6)`,
        [entry.entry_date, line.account_id, line.description, line.debit, line.credit, id]
      );

      // Update account balance
      await client.query(
        `UPDATE accounts SET balance = balance + $1 - $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3`,
        [line.debit, line.credit, line.account_id]
      );
    }

    await client.query('COMMIT');

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, 'UPDATE', 'JournalEntry', id, JSON.stringify({ status: 'Approved' }), req.ip]
    );

    res.json({ message: 'Journal entry approved successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Approve journal entry error:', error);
    res.status(500).json({ message: 'Error approving journal entry', error: error.message });
  } finally {
    client.release();
  }
};

// ============================================
// INVOICES
// ============================================

// Get all invoices
exports.getInvoices = async (req, res) => {
  try {
    const { page = 1, limit = 10, type, status, customerId, vendorId, projectId } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (type) {
      whereClause += ` AND i.type = $${paramIndex}`;
      params.push(type);
      paramIndex++;
    }

    if (status) {
      whereClause += ` AND i.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (customerId) {
      whereClause += ` AND i.customer_id = $${paramIndex}`;
      params.push(customerId);
      paramIndex++;
    }

    if (vendorId) {
      whereClause += ` AND i.vendor_id = $${paramIndex}`;
      params.push(vendorId);
      paramIndex++;
    }

    if (projectId) {
      whereClause += ` AND i.project_id = $${paramIndex}`;
      params.push(projectId);
      paramIndex++;
    }

    // Get total count
    const countResult = await db.query(
      `SELECT COUNT(*) FROM invoices i ${whereClause}`,
      params
    );

    // Get invoices
    const result = await db.query(
      `SELECT i.*, 
              c.name as customer_name,
              v.name as vendor_name,
              p.name as project_name
       FROM invoices i
       LEFT JOIN customers c ON i.customer_id = c.id
       LEFT JOIN vendors v ON i.vendor_id = v.id
       LEFT JOIN projects p ON i.project_id = p.id
       ${whereClause}
       ORDER BY i.invoice_date DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset]
    );

    res.json({
      invoices: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(countResult.rows[0].count / limit)
      }
    });
  } catch (error) {
    console.error('Get invoices error:', error);
    res.status(500).json({ message: 'Error fetching invoices', error: error.message });
  }
};

// Create invoice
exports.createInvoice = async (req, res) => {
  const client = await db.getClient();

  try {
    const { 
      type, customerId, vendorId, projectId, invoiceDate, dueDate,
      subtotal, taxAmount, currency, exchangeRate, notes 
    } = req.body;

    await client.query('BEGIN');

    // Generate invoice number
    const prefix = type === 'Receivable' ? 'INV' : 'BILL';
    const countResult = await client.query(
      `SELECT COUNT(*) FROM invoices WHERE type = $1 AND invoice_date >= DATE_TRUNC('year', CURRENT_DATE)`,
      [type]
    );
    const invoiceNumber = `${prefix}-${new Date().getFullYear()}-${String(parseInt(countResult.rows[0].count) + 1).padStart(3, '0')}`;

    const totalAmount = parseFloat(subtotal) + parseFloat(taxAmount || 0);

    const result = await client.query(
      `INSERT INTO invoices (invoice_number, type, customer_id, vendor_id, project_id,
                              invoice_date, due_date, subtotal, tax_amount, total_amount,
                              currency, exchange_rate, notes, status, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'Draft', $14)
       RETURNING *`,
      [invoiceNumber, type, customerId || null, vendorId || null, projectId || null,
       invoiceDate, dueDate, subtotal, taxAmount || 0, totalAmount,
       currency || 'USD', exchangeRate || 1, notes, req.user.id]
    );

    const invoice = result.rows[0];

    // Update accounts receivable/payable
    const accountCode = type === 'Receivable' ? '1120' : '2110'; // AR or AP
    const accountResult = await client.query(
      'SELECT id FROM accounts WHERE account_code = $1',
      [accountCode]
    );

    if (accountResult.rows.length > 0) {
      const debit = type === 'Receivable' ? totalAmount : 0;
      const credit = type === 'Receivable' ? 0 : totalAmount;

      await client.query(
        `INSERT INTO transactions (transaction_date, account_id, description, debit, credit, reference_type, reference_id)
         VALUES ($1, $2, $3, $4, $5, 'Invoice', $6)`,
        [invoiceDate, accountResult.rows[0].id, `Invoice ${invoiceNumber}`, debit, credit, invoice.id]
      );

      await client.query(
        'UPDATE accounts SET balance = balance + $1 - $2 WHERE id = $3',
        [debit, credit, accountResult.rows[0].id]
      );
    }

    await client.query('COMMIT');

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, 'CREATE', 'Invoice', invoice.id, JSON.stringify(req.body), req.ip]
    );

    res.status(201).json({
      message: 'Invoice created successfully',
      invoice
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create invoice error:', error);
    res.status(500).json({ message: 'Error creating invoice', error: error.message });
  } finally {
    client.release();
  }
};

// Update invoice
exports.updateInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const { dueDate, notes, status } = req.body;

    const result = await db.query(
      `UPDATE invoices 
       SET due_date = COALESCE($1, due_date), 
           notes = COALESCE($2, notes), 
           status = COALESCE($3, status),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [dueDate, notes, status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, 'UPDATE', 'Invoice', id, JSON.stringify(req.body), req.ip]
    );

    res.json({
      message: 'Invoice updated successfully',
      invoice: result.rows[0]
    });
  } catch (error) {
    console.error('Update invoice error:', error);
    res.status(500).json({ message: 'Error updating invoice', error: error.message });
  }
};

// Record payment
exports.recordPayment = async (req, res) => {
  const client = await db.getClient();

  try {
    const { id } = req.params;
    const { paymentDate, amount, paymentMethod, reference, notes } = req.body;

    await client.query('BEGIN');

    // Get invoice
    const invoiceResult = await client.query(
      'SELECT * FROM invoices WHERE id = $1',
      [id]
    );

    if (invoiceResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Invoice not found' });
    }

    const invoice = invoiceResult.rows[0];
    const remainingAmount = parseFloat(invoice.total_amount) - parseFloat(invoice.paid_amount);

    if (parseFloat(amount) > remainingAmount) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Payment amount exceeds remaining balance' });
    }

    // Generate payment number
    const countResult = await client.query(
      "SELECT COUNT(*) FROM payments WHERE payment_date >= DATE_TRUNC('year', CURRENT_DATE)"
    );
    const paymentNumber = `PAY-${new Date().getFullYear()}-${String(parseInt(countResult.rows[0].count) + 1).padStart(3, '0')}`;

    // Create payment
    const paymentResult = await client.query(
      `INSERT INTO payments (payment_number, invoice_id, payment_date, amount, 
                              payment_method, reference, notes, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [paymentNumber, id, paymentDate, amount, paymentMethod, reference, notes, req.user.id]
    );

    // Update invoice
    const newPaidAmount = parseFloat(invoice.paid_amount) + parseFloat(amount);
    const newStatus = newPaidAmount >= parseFloat(invoice.total_amount) ? 'Paid' : 'Partial';

    await client.query(
      `UPDATE invoices SET paid_amount = $1, status = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3`,
      [newPaidAmount, newStatus, id]
    );

    // Create transaction for cash and AR/AP
    const cashAccountResult = await client.query(
      "SELECT id FROM accounts WHERE account_code = '1110'"
    );
    const arApAccountCode = invoice.type === 'Receivable' ? '1120' : '2110';
    const arApAccountResult = await client.query(
      'SELECT id FROM accounts WHERE account_code = $1',
      [arApAccountCode]
    );

    if (cashAccountResult.rows.length > 0) {
      const cashDebit = invoice.type === 'Receivable' ? amount : 0;
      const cashCredit = invoice.type === 'Receivable' ? 0 : amount;

      await client.query(
        `INSERT INTO transactions (transaction_date, account_id, description, debit, credit, reference_type, reference_id)
         VALUES ($1, $2, $3, $4, $5, 'Payment', $6)`,
        [paymentDate, cashAccountResult.rows[0].id, `Payment ${paymentNumber}`, cashDebit, cashCredit, paymentResult.rows[0].id]
      );

      await client.query(
        'UPDATE accounts SET balance = balance + $1 - $2 WHERE id = $3',
        [cashDebit, cashCredit, cashAccountResult.rows[0].id]
      );
    }

    if (arApAccountResult.rows.length > 0) {
      const arApDebit = invoice.type === 'Receivable' ? 0 : amount;
      const arApCredit = invoice.type === 'Receivable' ? amount : 0;

      await client.query(
        `INSERT INTO transactions (transaction_date, account_id, description, debit, credit, reference_type, reference_id)
         VALUES ($1, $2, $3, $4, $5, 'Payment', $6)`,
        [paymentDate, arApAccountResult.rows[0].id, `Payment ${paymentNumber}`, arApDebit, arApCredit, paymentResult.rows[0].id]
      );

      await client.query(
        'UPDATE accounts SET balance = balance + $1 - $2 WHERE id = $3',
        [arApDebit, arApCredit, arApAccountResult.rows[0].id]
      );
    }

    await client.query('COMMIT');

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, 'CREATE', 'Payment', paymentResult.rows[0].id, JSON.stringify(req.body), req.ip]
    );

    res.status(201).json({
      message: 'Payment recorded successfully',
      payment: paymentResult.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Record payment error:', error);
    res.status(500).json({ message: 'Error recording payment', error: error.message });
  } finally {
    client.release();
  }
};

// Get payments for invoice
exports.getInvoicePayments = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT p.*, u.username as created_by_name
       FROM payments p
       LEFT JOIN users u ON p.created_by = u.id
       WHERE p.invoice_id = $1
       ORDER BY p.payment_date DESC`,
      [id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({ message: 'Error fetching payments', error: error.message });
  }
};

// ============================================
// VENDORS & CUSTOMERS
// ============================================

// Get all vendors
exports.getVendors = async (req, res) => {
  try {
    const { active } = req.query;

    let whereClause = '';
    if (active !== undefined) {
      whereClause = `WHERE is_active = ${active === 'true'}`;
    }

    const result = await db.query(
      `SELECT * FROM vendors ${whereClause} ORDER BY name`
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get vendors error:', error);
    res.status(500).json({ message: 'Error fetching vendors', error: error.message });
  }
};

// Create vendor
exports.createVendor = async (req, res) => {
  try {
    const { name, email, phone, address, city, country, taxId, paymentTerms, currency } = req.body;

    const result = await db.query(
      `INSERT INTO vendors (name, email, phone, address, city, country, tax_id, payment_terms, currency)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [name, email, phone, address, city, country, taxId, paymentTerms || 30, currency || 'USD']
    );

    res.status(201).json({
      message: 'Vendor created successfully',
      vendor: result.rows[0]
    });
  } catch (error) {
    console.error('Create vendor error:', error);
    res.status(500).json({ message: 'Error creating vendor', error: error.message });
  }
};

// Update vendor
exports.updateVendor = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, address, city, country, taxId, paymentTerms, currency, isActive } = req.body;

    const result = await db.query(
      `UPDATE vendors 
       SET name = $1, email = $2, phone = $3, address = $4, city = $5, 
           country = $6, tax_id = $7, payment_terms = $8, currency = $9, 
           is_active = $10, updated_at = CURRENT_TIMESTAMP
       WHERE id = $11
       RETURNING *`,
      [name, email, phone, address, city, country, taxId, paymentTerms, currency, isActive, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    res.json({
      message: 'Vendor updated successfully',
      vendor: result.rows[0]
    });
  } catch (error) {
    console.error('Update vendor error:', error);
    res.status(500).json({ message: 'Error updating vendor', error: error.message });
  }
};

// Get all customers
exports.getCustomers = async (req, res) => {
  try {
    const { active } = req.query;

    let whereClause = '';
    if (active !== undefined) {
      whereClause = `WHERE is_active = ${active === 'true'}`;
    }

    const result = await db.query(
      `SELECT * FROM customers ${whereClause} ORDER BY name`
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({ message: 'Error fetching customers', error: error.message });
  }
};

// Create customer
exports.createCustomer = async (req, res) => {
  try {
    const { name, email, phone, address, city, country, taxId, creditLimit, paymentTerms, currency } = req.body;

    const result = await db.query(
      `INSERT INTO customers (name, email, phone, address, city, country, tax_id, credit_limit, payment_terms, currency)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [name, email, phone, address, city, country, taxId, creditLimit || 0, paymentTerms || 30, currency || 'USD']
    );

    res.status(201).json({
      message: 'Customer created successfully',
      customer: result.rows[0]
    });
  } catch (error) {
    console.error('Create customer error:', error);
    res.status(500).json({ message: 'Error creating customer', error: error.message });
  }
};

// Update customer
exports.updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, address, city, country, taxId, creditLimit, paymentTerms, currency, isActive } = req.body;

    const result = await db.query(
      `UPDATE customers 
       SET name = $1, email = $2, phone = $3, address = $4, city = $5, 
           country = $6, tax_id = $7, credit_limit = $8, payment_terms = $9, 
           currency = $10, is_active = $11, updated_at = CURRENT_TIMESTAMP
       WHERE id = $12
       RETURNING *`,
      [name, email, phone, address, city, country, taxId, creditLimit, paymentTerms, currency, isActive, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    res.json({
      message: 'Customer updated successfully',
      customer: result.rows[0]
    });
  } catch (error) {
    console.error('Update customer error:', error);
    res.status(500).json({ message: 'Error updating customer', error: error.message });
  }
};

// ============================================
// EXCHANGE RATES
// ============================================

// Get exchange rates
exports.getExchangeRates = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT DISTINCT ON (from_currency, to_currency) *
       FROM exchange_rates
       ORDER BY from_currency, to_currency, effective_date DESC`
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get exchange rates error:', error);
    res.status(500).json({ message: 'Error fetching exchange rates', error: error.message });
  }
};

// Add exchange rate
exports.addExchangeRate = async (req, res) => {
  try {
    const { fromCurrency, toCurrency, rate, effectiveDate } = req.body;

    const result = await db.query(
      `INSERT INTO exchange_rates (from_currency, to_currency, rate, effective_date)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (from_currency, to_currency, effective_date) 
       DO UPDATE SET rate = $3
       RETURNING *`,
      [fromCurrency, toCurrency, rate, effectiveDate || new Date()]
    );

    res.status(201).json({
      message: 'Exchange rate added successfully',
      exchangeRate: result.rows[0]
    });
  } catch (error) {
    console.error('Add exchange rate error:', error);
    res.status(500).json({ message: 'Error adding exchange rate', error: error.message });
  }
};

// Convert currency
exports.convertCurrency = async (req, res) => {
  try {
    const { amount, fromCurrency, toCurrency } = req.query;

    const rateResult = await db.query(
      `SELECT rate FROM exchange_rates 
       WHERE from_currency = $1 AND to_currency = $2
       ORDER BY effective_date DESC LIMIT 1`,
      [fromCurrency, toCurrency]
    );

    if (rateResult.rows.length === 0) {
      return res.status(404).json({ message: 'Exchange rate not found' });
    }

    const rate = parseFloat(rateResult.rows[0].rate);
    const convertedAmount = parseFloat(amount) * rate;

    res.json({
      originalAmount: parseFloat(amount),
      fromCurrency,
      toCurrency,
      rate,
      convertedAmount: Math.round(convertedAmount * 100) / 100
    });
  } catch (error) {
    console.error('Convert currency error:', error);
    res.status(500).json({ message: 'Error converting currency', error: error.message });
  }
};

// ============================================
// FINANCIAL STATEMENTS
// ============================================

// Get Balance Sheet
exports.getBalanceSheet = async (req, res) => {
  try {
    const { asOfDate } = req.query;
    const date = asOfDate || new Date().toISOString().split('T')[0];

    // Get Assets
    const assetsResult = await db.query(
      `SELECT a.account_code, a.name, a.sub_type, 
              COALESCE(SUM(t.debit - t.credit), 0) + a.balance as balance
       FROM accounts a
       LEFT JOIN transactions t ON a.id = t.account_id AND t.transaction_date <= $1
       WHERE a.type = 'Asset' AND a.is_active = true
       GROUP BY a.id, a.account_code, a.name, a.sub_type
       ORDER BY a.account_code`,
      [date]
    );

    // Get Liabilities
    const liabilitiesResult = await db.query(
      `SELECT a.account_code, a.name, a.sub_type, 
              COALESCE(SUM(t.credit - t.debit), 0) + a.balance as balance
       FROM accounts a
       LEFT JOIN transactions t ON a.id = t.account_id AND t.transaction_date <= $1
       WHERE a.type = 'Liability' AND a.is_active = true
       GROUP BY a.id, a.account_code, a.name, a.sub_type
       ORDER BY a.account_code`,
      [date]
    );

    // Get Equity
    const equityResult = await db.query(
      `SELECT a.account_code, a.name, a.sub_type, 
              COALESCE(SUM(t.credit - t.debit), 0) + a.balance as balance
       FROM accounts a
       LEFT JOIN transactions t ON a.id = t.account_id AND t.transaction_date <= $1
       WHERE a.type = 'Equity' AND a.is_active = true
       GROUP BY a.id, a.account_code, a.name, a.sub_type
       ORDER BY a.account_code`,
      [date]
    );

    const totalAssets = assetsResult.rows.reduce((sum, a) => sum + parseFloat(a.balance || 0), 0);
    const totalLiabilities = liabilitiesResult.rows.reduce((sum, l) => sum + parseFloat(l.balance || 0), 0);
    const totalEquity = equityResult.rows.reduce((sum, e) => sum + parseFloat(e.balance || 0), 0);

    res.json({
      asOfDate: date,
      assets: assetsResult.rows,
      liabilities: liabilitiesResult.rows,
      equity: equityResult.rows,
      totals: {
        totalAssets,
        totalLiabilities,
        totalEquity,
        totalLiabilitiesAndEquity: totalLiabilities + totalEquity
      }
    });
  } catch (error) {
    console.error('Get balance sheet error:', error);
    res.status(500).json({ message: 'Error generating balance sheet', error: error.message });
  }
};

// Get Profit & Loss Statement
exports.getProfitLoss = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate || new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0];
    const end = endDate || new Date().toISOString().split('T')[0];

    // Get Revenue
    const revenueResult = await db.query(
      `SELECT a.account_code, a.name, 
              COALESCE(SUM(t.credit - t.debit), 0) as amount
       FROM accounts a
       LEFT JOIN transactions t ON a.id = t.account_id 
            AND t.transaction_date BETWEEN $1 AND $2
       WHERE a.type = 'Revenue' AND a.is_active = true
       GROUP BY a.id, a.account_code, a.name
       HAVING COALESCE(SUM(t.credit - t.debit), 0) != 0
       ORDER BY a.account_code`,
      [start, end]
    );

    // Get Expenses
    const expensesResult = await db.query(
      `SELECT a.account_code, a.name, 
              COALESCE(SUM(t.debit - t.credit), 0) as amount
       FROM accounts a
       LEFT JOIN transactions t ON a.id = t.account_id 
            AND t.transaction_date BETWEEN $1 AND $2
       WHERE a.type = 'Expense' AND a.is_active = true
       GROUP BY a.id, a.account_code, a.name
       HAVING COALESCE(SUM(t.debit - t.credit), 0) != 0
       ORDER BY a.account_code`,
      [start, end]
    );

    const totalRevenue = revenueResult.rows.reduce((sum, r) => sum + parseFloat(r.amount || 0), 0);
    const totalExpenses = expensesResult.rows.reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
    const netIncome = totalRevenue - totalExpenses;

    res.json({
      period: { startDate: start, endDate: end },
      revenue: revenueResult.rows,
      expenses: expensesResult.rows,
      totals: {
        totalRevenue,
        totalExpenses,
        netIncome
      }
    });
  } catch (error) {
    console.error('Get P&L error:', error);
    res.status(500).json({ message: 'Error generating P&L statement', error: error.message });
  }
};

// Get Cash Flow Statement
exports.getCashFlow = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const start = startDate || new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0];
    const end = endDate || new Date().toISOString().split('T')[0];

    // Cash from operations (simplified)
    const operationsResult = await db.query(
      `SELECT 
        COALESCE(SUM(CASE WHEN a.type = 'Revenue' THEN t.credit - t.debit ELSE 0 END), 0) as cash_from_revenue,
        COALESCE(SUM(CASE WHEN a.type = 'Expense' THEN t.debit - t.credit ELSE 0 END), 0) as cash_for_expenses
       FROM transactions t
       JOIN accounts a ON t.account_id = a.id
       WHERE t.transaction_date BETWEEN $1 AND $2`,
      [start, end]
    );

    // Cash from investing (equipment purchases, etc.)
    const investingResult = await db.query(
      `SELECT COALESCE(SUM(t.debit - t.credit), 0) as amount
       FROM transactions t
       JOIN accounts a ON t.account_id = a.id
       WHERE a.sub_type = 'Fixed Asset' 
       AND t.transaction_date BETWEEN $1 AND $2`,
      [start, end]
    );

    // Cash from financing
    const financingResult = await db.query(
      `SELECT COALESCE(SUM(t.credit - t.debit), 0) as amount
       FROM transactions t
       JOIN accounts a ON t.account_id = a.id
       WHERE a.type IN ('Liability', 'Equity') 
       AND a.sub_type IN ('Long-term Liability', 'Capital')
       AND t.transaction_date BETWEEN $1 AND $2`,
      [start, end]
    );

    const ops = operationsResult.rows[0];
    const cashFromOperations = parseFloat(ops.cash_from_revenue) - parseFloat(ops.cash_for_expenses);
    const cashFromInvesting = -parseFloat(investingResult.rows[0].amount);
    const cashFromFinancing = parseFloat(financingResult.rows[0].amount);
    const netCashChange = cashFromOperations + cashFromInvesting + cashFromFinancing;

    res.json({
      period: { startDate: start, endDate: end },
      operatingActivities: {
        cashFromRevenue: parseFloat(ops.cash_from_revenue),
        cashForExpenses: parseFloat(ops.cash_for_expenses),
        netCashFromOperations: cashFromOperations
      },
      investingActivities: {
        netCashFromInvesting: cashFromInvesting
      },
      financingActivities: {
        netCashFromFinancing: cashFromFinancing
      },
      netCashChange,
      summary: {
        cashFromOperations,
        cashFromInvesting,
        cashFromFinancing,
        netChange: netCashChange
      }
    });
  } catch (error) {
    console.error('Get cash flow error:', error);
    res.status(500).json({ message: 'Error generating cash flow statement', error: error.message });
  }
};
