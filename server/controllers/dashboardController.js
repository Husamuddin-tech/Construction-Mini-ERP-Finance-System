const db = require('../config/db');

// Get Dashboard KPIs
exports.getKPIs = async (req, res) => {
  try {
    // Get project stats
    const projectStats = await db.query(
      `SELECT 
        COUNT(*) as total_projects,
        COUNT(*) FILTER (WHERE status = 'Active') as active_projects,
        COUNT(*) FILTER (WHERE status = 'Completed') as completed_projects,
        COALESCE(SUM(budget), 0) as total_budget,
        COALESCE(SUM(spent), 0) as total_spent,
        COALESCE(AVG(progress_percent), 0) as avg_progress
       FROM projects`
    );

    // Get invoice stats
    const invoiceStats = await db.query(
      `SELECT 
        COUNT(*) FILTER (WHERE type = 'Receivable') as total_receivables,
        COUNT(*) FILTER (WHERE type = 'Payable') as total_payables,
        COALESCE(SUM(total_amount) FILTER (WHERE type = 'Receivable'), 0) as total_receivable_amount,
        COALESCE(SUM(total_amount) FILTER (WHERE type = 'Payable'), 0) as total_payable_amount,
        COALESCE(SUM(paid_amount) FILTER (WHERE type = 'Receivable'), 0) as collected_amount,
        COALESCE(SUM(paid_amount) FILTER (WHERE type = 'Payable'), 0) as paid_amount,
        COUNT(*) FILTER (WHERE status = 'Overdue') as overdue_count
       FROM invoices`
    );

    // Get cash balance (simplified)
    const cashBalance = await db.query(
      `SELECT COALESCE(balance, 0) as balance 
       FROM accounts WHERE account_code = '1110'`
    );

    // Get this month's revenue
    const monthlyRevenue = await db.query(
      `SELECT COALESCE(SUM(amount), 0) as revenue
       FROM payments p
       JOIN invoices i ON p.invoice_id = i.id
       WHERE i.type = 'Receivable' 
       AND p.payment_date >= DATE_TRUNC('month', CURRENT_DATE)`
    );

    // Get this month's expenses
    const monthlyExpenses = await db.query(
      `SELECT COALESCE(SUM(amount), 0) as expenses
       FROM payments p
       JOIN invoices i ON p.invoice_id = i.id
       WHERE i.type = 'Payable' 
       AND p.payment_date >= DATE_TRUNC('month', CURRENT_DATE)`
    );

    const project = projectStats.rows[0];
    const invoice = invoiceStats.rows[0];

    res.json({
      projects: {
        total: parseInt(project.total_projects),
        active: parseInt(project.active_projects),
        completed: parseInt(project.completed_projects),
        totalBudget: parseFloat(project.total_budget),
        totalSpent: parseFloat(project.total_spent),
        avgProgress: parseFloat(project.avg_progress).toFixed(1)
      },
      invoices: {
        receivables: {
          count: parseInt(invoice.total_receivables),
          total: parseFloat(invoice.total_receivable_amount),
          collected: parseFloat(invoice.collected_amount),
          outstanding: parseFloat(invoice.total_receivable_amount) - parseFloat(invoice.collected_amount)
        },
        payables: {
          count: parseInt(invoice.total_payables),
          total: parseFloat(invoice.total_payable_amount),
          paid: parseFloat(invoice.paid_amount),
          outstanding: parseFloat(invoice.total_payable_amount) - parseFloat(invoice.paid_amount)
        },
        overdue: parseInt(invoice.overdue_count)
      },
      cashPosition: {
        balance: parseFloat(cashBalance.rows[0]?.balance || 0),
        monthlyRevenue: parseFloat(monthlyRevenue.rows[0].revenue),
        monthlyExpenses: parseFloat(monthlyExpenses.rows[0].expenses)
      }
    });
  } catch (error) {
    console.error('Get KPIs error:', error);
    res.status(500).json({ message: 'Error fetching KPIs', error: error.message });
  }
};

// Get Dashboard Alerts
exports.getAlerts = async (req, res) => {
  try {
    const alerts = [];

    // Check for overdue invoices
    const overdueResult = await db.query(
      `SELECT invoice_number, type, total_amount, due_date,
              CASE WHEN type = 'Receivable' THEN c.name ELSE v.name END as party_name
       FROM invoices i
       LEFT JOIN customers c ON i.customer_id = c.id
       LEFT JOIN vendors v ON i.vendor_id = v.id
       WHERE i.status = 'Overdue'
       ORDER BY i.due_date
       LIMIT 5`
    );

    overdueResult.rows.forEach(inv => {
      alerts.push({
        type: 'warning',
        category: 'Finance',
        title: `Overdue Invoice: ${inv.invoice_number}`,
        message: `${inv.type === 'Receivable' ? 'Payment from' : 'Payment to'} ${inv.party_name} - $${parseFloat(inv.total_amount).toLocaleString()}`,
        date: inv.due_date
      });
    });

    // Check for projects at risk (budget overrun)
    const riskResult = await db.query(
      `SELECT id, name, budget, spent, progress_percent
       FROM projects
       WHERE status = 'Active' 
       AND (spent / NULLIF(budget, 0) * 100) > progress_percent + 15
       LIMIT 5`
    );

    riskResult.rows.forEach(proj => {
      const spentPercent = (parseFloat(proj.spent) / parseFloat(proj.budget) * 100).toFixed(1);
      alerts.push({
        type: 'danger',
        category: 'Project',
        title: `Budget Alert: ${proj.name}`,
        message: `Spent ${spentPercent}% of budget but only ${proj.progress_percent}% complete`,
        projectId: proj.id
      });
    });

    // Check for projects nearing deadline
    const deadlineResult = await db.query(
      `SELECT id, name, end_date, progress_percent
       FROM projects
       WHERE status = 'Active' 
       AND end_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '30 days'
       AND progress_percent < 90
       LIMIT 5`
    );

    deadlineResult.rows.forEach(proj => {
      const daysLeft = Math.ceil((new Date(proj.end_date) - new Date()) / (1000 * 60 * 60 * 24));
      alerts.push({
        type: 'warning',
        category: 'Project',
        title: `Deadline Approaching: ${proj.name}`,
        message: `${daysLeft} days remaining, ${proj.progress_percent}% complete`,
        projectId: proj.id
      });
    });

    // Check for pending journal entries
    const pendingJournals = await db.query(
      `SELECT COUNT(*) as count FROM journal_entries WHERE status = 'Pending'`
    );

    if (parseInt(pendingJournals.rows[0].count) > 0) {
      alerts.push({
        type: 'info',
        category: 'Finance',
        title: 'Pending Approvals',
        message: `${pendingJournals.rows[0].count} journal entries awaiting approval`
      });
    }

    // Sort alerts by type severity
    const typeOrder = { danger: 0, warning: 1, info: 2 };
    alerts.sort((a, b) => typeOrder[a.type] - typeOrder[b.type]);

    res.json(alerts);
  } catch (error) {
    console.error('Get alerts error:', error);
    res.status(500).json({ message: 'Error fetching alerts', error: error.message });
  }
};

// Get Cash Flow Trend (for chart)
exports.getCashFlowTrend = async (req, res) => {
  try {
    const { months = 6 } = req.query;

    const result = await db.query(
      `SELECT 
        DATE_TRUNC('month', p.payment_date) as month,
        SUM(CASE WHEN i.type = 'Receivable' THEN p.amount ELSE 0 END) as inflow,
        SUM(CASE WHEN i.type = 'Payable' THEN p.amount ELSE 0 END) as outflow
       FROM payments p
       JOIN invoices i ON p.invoice_id = i.id
       WHERE p.payment_date >= DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '${parseInt(months)} months'
       GROUP BY DATE_TRUNC('month', p.payment_date)
       ORDER BY month`
    );

    const data = result.rows.map(row => ({
      month: new Date(row.month).toLocaleString('default', { month: 'short', year: 'numeric' }),
      inflow: parseFloat(row.inflow),
      outflow: parseFloat(row.outflow),
      netFlow: parseFloat(row.inflow) - parseFloat(row.outflow)
    }));

    res.json(data);
  } catch (error) {
    console.error('Get cash flow trend error:', error);
    res.status(500).json({ message: 'Error fetching cash flow trend', error: error.message });
  }
};

// Get Budget vs Actual (for chart)
exports.getBudgetVsActual = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT 
        name,
        budget,
        spent as actual,
        progress_percent
       FROM projects
       WHERE status = 'Active'
       ORDER BY budget DESC
       LIMIT 10`
    );

    res.json(result.rows.map(row => ({
      name: row.name,
      budget: parseFloat(row.budget),
      actual: parseFloat(row.actual),
      progress: row.progress_percent,
      variance: parseFloat(row.budget) - parseFloat(row.actual)
    })));
  } catch (error) {
    console.error('Get budget vs actual error:', error);
    res.status(500).json({ message: 'Error fetching budget data', error: error.message });
  }
};

// Get Receivables/Payables Summary
exports.getARAPSummary = async (req, res) => {
  try {
    // Accounts Receivable Aging
    const arAging = await db.query(
      `SELECT 
        CASE 
          WHEN CURRENT_DATE - due_date <= 0 THEN 'Current'
          WHEN CURRENT_DATE - due_date <= 30 THEN '1-30 Days'
          WHEN CURRENT_DATE - due_date <= 60 THEN '31-60 Days'
          WHEN CURRENT_DATE - due_date <= 90 THEN '61-90 Days'
          ELSE '90+ Days'
        END as aging_bucket,
        COUNT(*) as count,
        SUM(total_amount - paid_amount) as amount
       FROM invoices
       WHERE type = 'Receivable' AND status NOT IN ('Paid', 'Cancelled')
       GROUP BY aging_bucket
       ORDER BY 
        CASE aging_bucket
          WHEN 'Current' THEN 1
          WHEN '1-30 Days' THEN 2
          WHEN '31-60 Days' THEN 3
          WHEN '61-90 Days' THEN 4
          ELSE 5
        END`
    );

    // Accounts Payable Aging
    const apAging = await db.query(
      `SELECT 
        CASE 
          WHEN CURRENT_DATE - due_date <= 0 THEN 'Current'
          WHEN CURRENT_DATE - due_date <= 30 THEN '1-30 Days'
          WHEN CURRENT_DATE - due_date <= 60 THEN '31-60 Days'
          WHEN CURRENT_DATE - due_date <= 90 THEN '61-90 Days'
          ELSE '90+ Days'
        END as aging_bucket,
        COUNT(*) as count,
        SUM(total_amount - paid_amount) as amount
       FROM invoices
       WHERE type = 'Payable' AND status NOT IN ('Paid', 'Cancelled')
       GROUP BY aging_bucket
       ORDER BY 
        CASE aging_bucket
          WHEN 'Current' THEN 1
          WHEN '1-30 Days' THEN 2
          WHEN '31-60 Days' THEN 3
          WHEN '61-90 Days' THEN 4
          ELSE 5
        END`
    );

    res.json({
      receivables: arAging.rows.map(r => ({
        bucket: r.aging_bucket,
        count: parseInt(r.count),
        amount: parseFloat(r.amount)
      })),
      payables: apAging.rows.map(r => ({
        bucket: r.aging_bucket,
        count: parseInt(r.count),
        amount: parseFloat(r.amount)
      }))
    });
  } catch (error) {
    console.error('Get AR/AP summary error:', error);
    res.status(500).json({ message: 'Error fetching AR/AP summary', error: error.message });
  }
};

// Get Recent Activity
exports.getRecentActivity = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const result = await db.query(
      `SELECT 
        al.id,
        al.action,
        al.entity_type,
        al.entity_id,
        al.created_at,
        u.first_name || ' ' || u.last_name as user_name
       FROM audit_logs al
       LEFT JOIN users u ON al.user_id = u.id
       ORDER BY al.created_at DESC
       LIMIT $1`,
      [parseInt(limit)]
    );

    res.json(result.rows.map(row => ({
      id: row.id,
      action: row.action,
      entityType: row.entity_type,
      entityId: row.entity_id,
      user: row.user_name,
      timestamp: row.created_at
    })));
  } catch (error) {
    console.error('Get recent activity error:', error);
    res.status(500).json({ message: 'Error fetching recent activity', error: error.message });
  }
};
