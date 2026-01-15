
// ===== ownerRoutes.js =====
import express from "express";
import { protect, ensureOwnerRole } from "../middlewares/auth.js";
import { 
  addCar, 
  toggleCarAvailability, 
  deleteCar, 
  updateCar,
  getDashboardData,
  getOwnerCars, 
  updateUserImage 
} from "../controllers/ownerController.js";
import upload from "../middlewares/multer.js";

const ownerRouter = express.Router();

// All routes require authentication and owner role
ownerRouter.use(protect, ensureOwnerRole);


// Car management
ownerRouter.post("/cars", upload.single("image"), addCar);
ownerRouter.get("/cars", getOwnerCars);
ownerRouter.put("/cars/:carId", upload.single("image"), updateCar);
ownerRouter.patch("/cars/:carId/toggle-availability", toggleCarAvailability);
ownerRouter.delete("/cars/:carId", deleteCar);

// Dashboard
ownerRouter.get("/dashboard", getDashboardData);

// Profile
ownerRouter.patch("/profile/image", upload.single("image"), updateUserImage);

export default ownerRouter;