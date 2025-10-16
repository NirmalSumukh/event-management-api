const Event = require('../models/Event');
const { AppError } = require('../middlewares/errorHandler');
const { isValidDate, isFutureDate } = require('../utils/dateUtils');
const { validateCapacity } = require('../utils/validators');

class EventService {
  // Create a new event
  async createEvent({ title, date, location, capacity }) {
    // Validate capacity
    if (!validateCapacity(capacity)) {
      throw new AppError('Capacity must be between 1 and 1000', 400);
    }

    // Validate date format and ensure it's in the future
    if (!isValidDate(date)) {
      throw new AppError('Invalid date format. Use ISO 8601 format', 400);
    }

    if (!isFutureDate(date)) {
      throw new AppError('Event date must be in the future', 400);
    }

    // Create event
    const event = await Event.create({
      title: title.trim(),
      date: new Date(date).toISOString(),
      location: location.trim(),
      capacity: parseInt(capacity),
    });

    return event;
  }

  // Get event by ID with full details
  async getEventById(id) {
    const event = await Event.findById(id);
    return event;
  }

  // Get upcoming events with custom sorting algorithm
  async getUpcomingEvents() {
    const events = await Event.findUpcoming();
    
    // Custom sorting algorithm: Sort by date, then by available spots
    const sortedEvents = this.sortEventsByPriority(events);
    
    return sortedEvents;
  }

  // Custom sorting algorithm for events
  sortEventsByPriority(events) {
    return events.sort((a, b) => {
      // First priority: Sort by date (ascending)
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      
      if (dateA < dateB) return -1;
      if (dateA > dateB) return 1;
      
      // Second priority: If same date, sort by available spots (descending)
      // Events with more available spots appear first
      const spotsA = parseInt(a.available_spots);
      const spotsB = parseInt(b.available_spots);
      
      if (spotsA > spotsB) return -1;
      if (spotsA < spotsB) return 1;
      
      // Third priority: Sort by fill percentage (ascending)
      // Events that are less full appear first
      const fillA = parseFloat(a.fill_percentage);
      const fillB = parseFloat(b.fill_percentage);
      
      return fillA - fillB;
    });
  }

  // Get event statistics
  async getEventStats(id) {
    const stats = await Event.getStats(id);
    
    // Add additional computed statistics
    const enhancedStats = {
      ...stats,
      is_full: parseInt(stats.available_spots) === 0,
      is_nearly_full: parseFloat(stats.fill_percentage) >= 90,
      status: this.getEventStatus(stats),
    };
    
    return enhancedStats;
  }

  // Determine event status based on statistics
  getEventStatus(stats) {
    const fillPercentage = parseFloat(stats.fill_percentage);
    const availableSpots = parseInt(stats.available_spots);
    
    if (availableSpots === 0) {
      return 'FULL';
    } else if (fillPercentage >= 90) {
      return 'NEARLY_FULL';
    } else if (fillPercentage >= 50) {
      return 'FILLING_UP';
    } else {
      return 'AVAILABLE';
    }
  }

  // Update event
  async updateEvent(id, updateData) {
    // Validate if event exists
    const exists = await Event.exists(id);
    if (!exists) {
      throw new AppError('Event not found', 404);
    }

    // Validate updated fields
    if (updateData.capacity && !validateCapacity(updateData.capacity)) {
      throw new AppError('Capacity must be between 1 and 1000', 400);
    }

    if (updateData.date) {
      if (!isValidDate(updateData.date)) {
        throw new AppError('Invalid date format. Use ISO 8601 format', 400);
      }
      if (!isFutureDate(updateData.date)) {
        throw new AppError('Event date must be in the future', 400);
      }
      updateData.date = new Date(updateData.date).toISOString();
    }

    const updatedEvent = await Event.update(id, updateData);
    return updatedEvent;
  }

  // Delete event
  async deleteEvent(id) {
    const result = await Event.delete(id);
    return result;
  }
}

module.exports = new EventService();
