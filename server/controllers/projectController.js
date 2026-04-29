const db = require('../config/db');

// ============================================
// PROJECTS CRUD
// ============================================

// Get all projects
exports.getProjects = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, managerId, search } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (status) {
      whereClause += ` AND p.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    if (managerId) {
      whereClause += ` AND p.manager_id = $${paramIndex}`;
      params.push(managerId);
      paramIndex++;
    }

    if (search) {
      whereClause += ` AND (p.name ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    // Get total count
    const countResult = await db.query(
      `SELECT COUNT(*) FROM projects p ${whereClause}`,
      params
    );

    // Get projects
    const result = await db.query(
      `SELECT p.*, 
              c.name as customer_name,
              u.first_name || ' ' || u.last_name as manager_name
       FROM projects p
       LEFT JOIN customers c ON p.customer_id = c.id
       LEFT JOIN users u ON p.manager_id = u.id
       ${whereClause}
       ORDER BY p.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset]
    );

    res.json({
      projects: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(countResult.rows[0].count / limit)
      }
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ message: 'Error fetching projects', error: error.message });
  }
};

// Get project by ID
exports.getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT p.*, 
              c.name as customer_name,
              u.first_name || ' ' || u.last_name as manager_name
       FROM projects p
       LEFT JOIN customers c ON p.customer_id = c.id
       LEFT JOIN users u ON p.manager_id = u.id
       WHERE p.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Get project invoices summary
    const invoicesResult = await db.query(
      `SELECT 
        COUNT(*) as total_invoices,
        SUM(total_amount) as total_invoiced,
        SUM(paid_amount) as total_collected
       FROM invoices WHERE project_id = $1`,
      [id]
    );

    // Get recent progress entries
    const progressResult = await db.query(
      `SELECT pp.*, u.first_name || ' ' || u.last_name as reported_by_name
       FROM project_progress pp
       LEFT JOIN users u ON pp.reported_by = u.id
       WHERE pp.project_id = $1
       ORDER BY pp.date DESC
       LIMIT 5`,
      [id]
    );

    // Get latest risk score
    const riskResult = await db.query(
      `SELECT risk_score, risk_level, factors, calculated_at
       FROM risk_logs WHERE project_id = $1
       ORDER BY calculated_at DESC LIMIT 1`,
      [id]
    );

    res.json({
      ...result.rows[0],
      invoices: invoicesResult.rows[0],
      recentProgress: progressResult.rows,
      riskAssessment: riskResult.rows[0] || null
    });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ message: 'Error fetching project', error: error.message });
  }
};

// Create project
exports.createProject = async (req, res) => {
  try {
    const { 
      name, description, customerId, managerId, budget, 
      priority, startDate, endDate 
    } = req.body;

    const result = await db.query(
      `INSERT INTO projects (name, description, customer_id, manager_id, budget, 
                              priority, start_date, end_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [name, description, customerId, managerId || req.user.id, budget, 
       priority || 'Medium', startDate, endDate]
    );

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, 'CREATE', 'Project', result.rows[0].id, JSON.stringify(req.body), req.ip]
    );

    res.status(201).json({
      message: 'Project created successfully',
      project: result.rows[0]
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ message: 'Error creating project', error: error.message });
  }
};

// Update project
exports.updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      name, description, customerId, managerId, budget, spent,
      status, priority, startDate, endDate, actualEndDate, progressPercent 
    } = req.body;

    // Get old values for audit
    const oldResult = await db.query('SELECT * FROM projects WHERE id = $1', [id]);
    if (oldResult.rows.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const result = await db.query(
      `UPDATE projects 
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           customer_id = COALESCE($3, customer_id),
           manager_id = COALESCE($4, manager_id),
           budget = COALESCE($5, budget),
           spent = COALESCE($6, spent),
           status = COALESCE($7, status),
           priority = COALESCE($8, priority),
           start_date = COALESCE($9, start_date),
           end_date = COALESCE($10, end_date),
           actual_end_date = $11,
           progress_percent = COALESCE($12, progress_percent),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $13
       RETURNING *`,
      [name, description, customerId, managerId, budget, spent,
       status, priority, startDate, endDate, actualEndDate, progressPercent, id]
    );

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_values, new_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [req.user.id, 'UPDATE', 'Project', id, JSON.stringify(oldResult.rows[0]), JSON.stringify(req.body), req.ip]
    );

    res.json({
      message: 'Project updated successfully',
      project: result.rows[0]
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ message: 'Error updating project', error: error.message });
  }
};

// Delete project
exports.deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    // Check for related invoices
    const invoiceCheck = await db.query(
      'SELECT id FROM invoices WHERE project_id = $1 LIMIT 1',
      [id]
    );

    if (invoiceCheck.rows.length > 0) {
      return res.status(400).json({ message: 'Cannot delete project with associated invoices' });
    }

    const result = await db.query(
      'DELETE FROM projects WHERE id = $1 RETURNING id, name',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, 'DELETE', 'Project', id, JSON.stringify(result.rows[0]), req.ip]
    );

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ message: 'Error deleting project', error: error.message });
  }
};

// ============================================
// PROJECT PROGRESS
// ============================================

// Get project progress history
exports.getProjectProgress = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT pp.*, u.first_name || ' ' || u.last_name as reported_by_name
       FROM project_progress pp
       LEFT JOIN users u ON pp.reported_by = u.id
       WHERE pp.project_id = $1
       ORDER BY pp.date DESC`,
      [id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get project progress error:', error);
    res.status(500).json({ message: 'Error fetching project progress', error: error.message });
  }
};

// Add progress entry
exports.addProjectProgress = async (req, res) => {
  const client = await db.getClient();

  try {
    const { id } = req.params;
    const { date, plannedProgress, actualProgress, plannedSpend, actualSpend, notes } = req.body;

    await client.query('BEGIN');

    // Add progress entry
    const progressResult = await client.query(
      `INSERT INTO project_progress (project_id, date, planned_progress, actual_progress, 
                                      planned_spend, actual_spend, notes, reported_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [id, date, plannedProgress, actualProgress, plannedSpend, actualSpend, notes, req.user.id]
    );

    // Update project
    await client.query(
      `UPDATE projects 
       SET progress_percent = $1, spent = spent + $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3`,
      [actualProgress, actualSpend || 0, id]
    );

    await client.query('COMMIT');

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, 'CREATE', 'ProjectProgress', progressResult.rows[0].id, JSON.stringify(req.body), req.ip]
    );

    res.status(201).json({
      message: 'Progress entry added successfully',
      progress: progressResult.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Add progress error:', error);
    res.status(500).json({ message: 'Error adding progress entry', error: error.message });
  } finally {
    client.release();
  }
};

// ============================================
// PROJECT SUMMARY
// ============================================

// Get project budget summary
exports.getProjectBudgetSummary = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT 
        p.id,
        p.name,
        p.budget,
        p.spent,
        (p.budget - p.spent) as remaining,
        ROUND((p.spent / NULLIF(p.budget, 0)) * 100, 2) as spent_percent,
        p.progress_percent,
        p.status,
        p.priority,
        CASE 
          WHEN p.spent > p.budget THEN 'Over Budget'
          WHEN p.spent > p.budget * 0.9 THEN 'Near Budget'
          ELSE 'Within Budget'
        END as budget_status
       FROM projects p
       WHERE p.status = 'Active'
       ORDER BY spent_percent DESC`
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get budget summary error:', error);
    res.status(500).json({ message: 'Error fetching budget summary', error: error.message });
  }
};
