

// ===== bookingRoutes.js =====
import express from "express";
import { 
  checkAvailabilityOfCar, 
  createBooking, 
  getUserBookings, 
  getOwnerBookings,
  changeBookingStatus,
  cancelBooking
} from "../controllers/bookingController.js";
import { protect, ensureUserRole, ensureOwnerRole } from "../middlewares/auth.js";

const bookingRouter = express.Router();

// Public route - check availability
bookingRouter.post('/check-availability', checkAvailabilityOfCar);

// User routes (protected, users only)
bookingRouter.post('/create', protect, ensureUserRole, createBooking);
bookingRouter.get('/user', protect, ensureUserRole, getUserBookings);
bookingRouter.patch('/cancel', protect, ensureUserRole, cancelBooking);

// Owner routes (protected, owners only)
bookingRouter.get('/owner', protect, ensureOwnerRole, getOwnerBookings);
bookingRouter.patch('/status', protect, ensureOwnerRole, changeBookingStatus);

// In bookingRoutes.js
import { getNearbyCars } from '../controllers/bookingController.js';

bookingRouter.get('/nearby', getNearbyCars); // GET /api/bookings/nearby?latitude=28.7041&longitude=77.1025

export default bookingRouter;