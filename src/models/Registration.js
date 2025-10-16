const { query, getClient } = require('../config/database');
const { AppError } = require('../middlewares/errorHandler');

class Registration {
  // Register user for event (with transaction for concurrency)
  static async create(userId, eventId) {
    const client = await getClient();
    
    try {
      await client.query('BEGIN');
      
      // Lock the event row to prevent race conditions
      const eventResult = await client.query(
        'SELECT id, capacity FROM events WHERE id = $1 FOR UPDATE',
        [eventId]
      );
      
      if (eventResult.rows.length === 0) {
        throw new AppError('Event not found', 404);
      }
      
      // Check if user exists
      const userResult = await client.query(
        'SELECT id FROM users WHERE id = $1',
        [userId]
      );
      
      if (userResult.rows.length === 0) {
        throw new AppError('User not found', 404);
      }
      
      // Check if already registered
      const existingReg = await client.query(
        'SELECT id FROM registrations WHERE user_id = $1 AND event_id = $2',
        [userId, eventId]
      );
      
      if (existingReg.rows.length > 0) {
        throw new AppError('User already registered for this event', 409);
      }
      
      // Check current registration count
      const countResult = await client.query(
        'SELECT COUNT(*) FROM registrations WHERE event_id = $1',
        [eventId]
      );
      
      const currentCount = parseInt(countResult.rows[0].count);
      const capacity = eventResult.rows[0].capacity;
      
      if (currentCount >= capacity) {
        throw new AppError('Event is at full capacity', 400);
      }
      
      // Create registration
      const result = await client.query(
        'INSERT INTO registrations (user_id, event_id) VALUES ($1, $2) RETURNING *',
        [userId, eventId]
      );
      
      await client.query('COMMIT');
      
      return {
        ...result.rows[0],
        available_spots: capacity - currentCount - 1,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Cancel registration
  static async delete(userId, eventId) {
    const result = await query(
      'DELETE FROM registrations WHERE user_id = $1 AND event_id = $2 RETURNING *',
      [userId, eventId]
    );
    
    if (result.rows.length === 0) {
      throw new AppError('Registration not found', 404);
    }
    
    return result.rows[0];
  }

  // Check if user is registered for event
  static async exists(userId, eventId) {
    const result = await query(
      'SELECT EXISTS(SELECT 1 FROM registrations WHERE user_id = $1 AND event_id = $2)',
      [userId, eventId]
    );
    return result.rows[0].exists;
  }

  // Get all registrations for an event
  static async findByEvent(eventId) {
    const result = await query(
      `SELECT 
        r.id,
        r.user_id,
        r.event_id,
        r.registered_at,
        u.name AS user_name,
        u.email AS user_email
      FROM registrations r
      INNER JOIN users u ON r.user_id = u.id
      WHERE r.event_id = $1
      ORDER BY r.registered_at ASC`,
      [eventId]
    );
    
    return result.rows;
  }

  // Get all registrations for a user
  static async findByUser(userId) {
    const result = await query(
      `SELECT 
        r.id,
        r.user_id,
        r.event_id,
        r.registered_at,
        e.title AS event_title,
        e.date AS event_date,
        e.location AS event_location
      FROM registrations r
      INNER JOIN events e ON r.event_id = e.id
      WHERE r.user_id = $1
      ORDER BY e.date ASC`,
      [userId]
    );
    
    return result.rows;
  }
}

module.exports = Registration;
