const Registration = require('../models/Registration');
const Event = require('../models/Event');
const User = require('../models/User');
const { AppError } = require('../middlewares/errorHandler');
const { isPastDate } = require('../utils/dateUtils');

class RegistrationService {
  // Register user for an event
  async registerUser(userId, eventId) {
    // Validate user exists
    const userExists = await User.exists(userId);
    if (!userExists) {
      throw new AppError('User not found', 404);
    }

    // Validate event exists
    const eventExists = await Event.exists(eventId);
    if (!eventExists) {
      throw new AppError('Event not found', 404);
    }

    // Get event details to check date
    const event = await Event.findById(eventId);
    
    // Check if event has already passed
    if (isPastDate(event.date)) {
      throw new AppError('Cannot register for past events', 400);
    }

    // Check if already registered
    const alreadyRegistered = await Registration.exists(userId, eventId);
    if (alreadyRegistered) {
      throw new AppError('User already registered for this event', 409);
    }

    // Check if event is full
    const isFull = await Event.isFull(eventId);
    if (isFull) {
      throw new AppError('Event is at full capacity', 400);
    }

    // Register user (uses transaction in model)
    const registration = await Registration.create(userId, eventId);

    return {
      message: 'Successfully registered for event',
      registration: {
        id: registration.id,
        user_id: registration.user_id,
        event_id: registration.event_id,
        registered_at: registration.registered_at,
      },
      event: {
        id: event.id,
        title: event.title,
        date: event.date,
        available_spots: registration.available_spots,
      },
    };
  }

  // Cancel registration
  async cancelRegistration(userId, eventId) {
    // Validate user exists
    const userExists = await User.exists(userId);
    if (!userExists) {
      throw new AppError('User not found', 404);
    }

    // Validate event exists
    const eventExists = await Event.exists(eventId);
    if (!eventExists) {
      throw new AppError('Event not found', 404);
    }

    // Check if user is registered
    const isRegistered = await Registration.exists(userId, eventId);
    if (!isRegistered) {
      throw new AppError('User is not registered for this event', 404);
    }

    // Get event details to check date
    const event = await Event.findById(eventId);
    
    // Optional: Prevent cancellation if event has already started
    if (isPastDate(event.date)) {
      throw new AppError('Cannot cancel registration for past events', 400);
    }

    // Cancel registration
    await Registration.delete(userId, eventId);

    return {
      message: 'Registration cancelled successfully',
      event: {
        id: event.id,
        title: event.title,
      },
    };
  }

  // Get all registrations for an event
  async getEventRegistrations(eventId) {
    const eventExists = await Event.exists(eventId);
    if (!eventExists) {
      throw new AppError('Event not found', 404);
    }

    const registrations = await Registration.findByEvent(eventId);
    return registrations;
  }

  // Get all registrations for a user
  async getUserRegistrations(userId) {
    const userExists = await User.exists(userId);
    if (!userExists) {
      throw new AppError('User not found', 404);
    }

    const registrations = await Registration.findByUser(userId);
    return registrations;
  }
}

module.exports = new RegistrationService();
