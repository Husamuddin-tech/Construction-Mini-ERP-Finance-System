const db = require('../config/db');

// Get Audit Logs
exports.getAuditLogs = async (req, res) => {
  try {
    const { page = 1, limit = 20, userId, action, entityType, startDate, endDate } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (userId) {
      whereClause += ` AND al.user_id = $${paramIndex}`;
      params.push(userId);
      paramIndex++;
    }

    if (action) {
      whereClause += ` AND al.action = $${paramIndex}`;
      params.push(action);
      paramIndex++;
    }

    if (entityType) {
      whereClause += ` AND al.entity_type = $${paramIndex}`;
      params.push(entityType);
      paramIndex++;
    }

    if (startDate) {
      whereClause += ` AND al.created_at >= $${paramIndex}`;
      params.push(startDate);
      paramIndex++;
    }

    if (endDate) {
      whereClause += ` AND al.created_at <= $${paramIndex}`;
      params.push(endDate);
      paramIndex++;
    }

    // Get total count
    const countResult = await db.query(
      `SELECT COUNT(*) FROM audit_logs al ${whereClause}`,
      params
    );

    // Get logs
    const result = await db.query(
      `SELECT al.*, u.username, u.first_name, u.last_name
       FROM audit_logs al
       LEFT JOIN users u ON al.user_id = u.id
       ${whereClause}
       ORDER BY al.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset]
    );

    res.json({
      logs: result.rows.map(log => ({
        id: log.id,
        userId: log.user_id,
        userName: log.first_name ? `${log.first_name} ${log.last_name}` : log.username,
        action: log.action,
        entityType: log.entity_type,
        entityId: log.entity_id,
        oldValues: log.old_values,
        newValues: log.new_values,
        ipAddress: log.ip_address,
        timestamp: log.created_at
      })),
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(countResult.rows[0].count / limit)
      }
    });
  } catch (error) {
    console.error('Get audit logs error:', error);
    res.status(500).json({ message: 'Error fetching audit logs', error: error.message });
  }
};

// Get Integrations
exports.getIntegrations = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, name, type, is_active, last_sync, created_at FROM integrations ORDER BY name'
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get integrations error:', error);
    res.status(500).json({ message: 'Error fetching integrations', error: error.message });
  }
};

// Create Integration (mock)
exports.createIntegration = async (req, res) => {
  try {
    const { name, type, config } = req.body;

    const result = await db.query(
      `INSERT INTO integrations (name, type, config, is_active)
       VALUES ($1, $2, $3, false)
       RETURNING id, name, type, is_active, created_at`,
      [name, type, JSON.stringify(config)]
    );

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, 'CREATE', 'Integration', result.rows[0].id, JSON.stringify(req.body), req.ip]
    );

    res.status(201).json({
      message: 'Integration created successfully',
      integration: result.rows[0]
    });
  } catch (error) {
    console.error('Create integration error:', error);
    res.status(500).json({ message: 'Error creating integration', error: error.message });
  }
};

// Toggle Integration Status
exports.toggleIntegration = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `UPDATE integrations 
       SET is_active = NOT is_active, updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Integration not found' });
    }

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, 'UPDATE', 'Integration', id, JSON.stringify({ is_active: result.rows[0].is_active }), req.ip]
    );

    res.json({
      message: `Integration ${result.rows[0].is_active ? 'enabled' : 'disabled'}`,
      integration: result.rows[0]
    });
  } catch (error) {
    console.error('Toggle integration error:', error);
    res.status(500).json({ message: 'Error toggling integration', error: error.message });
  }
};

// Delete Integration
exports.deleteIntegration = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      'DELETE FROM integrations WHERE id = $1 RETURNING id, name',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Integration not found' });
    }

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, 'DELETE', 'Integration', id, JSON.stringify(result.rows[0]), req.ip]
    );

    res.json({ message: 'Integration deleted successfully' });
  } catch (error) {
    console.error('Delete integration error:', error);
    res.status(500).json({ message: 'Error deleting integration', error: error.message });
  }
};

// Get System Stats
exports.getSystemStats = async (req, res) => {
  try {
    // Get user stats
    const userStats = await db.query(
      `SELECT 
        COUNT(*) as total_users,
        COUNT(*) FILTER (WHERE is_active = true) as active_users,
        COUNT(*) FILTER (WHERE last_login >= CURRENT_DATE - INTERVAL '7 days') as recent_logins
       FROM users`
    );

    // Get data stats
    const dataStats = await db.query(
      `SELECT 
        (SELECT COUNT(*) FROM projects) as projects,
        (SELECT COUNT(*) FROM invoices) as invoices,
        (SELECT COUNT(*) FROM accounts) as accounts,
        (SELECT COUNT(*) FROM journal_entries) as journal_entries,
        (SELECT COUNT(*) FROM customers) as customers,
        (SELECT COUNT(*) FROM vendors) as vendors`
    );

    // Get audit log stats
    const auditStats = await db.query(
      `SELECT 
        COUNT(*) as total_logs,
        COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE) as today_logs,
        COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE - INTERVAL '7 days') as week_logs
       FROM audit_logs`
    );

    res.json({
      users: {
        total: parseInt(userStats.rows[0].total_users),
        active: parseInt(userStats.rows[0].active_users),
        recentLogins: parseInt(userStats.rows[0].recent_logins)
      },
      data: {
        projects: parseInt(dataStats.rows[0].projects),
        invoices: parseInt(dataStats.rows[0].invoices),
        accounts: parseInt(dataStats.rows[0].accounts),
        journalEntries: parseInt(dataStats.rows[0].journal_entries),
        customers: parseInt(dataStats.rows[0].customers),
        vendors: parseInt(dataStats.rows[0].vendors)
      },
      audit: {
        total: parseInt(auditStats.rows[0].total_logs),
        today: parseInt(auditStats.rows[0].today_logs),
        thisWeek: parseInt(auditStats.rows[0].week_logs)
      }
    });
  } catch (error) {
    console.error('Get system stats error:', error);
    res.status(500).json({ message: 'Error fetching system stats', error: error.message });
  }
};
