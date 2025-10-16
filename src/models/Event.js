const { query } = require('../config/database');
const { AppError } = require('../middlewares/errorHandler');

class Event {
  // Create a new event
  static async create({ title, date, location, capacity }) {
    const result = await query(
      'INSERT INTO events (title, date, location, capacity) VALUES ($1, $2, $3, $4) RETURNING *',
      [title, date, location, capacity]
    );
    
    return result.rows[0];
  }

  // Find event by ID with registered users
  static async findById(id) {
    const eventResult = await query(
      'SELECT * FROM events WHERE id = $1',
      [id]
    );
    
    if (eventResult.rows.length === 0) {
      throw new AppError('Event not found', 404);
    }
    
    const event = eventResult.rows[0];
    
    // Get registered users for this event
    const usersResult = await query(
      `SELECT 
        u.id,
        u.name,
        u.email,
        r.registered_at
      FROM users u
      INNER JOIN registrations r ON u.id = r.user_id
      WHERE r.event_id = $1
      ORDER BY r.registered_at ASC`,
      [id]
    );
    
    return {
      ...event,
      registrations: usersResult.rows,
      registered_count: usersResult.rows.length,
      available_spots: event.capacity - usersResult.rows.length,
    };
  }

  // Get all events
  static async findAll() {
    const result = await query(
      `SELECT 
        e.*,
        COUNT(r.id) AS registered_count,
        e.capacity - COUNT(r.id) AS available_spots
      FROM events e
      LEFT JOIN registrations r ON e.id = r.event_id
      GROUP BY e.id
      ORDER BY e.date ASC`
    );
    
    return result.rows;
  }

  // Get upcoming events (custom sorting algorithm)
  static async findUpcoming() {
    const now = new Date().toISOString();
    
    const result = await query(
      `SELECT 
        e.*,
        COUNT(r.id) AS registered_count,
        e.capacity - COUNT(r.id) AS available_spots,
        ROUND((COUNT(r.id)::NUMERIC / e.capacity) * 100, 2) AS fill_percentage
      FROM events e
      LEFT JOIN registrations r ON e.id = r.event_id
      WHERE e.date > $1
      GROUP BY e.id
      ORDER BY e.date ASC`,
      [now]
    );
    
    return result.rows;
  }

  // Get event statistics
  static async getStats(id) {
    const result = await query(
      `SELECT 
        event_id,
        title,
        date,
        location,
        capacity,
        registered_count,
        available_spots,
        fill_percentage
      FROM event_stats
      WHERE event_id = $1`,
      [id]
    );
    
    if (result.rows.length === 0) {
      throw new AppError('Event not found', 404);
    }
    
    return result.rows[0];
  }

  // Update event
  static async update(id, { title, date, location, capacity }) {
    const updates = [];
    const values = [];
    let paramCount = 1;

    if (title !== undefined) {
      updates.push(`title = $${paramCount}`);
      values.push(title);
      paramCount++;
    }

    if (date !== undefined) {
      updates.push(`date = $${paramCount}`);
      values.push(date);
      paramCount++;
    }

    if (location !== undefined) {
      updates.push(`location = $${paramCount}`);
      values.push(location);
      paramCount++;
    }

    if (capacity !== undefined) {
      updates.push(`capacity = $${paramCount}`);
      values.push(capacity);
      paramCount++;
    }

    if (updates.length === 0) {
      throw new AppError('No fields to update', 400);
    }

    values.push(id);
    const result = await query(
      `UPDATE events SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      throw new AppError('Event not found', 404);
    }

    return result.rows[0];
  }

  // Delete event
  static async delete(id) {
    const result = await query(
      'DELETE FROM events WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      throw new AppError('Event not found', 404);
    }

    return { id: result.rows[0].id };
  }

  // Check if event exists
  static async exists(id) {
    const result = await query(
      'SELECT EXISTS(SELECT 1 FROM events WHERE id = $1)',
      [id]
    );
    return result.rows[0].exists;
  }

  // Check if event is full
  static async isFull(id) {
    const result = await query(
      `SELECT 
        e.capacity,
        COUNT(r.id) AS registered_count
      FROM events e
      LEFT JOIN registrations r ON e.id = r.event_id
      WHERE e.id = $1
      GROUP BY e.id, e.capacity`,
      [id]
    );

    if (result.rows.length === 0) {
      throw new AppError('Event not found', 404);
    }

    const { capacity, registered_count } = result.rows[0];
    return parseInt(registered_count) >= capacity;
  }
}

module.exports = Event;
