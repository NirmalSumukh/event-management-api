const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const {
  validateUserCreation,
  validateIdParam,
} = require('../middlewares/validator');

// User CRUD routes
router.post(
  '/',
  validateUserCreation,
  userController.createUser
);

router.get(
  '/',
  userController.getAllUsers
);

router.get(
  '/:id',
  validateIdParam,
  userController.getUserById
);

router.get(
  '/:id/events',
  validateIdParam,
  userController.getUserEvents
);

module.exports = router;
