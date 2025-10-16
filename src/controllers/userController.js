const User = require('../models/User');
const { formatResponse, formatError } = require('../utils/responseFormatter');

// Create a new user
const createUser = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    
    const user = await User.create({ name, email });
    
    res.status(201).json(
      formatResponse(
        { userId: user.id },
        'User created successfully'
      )
    );
  } catch (error) {
    next(error);
  }
};

// Get user by ID
const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(id);
    
    if (!user) {
      return res.status(404).json(
        formatError('User not found', 404)
      );
    }
    
    res.status(200).json(
      formatResponse(user, 'User retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
};

// Get all users (helper endpoint for testing)
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.findAll();
    
    res.status(200).json(
      formatResponse(users, 'Users retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
};

// Get user's registered events
const getUserEvents = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const events = await User.getUserEvents(id);
    
    res.status(200).json(
      formatResponse(events, 'User events retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createUser,
  getUserById,
  getAllUsers,
  getUserEvents,
};
