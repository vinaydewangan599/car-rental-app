

// ===== userRoutes.js =====
import express from 'express';
import { registerUser, loginUser, getUserData, getAllCars, getCarDetails, googleAuth } from '../controllers/UserController.js';
import { protect } from '../middlewares/auth.js';

const userRouter = express.Router();

// Public routes
userRouter.post('/register', registerUser);
userRouter.post('/login', loginUser);
userRouter.post('/auth/google', googleAuth); // NEW: Google OAuth route
userRouter.get('/cars', getAllCars);  // Public - anyone can view available cars
userRouter.get('/cars/:carId', getCarDetails);  // Public - view single car details

// Protected routes - FIXED: Removed ensureUserRole so owners can also access
userRouter.get('/data', protect, getUserData);  // Both users and owners can get their data

export default userRouter;