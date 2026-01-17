
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import Car from "../models/Car.js";

// Generate JWT token with expiry - FIXED to match middleware
const generateToken = (userId) => {
  return jwt.sign(
    { userId: userId }, // Changed from just userId to { userId: userId }
    process.env.JWT_SECRET, 
    { expiresIn: '7d' }
  );
};

// Validate password strength
const validatePassword = (password) => {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  
  if (password.length < minLength) {
    return { isValid: false, message: "Password must be at least 8 characters long" };
  }
  if (!hasUpperCase || !hasLowerCase) {
    return { isValid: false, message: "Password must contain both uppercase and lowercase letters" };
  }
  if (!hasNumbers) {
    return { isValid: false, message: "Password must contain at least one number" };
  }
  
  return { isValid: true };
};

// Register User (Separate registration for user and owner)
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: "All fields are required" 
      });
    }

    // Validate email format
    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid email format" 
      });
    }

    // Validate password strength
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({ 
        success: false, 
        message: passwordValidation.message 
      });
    }

    // Validate role
    if (role && !['user', 'owner'].includes(role)) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid role. Must be 'user' or 'owner'" 
      });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(409).json({ 
        success: false, 
        message: "User with this email already exists" 
      });
    }

    // Create user (password will be hashed by pre-save hook)
    const user = await User.create({ 
      name: name.trim(), 
      email: email.toLowerCase(), 
      password,
      role: role || 'user'
    });

    // Generate token
    const token = generateToken(user._id.toString());

    // Return success with user data (without password)
    res.status(201).json({ 
      success: true, 
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        image: user.image
      },
      message: `${role === 'owner' ? 'Owner' : 'User'} account created successfully`
    });

  } catch (error) {
    console.error("Registration error:", error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        success: false, 
        message: messages.join(', ') 
      });
    }
    
    res.status(500).json({ 
      success: false, 
      message: "Server error during registration" 
    });
  }
};

// User Login
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: "Email and password are required" 
      });
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: "Invalid email or password" 
      });
    }

    // Check if account is active
    if (!user.isActive) {
      return res.status(403).json({ 
        success: false, 
        message: "Your account has been deactivated. Please contact support." 
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false, 
        message: "Invalid email or password" 
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id.toString());

    // Return success with user data
    res.status(200).json({ 
      success: true, 
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        image: user.image
      },
      message: "Login successful"
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error during login" 
    });
  }
};

// Get User Data (Protected Route) - FIXED: No role restriction
export const getUserData = async (req, res) => {
  try {
    const user = req.user;
    
    res.status(200).json({ 
      success: true, 
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        image: user.image,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error("Get user data error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error" 
    });
  }
};

// Get All Available Cars (For Users Only)
// Get all available cars (for /cars page without search)
export const getAllCars = async (req, res) => {
  try {
    const cars = await Car.find({
      isAvailable: true,
      isDeleted: false,
    })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ 
      success: true, 
      cars,
      count: cars.length
    });

  } catch (error) {
    console.error("Get all cars error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Failed to fetch cars" 
    });
  }
};

// Get Single Car Details
export const getCarDetails = async (req, res) => {
  try {
    const { carId } = req.params;

    const car = await Car.findOne({ 
      _id: carId, 
      isDeleted: false 
    }).populate('owner', 'name email image');

    if (!car) {
      return res.status(404).json({ 
        success: false, 
        message: "Car not found" 
      });
    }

    res.status(200).json({ 
      success: true, 
      car 
    });

  } catch (error) {
    console.error("Get car details error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error" 
    });
  }
};

// 🔥 NEW: Google OAuth Login/Signup
export const googleAuth = async (req, res) => {
  try {
    const { email, name, googleId, picture } = req.body;

    // Validate
    if (!email || !googleId) {
      return res.status(400).json({
        success: false,
        message: 'Email and Google ID are required'
      });
    }

    // Find user by email or googleId
    let user = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { googleId }]
    });

    if (user) {
      // ✅ Existing user
      if (!user.googleId) {
        user.googleId = googleId;
        user.authProvider = 'google';
      }
      
      if (!user.image && picture) {
        user.image = picture;
      }

      user.lastLogin = new Date();
      await user.save();

      console.log('✅ Google login:', email);
    } else {
      // ✅ New user - create account
      user = await User.create({
        name: name.trim(),
        email: email.toLowerCase(),
        googleId: googleId,
        authProvider: 'google',
        image: picture || '',
        role: 'user',
        isActive: true
      });

      console.log('✅ Google signup:', email);
    }

    // Generate token
    const token = generateToken(user._id.toString());

    res.status(200).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        image: user.image
      },
      message: 'Google authentication successful'
    });

  } catch (error) {
    console.error('❌ Google auth error:', error);
    
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists with different auth method'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error during Google authentication'
    });
  }
};