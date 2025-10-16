const { query } = require('../config/database');
const { AppError } = require('../middlewares/errorHandler');

class User {
  // Create a new user
  static async create({ name, email }) {
    try {
      const result = await query(
        'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *',
        [name, email]
      );
      return result.rows[0];
    } catch (error) {
      if (error.code === '23505') {
        throw new AppError('Email already exists', 409);
      }
      throw error;
    }
  }

  // Find user by ID
  static async findById(id) {
    const result = await query(
      'SELECT id, name, email, created_at, updated_at FROM users WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      throw new AppError('User not found', 404);
    }
    
    return result.rows[0];
  }

  // Find user by email
  static async findByEmail(email) {
    const result = await query(
      'SELECT id, name, email, created_at, updated_at FROM users WHERE email = $1',
      [email]
    );
    
    return result.rows[0] || null;
  }

  // Get all users
  static async findAll() {
    const result = await query(
      'SELECT id, name, email, created_at, updated_at FROM users ORDER BY created_at DESC'
    );
    
    return result.rows;
  }

  // Get user's registered events
  static async getUserEvents(userId) {
    const result = await query(
      `SELECT 
        e.id,
        e.title,
        e.date,
        e.location,
        e.capacity,
        r.registered_at,
        (SELECT COUNT(*) FROM registrations WHERE event_id = e.id) AS registered_count
      FROM events e
      INNER JOIN registrations r ON e.id = r.event_id
      WHERE r.user_id = $1
      ORDER BY e.date ASC`,
      [userId]
    );
    
    return result.rows;
  }

  // Update user
  static async update(id, { name, email }) {
    const updates = [];
    const values = [];
    let paramCount = 1;

    if (name !== undefined) {
      updates.push(`name = $${paramCount}`);
      values.push(name);
      paramCount++;
    }

    if (email !== undefined) {
      updates.push(`email = $${paramCount}`);
      values.push(email);
      paramCount++;
    }

    if (updates.length === 0) {
      throw new AppError('No fields to update', 400);
    }

    values.push(id);
    const result = await query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      throw new AppError('User not found', 404);
    }

    return result.rows[0];
  }

  // Delete user
  static async delete(id) {
    const result = await query(
      'DELETE FROM users WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      throw new AppError('User not found', 404);
    }

    return { id: result.rows[0].id };
  }

  // Check if user exists
  static async exists(id) {
    const result = await query(
      'SELECT EXISTS(SELECT 1 FROM users WHERE id = $1)',
      [id]
    );
    return result.rows[0].exists;
  }
}

module.exports = User;
