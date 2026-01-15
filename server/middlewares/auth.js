

import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Enhanced authentication middleware
export const protect = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: "Access denied. No token provided." 
      });
    }

    // Verify token (not decode)
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Fetch user without password
    const user = await User.findById(decoded.userId).select("-password");
    
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: "Invalid token. User not found." 
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false, 
        message: "Invalid token." 
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false, 
        message: "Token expired." 
      });
    }
    return res.status(500).json({ 
      success: false, 
      message: "Authentication error." 
    });
  }
};

// Role-based middleware
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: "Authentication required." 
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `Access denied. ${req.user.role}s are not authorized to access this resource.` 
      });
    }
    
    next();
  };
};

// Middleware to ensure users can only be users
export const ensureUserRole = (req, res, next) => {
  if (req.user.role !== 'user') {
    return res.status(403).json({ 
      success: false, 
      message: "This action is only available to users." 
    });
  }
  next();
};

// Middleware to ensure only owners can access
export const ensureOwnerRole = (req, res, next) => {
  if (req.user.role !== 'owner') {
    return res.status(403).json({ 
      success: false, 
      message: "This action is only available to car owners." 
    });
  }
  next();
};