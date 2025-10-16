const eventService = require('../services/eventService');
const registrationService = require('../services/registrationService');
const { formatResponse, formatError } = require('../utils/responseFormatter');

// Create a new event
const createEvent = async (req, res, next) => {
  try {
    const { title, date, location, capacity } = req.body;
    
    const event = await eventService.createEvent({
      title,
      date,
      location,
      capacity,
    });
    
    res.status(201).json(
      formatResponse(
        { eventId: event.id },
        'Event created successfully'
      )
    );
  } catch (error) {
    next(error);
  }
};

// Get event details by ID
const getEventById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const event = await eventService.getEventById(id);
    
    res.status(200).json(
      formatResponse(event, 'Event retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
};

// Get list of upcoming events (sorted by date)
const getUpcomingEvents = async (req, res, next) => {
  try {
    const events = await eventService.getUpcomingEvents();
    
    res.status(200).json(
      formatResponse(events, 'Upcoming events retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
};

// Get event statistics
const getEventStats = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const stats = await eventService.getEventStats(id);
    
    res.status(200).json(
      formatResponse(stats, 'Event statistics retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
};

// Register user for an event
const registerForEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    
    const result = await registrationService.registerUser(userId, id);
    
    res.status(200).json(
      formatResponse(result, 'Successfully registered for event')
    );
  } catch (error) {
    next(error);
  }
};

// Cancel registration for an event
const cancelRegistration = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    
    const result = await registrationService.cancelRegistration(userId, id);
    
    res.status(200).json(
      formatResponse(result, 'Registration cancelled successfully')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createEvent,
  getEventById,
  getUpcomingEvents,
  getEventStats,
  registerForEvent,
  cancelRegistration,
};
