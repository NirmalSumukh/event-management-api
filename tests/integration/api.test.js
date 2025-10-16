const request = require('supertest');
const app = require('../../src/app');
const { pool } = require('../../src/config/database');

describe('Event Management API - Integration Tests', () => {
  let testUser;
  let testEvent;

  // Setup: Create test data before running tests
  beforeAll(async () => {
    // Clean up test data
    await pool.query('DELETE FROM registrations WHERE TRUE');
    await pool.query('DELETE FROM events WHERE TRUE');
    await pool.query('DELETE FROM users WHERE TRUE');

    // Create test user
    const userResult = await pool.query(
      "INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *",
      ['Test User', 'test@example.com']
    );
    testUser = userResult.rows[0];
  });

  // Cleanup after all tests
  afterAll(async () => {
    await pool.query('DELETE FROM registrations WHERE TRUE');
    await pool.query('DELETE FROM events WHERE TRUE');
    await pool.query('DELETE FROM users WHERE TRUE');
    await pool.end();
  });

  describe('Health Check', () => {
    it('GET /health - should return API health status', async () => {
      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('User Endpoints', () => {
    it('POST /api/users - should create a new user', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john.doe@example.com',
      };

      const response = await request(app)
        .post('/api/users')
        .send(userData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('userId');
    });

    it('POST /api/users - should fail with duplicate email', async () => {
      const userData = {
        name: 'Test User',
        email: 'test@example.com', // Already exists
      };

      const response = await request(app)
        .post('/api/users')
        .send(userData);

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
    });

    it('GET /api/users/:id - should get user details', async () => {
      const response = await request(app).get(`/api/users/${testUser.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(testUser.id);
      expect(response.body.data.email).toBe(testUser.email);
    });

    it('GET /api/users/:id - should return 404 for non-existent user', async () => {
      const response = await request(app).get('/api/users/99999');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('Event Endpoints', () => {
    it('POST /api/events - should create a new event', async () => {
      const eventData = {
        title: 'Tech Conference 2025',
        date: '2025-12-01T10:00:00Z',
        location: 'Bangalore Convention Center',
        capacity: 500,
      };

      const response = await request(app)
        .post('/api/events')
        .send(eventData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('eventId');

      // Save for later tests
      testEvent = { id: response.body.data.eventId, ...eventData };
    });

    it('POST /api/events - should fail with invalid capacity', async () => {
      const eventData = {
        title: 'Invalid Event',
        date: '2025-12-01T10:00:00Z',
        location: 'Test Location',
        capacity: 1500, // Exceeds 1000
      };

      const response = await request(app)
        .post('/api/events')
        .send(eventData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('POST /api/events - should fail with past date', async () => {
      const eventData = {
        title: 'Past Event',
        date: '2020-01-01T10:00:00Z',
        location: 'Test Location',
        capacity: 100,
      };

      const response = await request(app)
        .post('/api/events')
        .send(eventData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('GET /api/events/:id - should get event details', async () => {
      const response = await request(app).get(`/api/events/${testEvent.id}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id', testEvent.id);
      expect(response.body.data).toHaveProperty('registrations');
      expect(response.body.data).toHaveProperty('registered_count');
      expect(response.body.data).toHaveProperty('available_spots');
    });

    it('GET /api/events/upcoming - should get upcoming events', async () => {
      const response = await request(app).get('/api/events/upcoming');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('GET /api/events/:id/stats - should get event statistics', async () => {
      const response = await request(app).get(
        `/api/events/${testEvent.id}/stats`
      );

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('capacity');
      expect(response.body.data).toHaveProperty('registered_count');
      expect(response.body.data).toHaveProperty('available_spots');
      expect(response.body.data).toHaveProperty('fill_percentage');
      expect(response.body.data).toHaveProperty('status');
    });
  });

  describe('Registration Endpoints', () => {
    it('POST /api/events/:id/register - should register user for event', async () => {
      const response = await request(app)
        .post(`/api/events/${testEvent.id}/register`)
        .send({ userId: testUser.id });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('registration');
      expect(response.body.data).toHaveProperty('event');
    });

    it('POST /api/events/:id/register - should fail for duplicate registration', async () => {
      const response = await request(app)
        .post(`/api/events/${testEvent.id}/register`)
        .send({ userId: testUser.id });

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
    });

    it('POST /api/events/:id/register - should fail for non-existent user', async () => {
      const response = await request(app)
        .post(`/api/events/${testEvent.id}/register`)
        .send({ userId: 99999 });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('DELETE /api/events/:id/register - should cancel registration', async () => {
      const response = await request(app)
        .delete(`/api/events/${testEvent.id}/register`)
        .send({ userId: testUser.id });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.message).toContain('cancelled successfully');
    });

    it('DELETE /api/events/:id/register - should fail for non-existent registration', async () => {
      const response = await request(app)
        .delete(`/api/events/${testEvent.id}/register`)
        .send({ userId: testUser.id });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('Error Handling', () => {
    it('should return 404 for non-existent route', async () => {
      const response = await request(app).get('/api/nonexistent');

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should handle validation errors properly', async () => {
      const response = await request(app)
        .post('/api/events')
        .send({
          title: 'A', // Too short
          date: 'invalid-date',
          location: '',
          capacity: -1,
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body).toHaveProperty('errors');
    });
  });
});
