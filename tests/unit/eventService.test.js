const eventService = require('../../src/services/eventService');
const Event = require('../../src/models/Event');
const { AppError } = require('../../src/middlewares/errorHandler');

// Mock the Event model
jest.mock('../../src/models/Event');

describe('EventService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createEvent', () => {
    it('should create an event with valid data', async () => {
      const eventData = {
        title: 'Tech Conference 2025',
        date: '2025-12-01T10:00:00Z',
        location: 'Bangalore Convention Center',
        capacity: 500,
      };

      const mockEvent = {
        id: 1,
        ...eventData,
        created_at: new Date(),
      };

      Event.create.mockResolvedValue(mockEvent);

      const result = await eventService.createEvent(eventData);

      expect(Event.create).toHaveBeenCalledWith({
        title: eventData.title,
        date: expect.any(String),
        location: eventData.location,
        capacity: eventData.capacity,
      });
      expect(result).toEqual(mockEvent);
    });

    it('should throw error for invalid capacity', async () => {
      const eventData = {
        title: 'Test Event',
        date: '2025-12-01T10:00:00Z',
        location: 'Test Location',
        capacity: 1500, // Invalid: exceeds 1000
      };

      await expect(eventService.createEvent(eventData)).rejects.toThrow(
        'Capacity must be between 1 and 1000'
      );
      expect(Event.create).not.toHaveBeenCalled();
    });

    it('should throw error for past date', async () => {
      const eventData = {
        title: 'Test Event',
        date: '2020-01-01T10:00:00Z', // Past date
        location: 'Test Location',
        capacity: 100,
      };

      await expect(eventService.createEvent(eventData)).rejects.toThrow(
        'Event date must be in the future'
      );
      expect(Event.create).not.toHaveBeenCalled();
    });

    it('should throw error for invalid date format', async () => {
      const eventData = {
        title: 'Test Event',
        date: 'invalid-date',
        location: 'Test Location',
        capacity: 100,
      };

      await expect(eventService.createEvent(eventData)).rejects.toThrow(
        'Invalid date format'
      );
      expect(Event.create).not.toHaveBeenCalled();
    });
  });

  describe('getEventById', () => {
    it('should return event details', async () => {
      const mockEvent = {
        id: 1,
        title: 'Test Event',
        date: '2025-12-01T10:00:00Z',
        location: 'Test Location',
        capacity: 100,
        registrations: [],
        registered_count: 0,
        available_spots: 100,
      };

      Event.findById.mockResolvedValue(mockEvent);

      const result = await eventService.getEventById(1);

      expect(Event.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockEvent);
    });
  });

  describe('sortEventsByPriority', () => {
    it('should sort events by date, then by available spots', () => {
      const events = [
        {
          id: 1,
          date: '2025-12-01T10:00:00Z',
          available_spots: 50,
          fill_percentage: 50,
        },
        {
          id: 2,
          date: '2025-11-01T10:00:00Z',
          available_spots: 100,
          fill_percentage: 0,
        },
        {
          id: 3,
          date: '2025-11-01T10:00:00Z',
          available_spots: 75,
          fill_percentage: 25,
        },
      ];

      const sorted = eventService.sortEventsByPriority(events);

      // Event 2 should be first (earliest date, most spots)
      expect(sorted[0].id).toBe(2);
      // Event 3 should be second (same date as 2, fewer spots)
      expect(sorted[1].id).toBe(3);
      // Event 1 should be last (latest date)
      expect(sorted[2].id).toBe(1);
    });
  });

  describe('getEventStats', () => {
    it('should return event statistics with enhanced data', async () => {
      const mockStats = {
        event_id: 1,
        title: 'Test Event',
        capacity: 100,
        registered_count: 45,
        available_spots: 55,
        fill_percentage: 45.0,
      };

      Event.getStats.mockResolvedValue(mockStats);

      const result = await eventService.getEventStats(1);

      expect(Event.getStats).toHaveBeenCalledWith(1);
      expect(result).toHaveProperty('is_full', false);
      expect(result).toHaveProperty('is_nearly_full', false);
      expect(result).toHaveProperty('status', 'AVAILABLE');
    });

    it('should mark event as FULL when no spots available', async () => {
      const mockStats = {
        event_id: 1,
        capacity: 100,
        registered_count: 100,
        available_spots: 0,
        fill_percentage: 100.0,
      };

      Event.getStats.mockResolvedValue(mockStats);

      const result = await eventService.getEventStats(1);

      expect(result.is_full).toBe(true);
      expect(result.status).toBe('FULL');
    });

    it('should mark event as NEARLY_FULL at 90% capacity', async () => {
      const mockStats = {
        event_id: 1,
        capacity: 100,
        registered_count: 92,
        available_spots: 8,
        fill_percentage: 92.0,
      };

      Event.getStats.mockResolvedValue(mockStats);

      const result = await eventService.getEventStats(1);

      expect(result.is_nearly_full).toBe(true);
      expect(result.status).toBe('NEARLY_FULL');
    });
  });

  describe('getEventStatus', () => {
    it('should return FULL for 0 available spots', () => {
      const stats = { available_spots: 0, fill_percentage: 100 };
      expect(eventService.getEventStatus(stats)).toBe('FULL');
    });

    it('should return NEARLY_FULL for >= 90% fill', () => {
      const stats = { available_spots: 5, fill_percentage: 95 };
      expect(eventService.getEventStatus(stats)).toBe('NEARLY_FULL');
    });

    it('should return FILLING_UP for >= 50% fill', () => {
      const stats = { available_spots: 40, fill_percentage: 60 };
      expect(eventService.getEventStatus(stats)).toBe('FILLING_UP');
    });

    it('should return AVAILABLE for < 50% fill', () => {
      const stats = { available_spots: 80, fill_percentage: 20 };
      expect(eventService.getEventStatus(stats)).toBe('AVAILABLE');
    });
  });
});
