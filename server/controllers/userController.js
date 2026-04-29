const bcrypt = require('bcryptjs');
const db = require('../config/db');

// Get all users
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', role = '' } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    if (search) {
      whereClause += ` AND (u.username ILIKE $${paramIndex} OR u.email ILIKE $${paramIndex} OR u.first_name ILIKE $${paramIndex} OR u.last_name ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (role) {
      whereClause += ` AND r.name = $${paramIndex}`;
      params.push(role);
      paramIndex++;
    }

    // Get total count
    const countResult = await db.query(
      `SELECT COUNT(*) FROM users u LEFT JOIN roles r ON u.role_id = r.id ${whereClause}`,
      params
    );

    // Get users
    const result = await db.query(
      `SELECT u.id, u.username, u.email, u.first_name, u.last_name, 
              u.role_id, r.name as role_name, u.is_active, u.last_login, u.created_at
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.id
       ${whereClause}
       ORDER BY u.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset]
    );

    res.json({
      users: result.rows,
      pagination: {
        total: parseInt(countResult.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(countResult.rows[0].count / limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

// Get user by ID
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT u.id, u.username, u.email, u.first_name, u.last_name, 
              u.role_id, r.name as role_name, u.is_active, u.last_login, u.created_at
       FROM users u
       LEFT JOIN roles r ON u.role_id = r.id
       WHERE u.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get user permissions
    const permResult = await db.query(
      `SELECT p.id, p.name, p.module
       FROM user_permissions up
       JOIN permissions p ON up.permission_id = p.id
       WHERE up.user_id = $1`,
      [id]
    );

    res.json({
      ...result.rows[0],
      permissions: permResult.rows
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Error fetching user', error: error.message });
  }
};

// Update user
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, email, firstName, lastName, isActive } = req.body;

    // Check if email/username already exists for another user
    const existingUser = await db.query(
      'SELECT id FROM users WHERE (email = $1 OR username = $2) AND id != $3',
      [email, username, id]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ message: 'Email or username already in use' });
    }

    const result = await db.query(
      `UPDATE users 
       SET username = $1, email = $2, first_name = $3, last_name = $4, 
           is_active = $5, updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING id, username, email, first_name, last_name, is_active`,
      [username, email, firstName, lastName, isActive, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, 'UPDATE', 'User', id, JSON.stringify(req.body), req.ip]
    );

    res.json({
      message: 'User updated successfully',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
};

// Delete user
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent self-deletion
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    const result = await db.query(
      'DELETE FROM users WHERE id = $1 RETURNING id, username',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, 'DELETE', 'User', id, JSON.stringify(result.rows[0]), req.ip]
    );

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
};

// Assign role to user
exports.assignRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { roleId } = req.body;

    // Verify role exists
    const roleResult = await db.query('SELECT id, name FROM roles WHERE id = $1', [roleId]);
    
    if (roleResult.rows.length === 0) {
      return res.status(400).json({ message: 'Invalid role ID' });
    }

    const result = await db.query(
      `UPDATE users SET role_id = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 RETURNING id, username, role_id`,
      [roleId, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Log audit
    await db.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [req.user.id, 'UPDATE', 'User', id, JSON.stringify({ role: roleResult.rows[0].name }), req.ip]
    );

    res.json({
      message: 'Role assigned successfully',
      user: {
        ...result.rows[0],
        role_name: roleResult.rows[0].name
      }
    });
  } catch (error) {
    console.error('Assign role error:', error);
    res.status(500).json({ message: 'Error assigning role', error: error.message });
  }
};

// Get all roles
exports.getRoles = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, name, description FROM roles ORDER BY id'
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get roles error:', error);
    res.status(500).json({ message: 'Error fetching roles', error: error.message });
  }
};

// Get all permissions
exports.getPermissions = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, name, description, module FROM permissions ORDER BY module, name'
    );

    // Group by module
    const grouped = result.rows.reduce((acc, perm) => {
      if (!acc[perm.module]) {
        acc[perm.module] = [];
      }
      acc[perm.module].push(perm);
      return acc;
    }, {});

    res.json(grouped);
  } catch (error) {
    console.error('Get permissions error:', error);
    res.status(500).json({ message: 'Error fetching permissions', error: error.message });
  }
};

// Assign permissions to user
exports.assignPermissions = async (req, res) => {
  try {
    const { id } = req.params;
    const { permissionIds } = req.body;

    const client = await db.getClient();

    try {
      await client.query('BEGIN');

      // Remove existing permissions
      await client.query('DELETE FROM user_permissions WHERE user_id = $1', [id]);

      // Add new permissions
      if (permissionIds && permissionIds.length > 0) {
        const values = permissionIds.map((permId, index) => 
          `($1, $${index + 2})`
        ).join(', ');

        await client.query(
          `INSERT INTO user_permissions (user_id, permission_id) VALUES ${values}`,
          [id, ...permissionIds]
        );
      }

      await client.query('COMMIT');

      // Log audit
      await db.query(
        `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values, ip_address)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [req.user.id, 'UPDATE', 'User', id, JSON.stringify({ permissions: permissionIds }), req.ip]
      );

      res.json({ message: 'Permissions assigned successfully' });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Assign permissions error:', error);
    res.status(500).json({ message: 'Error assigning permissions', error: error.message });
  }
};
