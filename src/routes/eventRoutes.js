const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const {
  validateEventCreation,
  validateRegistration,
  validateIdParam,
} = require('../middlewares/validator');

// Event CRUD routes
router.post(
  '/',
  validateEventCreation,
  eventController.createEvent
);

router.get(
  '/upcoming',
  eventController.getUpcomingEvents
);

router.get(
  '/:id',
  validateIdParam,
  eventController.getEventById
);

router.get(
  '/:id/stats',
  validateIdParam,
  eventController.getEventStats
);

// Registration routes
router.post(
  '/:id/register',
  validateIdParam,
  validateRegistration,
  eventController.registerForEvent
);

router.delete(
  '/:id/register',
  validateIdParam,
  validateRegistration,
  eventController.cancelRegistration
);

module.exports = router;
