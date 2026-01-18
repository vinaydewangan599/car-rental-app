import express from "express";
import "dotenv/config";
import cors from "cors";
import { createServer } from "http"; // 🔥 NEW
import connectDB from "./configs/db.js";
import userRouter from "./routes/userRoutes.js";
import ownerRouter from "./routes/ownerRoutes.js";
import bookingRouter from "./routes/bookingRoutes.js";
import { initSocket } from "./configs/socket.js"; // 🔥 NEW

// Initialize express app
const app = express();

// 🔥 Create HTTP server (needed for Socket.IO)
const server = createServer(app);

// Connect Database
await connectDB();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware (development)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

// Health check route
app.get("/", (req, res) => {
  res.status(200).json({ 
    success: true, 
    message: "Car Rental API is running",
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use("/api/users", userRouter);
app.use("/api/owners", ownerRouter);
app.use("/api/bookings", bookingRouter);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: "Route not found" 
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Global error:", err);
  
  res.status(err.status || 500).json({ 
    success: false, 
    message: err.message || "Internal server error",
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 🔥 Initialize Socket.IO
initSocket(server);

// Start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📅 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔌 Socket.IO: Enabled`);
  console.log(`📧 Email: ${process.env.EMAIL_USER ? '✅ Configured' : '❌ Not configured'}`);
});