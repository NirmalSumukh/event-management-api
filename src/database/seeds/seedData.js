const { query } = require('../../config/database');

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Seed users
    const users = [
      { name: 'John Doe', email: 'john.doe@example.com' },
      { name: 'Jane Smith', email: 'jane.smith@example.com' },
      { name: 'Alice Johnson', email: 'alice.johnson@example.com' },
      { name: 'Bob Williams', email: 'bob.williams@example.com' },
      { name: 'Charlie Brown', email: 'charlie.brown@example.com' },
    ];

    console.log('👤 Seeding users...');
    for (const user of users) {
      await query(
        'INSERT INTO users (name, email) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING',
        [user.name, user.email]
      );
    }

    // Seed events
    const events = [
      {
        title: 'Tech Conference 2025',
        date: new Date('2025-11-15T09:00:00'),
        location: 'Bangalore Convention Center',
        capacity: 500,
      },
      {
        title: 'Startup Networking Night',
        date: new Date('2025-10-25T18:00:00'),
        location: 'Mumbai Startup Hub',
        capacity: 100,
      },
      {
        title: 'AI & Machine Learning Workshop',
        date: new Date('2025-11-01T10:00:00'),
        location: 'Delhi Tech Park',
        capacity: 50,
      },
      {
        title: 'Web Development Bootcamp',
        date: new Date('2025-12-05T09:00:00'),
        location: 'Hyderabad IT Hub',
        capacity: 200,
      },
      {
        title: 'Product Management Seminar',
        date: new Date('2025-10-20T14:00:00'),
        location: 'Pune Business Center',
        capacity: 150,
      },
    ];

    console.log('📅 Seeding events...');
    for (const event of events) {
      await query(
        'INSERT INTO events (title, date, location, capacity) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING',
        [event.title, event.date, event.location, event.capacity]
      );
    }

    // Seed some registrations
    console.log('✍️  Seeding registrations...');
    const registrations = [
      { userId: 1, eventId: 1 },
      { userId: 2, eventId: 1 },
      { userId: 1, eventId: 2 },
      { userId: 3, eventId: 3 },
      { userId: 4, eventId: 2 },
      { userId: 5, eventId: 4 },
    ];

    for (const reg of registrations) {
      await query(
        'INSERT INTO registrations (user_id, event_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [reg.userId, reg.eventId]
      );
    }

    console.log('✅ Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
};

// Run seed if called directly
if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
