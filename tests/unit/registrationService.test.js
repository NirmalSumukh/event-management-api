const registrationService = require('../../src/services/registrationService');
const Registration = require('../../src/models/Registration');
const Event = require('../../src/models/Event');
const User = require('../../src/models/User');
const { AppError } = require('../../src/middlewares/errorHandler');

// Mock all models
jest.mock('../../src/models/Registration');
jest.mock('../../src/models/Event');
jest.mock('../../src/models/User');

describe('RegistrationService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('registerUser', () => {
    const userId = 1;
    const eventId = 1;
    const mockEvent = {
      id: 1,
      title: 'Test Event',
      date: '2025-12-01T10:00:00Z',
      capacity: 100,
    };

    beforeEach(() => {
      User.exists.mockResolvedValue(true);
      Event.exists.mockResolvedValue(true);
      Event.findById.mockResolvedValue(mockEvent);
      Registration.exists.mockResolvedValue(false);
      Event.isFull.mockResolvedValue(false);
    });

    it('should successfully register user for event', async () => {
      const mockRegistration = {
        id: 1,
        user_id: userId,
        event_id: eventId,
        registered_at: new Date(),
        available_spots: 99,
      };

      Registration.create.mockResolvedValue(mockRegistration);

      const result = await registrationService.registerUser(userId, eventId);

      expect(User.exists).toHaveBeenCalledWith(userId);
      expect(Event.exists).toHaveBeenCalledWith(eventId);
      expect(Event.findById).toHaveBeenCalledWith(eventId);
      expect(Registration.exists).toHaveBeenCalledWith(userId, eventId);
      expect(Event.isFull).toHaveBeenCalledWith(eventId);
      expect(Registration.create).toHaveBeenCalledWith(userId, eventId);
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('registration');
      expect(result).toHaveProperty('event');
    });

    it('should throw error if user does not exist', async () => {
      User.exists.mockResolvedValue(false);

      await expect(
        registrationService.registerUser(userId, eventId)
      ).rejects.toThrow('User not found');

      expect(Registration.create).not.toHaveBeenCalled();
    });

    it('should throw error if event does not exist', async () => {
      Event.exists.mockResolvedValue(false);

      await expect(
        registrationService.registerUser(userId, eventId)
      ).rejects.toThrow('Event not found');

      expect(Registration.create).not.toHaveBeenCalled();
    });

    it('should throw error if user already registered', async () => {
      Registration.exists.mockResolvedValue(true);

      await expect(
        registrationService.registerUser(userId, eventId)
      ).rejects.toThrow('User already registered for this event');

      expect(Registration.create).not.toHaveBeenCalled();
    });

    it('should throw error if event is full', async () => {
      Event.isFull.mockResolvedValue(true);

      await expect(
        registrationService.registerUser(userId, eventId)
      ).rejects.toThrow('Event is at full capacity');

      expect(Registration.create).not.toHaveBeenCalled();
    });

    it('should throw error for past event', async () => {
      const pastEvent = {
        ...mockEvent,
        date: '2020-01-01T10:00:00Z',
      };
      Event.findById.mockResolvedValue(pastEvent);

      await expect(
        registrationService.registerUser(userId, eventId)
      ).rejects.toThrow('Cannot register for past events');

      expect(Registration.create).not.toHaveBeenCalled();
    });
  });

  describe('cancelRegistration', () => {
    const userId = 1;
    const eventId = 1;
    const mockEvent = {
      id: 1,
      title: 'Test Event',
      date: '2025-12-01T10:00:00Z',
    };

    beforeEach(() => {
      User.exists.mockResolvedValue(true);
      Event.exists.mockResolvedValue(true);
      Registration.exists.mockResolvedValue(true);
      Event.findById.mockResolvedValue(mockEvent);
    });

    it('should successfully cancel registration', async () => {
      Registration.delete.mockResolvedValue({ id: 1 });

      const result = await registrationService.cancelRegistration(
        userId,
        eventId
      );

      expect(User.exists).toHaveBeenCalledWith(userId);
      expect(Event.exists).toHaveBeenCalledWith(eventId);
      expect(Registration.exists).toHaveBeenCalledWith(userId, eventId);
      expect(Registration.delete).toHaveBeenCalledWith(userId, eventId);
      expect(result).toHaveProperty('message');
      expect(result.message).toBe('Registration cancelled successfully');
    });

    it('should throw error if user not registered', async () => {
      Registration.exists.mockResolvedValue(false);

      await expect(
        registrationService.cancelRegistration(userId, eventId)
      ).rejects.toThrow('User is not registered for this event');

      expect(Registration.delete).not.toHaveBeenCalled();
    });

    it('should throw error for canceling past event registration', async () => {
      const pastEvent = {
        ...mockEvent,
        date: '2020-01-01T10:00:00Z',
      };
      Event.findById.mockResolvedValue(pastEvent);

      await expect(
        registrationService.cancelRegistration(userId, eventId)
      ).rejects.toThrow('Cannot cancel registration for past events');

      expect(Registration.delete).not.toHaveBeenCalled();
    });
  });
});
