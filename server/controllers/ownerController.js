// import User from "../models/User.js";
// import fs from "fs";
// import { promisify } from "util";
// import imagekit from "../configs/imageKit.js";
// import Car from "../models/Car.js";
// import Booking from "../models/Booking.js";
// import { emitToUser } from '../configs/socket.js';

// const unlinkAsync = promisify(fs.unlink);

// // Helper function to upload and optimize image
// const uploadAndOptimizeImage = async (imageFile, folder) => {
//   try {
//     const fileBuffer = fs.readFileSync(imageFile.path);
    
//     const response = await imagekit.upload({
//       file: fileBuffer,
//       fileName: `${Date.now()}-${imageFile.originalname}`,
//       folder: folder,
//     });

//     // Optimize through imagekit URL transformation
//     const optimizedImageUrl = imagekit.url({
//       path: response.filePath,
//       transformation: [
//         { width: folder === '/cars' ? '1280' : '400' },
//         { quality: 'auto' },
//         { format: 'webp' }
//       ]
//     });

//     // Clean up temporary file
//     await unlinkAsync(imageFile.path);

//     return optimizedImageUrl;
//   } catch (error) {
//     // Clean up file even if upload fails
//     if (imageFile && imageFile.path) {
//       try {
//         await unlinkAsync(imageFile.path);
//       } catch (unlinkError) {
//         console.error("Error deleting temp file:", unlinkError);
//       }
//     }
//     throw error;
//   }
// };

// // Updated addCar function in ownerController.js

// export const addCar = async (req, res) => {
//   try {
//     const { _id, role } = req.user;

//     if (role !== 'owner') {
//       return res.status(403).json({ 
//         success: false, 
//         message: "Only owners can add cars" 
//       });
//     }

//     const carData = JSON.parse(req.body.carData);
//     const imageFile = req.file;

//     if (!imageFile) {
//       return res.status(400).json({ 
//         success: false, 
//         message: "Car image is required" 
//       });
//     }

//     // 🔥 VALIDATE GEO DATA
//     const { city, latitude, longitude, address } = carData;

//     if (!city || !latitude || !longitude) {
//       return res.status(400).json({ 
//         success: false, 
//         message: "City and coordinates are required" 
//       });
//     }

//     // 🔥 VALIDATE ADDRESS
//     if (!address || address.trim().length < 10) {
//       return res.status(400).json({ 
//         success: false, 
//         message: "Complete address is required (minimum 10 characters)" 
//       });
//     }

//     // Validate coordinates
//     if (
//       typeof latitude !== 'number' || 
//       typeof longitude !== 'number' ||
//       latitude < -90 || latitude > 90 ||
//       longitude < -180 || longitude > 180
//     ) {
//       return res.status(400).json({ 
//         success: false, 
//         message: "Invalid coordinates" 
//       });
//     }

//     // Upload image (keep existing logic)
//     const optimizedImageUrl = await uploadAndOptimizeImage(imageFile, '/cars');

//     // 🔥 CREATE CAR WITH GEOJSON + ADDRESS
//     const car = await Car.create({
//       owner: _id,
//       brand: carData.brand,
//       model: carData.model,
//       year: carData.year,
//       category: carData.category,
//       seating_capacity: carData.seating_capacity,
//       fuel_type: carData.fuel_type,
//       transmission: carData.transmission,
//       pricePerDay: carData.pricePerDay,
//       description: carData.description,
//       image: optimizedImageUrl,
      
//       // 🔥 GeoJSON location
//       location: {
//         type: 'Point',
//         coordinates: [longitude, latitude] // [lng, lat]
//       },
//       city: city,
//       address: address.trim() // 🔥 NEW: Store full address
//     });

//     res.status(201).json({ 
//       success: true, 
//       message: "Car added successfully",
//       car
//     });

//   } catch (error) {
//     console.error("Add car error:", error);
    
//     if (error.name === 'ValidationError') {
//       const messages = Object.values(error.errors).map(err => err.message);
//       return res.status(400).json({ 
//         success: false, 
//         message: messages.join(', ') 
//       });
//     }
    
//     res.status(500).json({ 
//       success: false, 
//       message: "Server error while adding car" 
//     });
//   }
// };
// // Get Owner's Cars
// export const getOwnerCars = async (req, res) => {
//   try {
//     const { _id, role } = req.user;

//     if (role !== 'owner') {
//       return res.status(403).json({ 
//         success: false, 
//         message: "Access denied" 
//       });
//     }

//     const cars = await Car.find({ 
//       owner: _id, 
//       isDeleted: false 
//     })
//     .sort({ createdAt: -1 })
//     .lean();

//     res.status(200).json({ 
//       success: true, 
//       cars,
//       count: cars.length
//     });

//   } catch (error) {
//     console.error("Get owner cars error:", error);
//     res.status(500).json({ 
//       success: false, 
//       message: "Server error" 
//     });
//   }
// };

// // Toggle Car Availability (Fixed typo)
// export const toggleCarAvailability = async (req, res) => {
//   try {
//     const { _id, role } = req.user;
//     const { carId } = req.params;

//     if (role !== 'owner') {
//       return res.status(403).json({ 
//         success: false, 
//         message: "Only owners can modify car availability" 
//       });
//     }

//     if (!carId) {
//       return res.status(400).json({ 
//         success: false, 
//         message: "Car ID is required" 
//       });
//     }

//     const car = await Car.findOne({ 
//       _id: carId, 
//       isDeleted: false 
//     });

//     if (!car) {
//       return res.status(404).json({ 
//         success: false, 
//         message: "Car not found" 
//       });
//     }

//     // Verify ownership
//     if (car.owner.toString() !== _id.toString()) {
//       return res.status(403).json({ 
//         success: false, 
//         message: "You don't have permission to modify this car" 
//       });
//     }

//     // Check for active bookings before making unavailable
//     if (car.isAvailable) {
//       const activeBookings = await Booking.countDocuments({
//         car: carId,
//         status: { $in: ['pending', 'confirmed'] },
//         returnDate: { $gte: new Date() }
//       });

//       if (activeBookings > 0) {
//         return res.status(400).json({ 
//           success: false, 
//           message: "Cannot make car unavailable. There are active bookings." 
//         });
//       }
//     }

//     car.isAvailable = !car.isAvailable;  // Fixed typo
//     await car.save();

//     // 🔥 REAL-TIME: Notify all users about car availability change
//     const { getIO } = await import('../configs/socket.js');
//     const io = getIO();
//     io.emit('car-availability-changed', {
//       carId: car._id,
//       isAvailable: car.isAvailable
//     });

//     res.status(200).json({ 
//       success: true, 
//       message: `Car is now ${car.isAvailable ? 'available' : 'unavailable'}`,
//       isAvailable: car.isAvailable
//     });

//   } catch (error) {
//     console.error("Toggle availability error:", error);
//     res.status(500).json({ 
//       success: false, 
//       message: "Server error" 
//     });
//   }
// };

// // Delete Car (Soft Delete)
// export const deleteCar = async (req, res) => {
//   try {
//     const { _id, role } = req.user;
//     const { carId } = req.params;

//     if (role !== 'owner') {
//       return res.status(403).json({ 
//         success: false, 
//         message: "Only owners can delete cars" 
//       });
//     }

//     if (!carId) {
//       return res.status(400).json({ 
//         success: false, 
//         message: "Car ID is required" 
//       });
//     }

//     const car = await Car.findOne({ 
//       _id: carId, 
//       isDeleted: false 
//     });

//     if (!car) {
//       return res.status(404).json({ 
//         success: false, 
//         message: "Car not found" 
//       });
//     }

//     // Verify ownership
//     if (car.owner.toString() !== _id.toString()) {
//       return res.status(403).json({ 
//         success: false, 
//         message: "You don't have permission to delete this car" 
//       });
//     }

//     // Check for active bookings
//     const activeBookings = await Booking.countDocuments({
//       car: carId,
//       status: { $in: ['pending', 'confirmed'] },
//       returnDate: { $gte: new Date() }
//     });

//     if (activeBookings > 0) {
//       return res.status(400).json({ 
//         success: false, 
//         message: "Cannot delete car. There are active bookings. Please wait until all bookings are completed." 
//       });
//     }

//     // Soft delete
//     await car.softDelete();


//     // 🔥 REAL-TIME: Notify users
//     const { getIO } = await import('../configs/socket.js');
//     const io = getIO();
//     io.emit('car-deleted', { carId: car._id });

//     res.status(200).json({ 
//       success: true, 
//       message: "Car deleted successfully" 
//     });

//   } catch (error) {
//     console.error("Delete car error:", error);
//     res.status(500).json({ 
//       success: false, 
//       message: "Server error" 
//     });
//   }
// };

// // Get Dashboard Data for Owner
// export const getDashboardData = async (req, res) => {
//   try {
//     const { _id, role } = req.user;

//     if (role !== 'owner') {
//       return res.status(403).json({ 
//         success: false, 
//         message: "Access denied" 
//       });
//     }

//     // Fetch all data in parallel
//     const [cars, bookings, pendingBookings, confirmedBookings] = await Promise.all([
//       Car.find({ owner: _id, isDeleted: false }),
//       Booking.find({ owner: _id })
//         .populate('car user', 'brand model name email')
//         .sort({ createdAt: -1 })
//         .lean(),
//       Booking.countDocuments({ owner: _id, status: "pending" }),
//       Booking.countDocuments({ owner: _id, status: "confirmed" })
//     ]);

//     // Calculate revenue
//     const currentDate = new Date();
//     const currentMonth = currentDate.getMonth();
//     const currentYear = currentDate.getFullYear();

//     const monthlyRevenue = bookings
//       .filter(booking => {
//         const bookingDate = new Date(booking.createdAt);
//         return booking.status === 'confirmed' &&
//                bookingDate.getMonth() === currentMonth &&
//                bookingDate.getFullYear() === currentYear;
//       })
//       .reduce((acc, booking) => acc + (booking.price || 0), 0);

//     const totalRevenue = bookings
//       .filter(booking => booking.status === 'confirmed')
//       .reduce((acc, booking) => acc + (booking.price || 0), 0);

//     // Get car utilization stats
//     const availableCars = cars.filter(car => car.isAvailable).length;

//     const dashboardData = {
//       totalCars: cars.length,
//       availableCars,
//       unavailableCars: cars.length - availableCars,
//       totalBookings: bookings.length,
//       pendingBookings,
//       confirmedBookings,
//       cancelledBookings: bookings.filter(b => b.status === 'cancelled').length,
//       recentBookings: bookings.slice(0, 5),
//       monthlyRevenue,
//       totalRevenue
//     };

//     res.status(200).json({ 
//       success: true, 
//       dashboardData 
//     });

//   } catch (error) {
//     console.error("Dashboard data error:", error);
//     res.status(500).json({ 
//       success: false, 
//       message: "Server error" 
//     });
//   }
// };

// // Update User/Owner Profile Image
// export const updateUserImage = async (req, res) => {
//   try {
//     const userId = req.user._id;
//     const imageFile = req.file;

//     if (!imageFile) {
//       return res.status(400).json({ 
//         success: false, 
//         message: "No image file provided" 
//       });
//     }

//     // Upload and optimize image
//     const optimizedImageUrl = await uploadAndOptimizeImage(imageFile, '/users');

//     // Update user image
//     const updatedUser = await User.findByIdAndUpdate(
//       userId,
//       { image: optimizedImageUrl },
//       { new: true, runValidators: true }
//     ).select('-password');

//     if (!updatedUser) {
//       return res.status(404).json({ 
//         success: false, 
//         message: "User not found" 
//       });
//     }

//     res.status(200).json({ 
//       success: true, 
//       message: "Profile image updated successfully",
//       image: optimizedImageUrl
//     });

//   } catch (error) {
//     console.error("Update image error:", error);
//     res.status(500).json({ 
//       success: false, 
//       message: "Server error while updating image" 
//     });
//   }
// };

// // Update Car Details
// export const updateCar = async (req, res) => {
//   try {
//     const { _id, role } = req.user;
//     const { carId } = req.params;

//     if (role !== 'owner') {
//       return res.status(403).json({ 
//         success: false, 
//         message: "Only owners can update cars" 
//       });
//     }

//     const car = await Car.findOne({ 
//       _id: carId, 
//       isDeleted: false 
//     });

//     if (!car) {
//       return res.status(404).json({ 
//         success: false, 
//         message: "Car not found" 
//       });
//     }

//     if (car.owner.toString() !== _id.toString()) {
//       return res.status(403).json({ 
//         success: false, 
//         message: "You don't have permission to update this car" 
//       });
//     }

//     const updateData = req.body.carData ? JSON.parse(req.body.carData) : req.body;

//     // If new image is provided
//     if (req.file) {
//       updateData.image = await uploadAndOptimizeImage(req.file, '/cars');
//     }

//     // Update car
//     const updatedCar = await Car.findByIdAndUpdate(
//       carId,
//       updateData,
//       { new: true, runValidators: true }
//     );

//     res.status(200).json({ 
//       success: true, 
//       message: "Car updated successfully",
//       car: updatedCar
//     });

//   } catch (error) {
//     console.error("Update car error:", error);
//     res.status(500).json({ 
//       success: false, 
//       message: "Server error while updating car" 
//     });
//   }
// };

import User from "../models/User.js";
import fs from "fs";
import { promisify } from "util";
import imagekit from "../configs/imageKit.js";
import Car from "../models/Car.js";
import Booking from "../models/Booking.js";
import { emitToUser, getIO } from '../configs/socket.js'; // 🔥 Import getIO

const unlinkAsync = promisify(fs.unlink);

// Helper function to upload and optimize image
const uploadAndOptimizeImage = async (imageFile, folder) => {
  try {
    const fileBuffer = fs.readFileSync(imageFile.path);
    
    const response = await imagekit.upload({
      file: fileBuffer,
      fileName: `${Date.now()}-${imageFile.originalname}`,
      folder: folder,
    });

    const optimizedImageUrl = imagekit.url({
      path: response.filePath,
      transformation: [
        { width: folder === '/cars' ? '1280' : '400' },
        { quality: 'auto' },
        { format: 'webp' }
      ]
    });

    await unlinkAsync(imageFile.path);
    return optimizedImageUrl;
  } catch (error) {
    if (imageFile && imageFile.path) {
      try {
        await unlinkAsync(imageFile.path);
      } catch (unlinkError) {
        console.error("Error deleting temp file:", unlinkError);
      }
    }
    throw error;
  }
};

// Add Car - WITH REAL-TIME UPDATE
export const addCar = async (req, res) => {
  try {
    const { _id, role } = req.user;

    if (role !== 'owner') {
      return res.status(403).json({ 
        success: false, 
        message: "Only owners can add cars" 
      });
    }

    const carData = JSON.parse(req.body.carData);
    const imageFile = req.file;

    if (!imageFile) {
      return res.status(400).json({ 
        success: false, 
        message: "Car image is required" 
      });
    }

    const { city, latitude, longitude, address } = carData;

    if (!city || !latitude || !longitude) {
      return res.status(400).json({ 
        success: false, 
        message: "City and coordinates are required" 
      });
    }

    if (!address || address.trim().length < 10) {
      return res.status(400).json({ 
        success: false, 
        message: "Complete address is required (minimum 10 characters)" 
      });
    }

    if (
      typeof latitude !== 'number' || 
      typeof longitude !== 'number' ||
      latitude < -90 || latitude > 90 ||
      longitude < -180 || longitude > 180
    ) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid coordinates" 
      });
    }

    const optimizedImageUrl = await uploadAndOptimizeImage(imageFile, '/cars');

    const car = await Car.create({
      owner: _id,
      brand: carData.brand,
      model: carData.model,
      year: carData.year,
      category: carData.category,
      seating_capacity: carData.seating_capacity,
      fuel_type: carData.fuel_type,
      transmission: carData.transmission,
      pricePerDay: carData.pricePerDay,
      description: carData.description,
      image: optimizedImageUrl,
      location: {
        type: 'Point',
        coordinates: [longitude, latitude]
      },
      city: city,
      address: address.trim()
    });

    // 🔥 REAL-TIME: Notify all users about new car
    try {
      const io = getIO();
      io.emit('car-added', {
        car,
        city: city.toLowerCase()
      });
      console.log('📤 Emitted car-added event');
    } catch (socketError) {
      console.error('Socket emission error:', socketError);
    }

    res.status(201).json({ 
      success: true, 
      message: "Car added successfully",
      car
    });

  } catch (error) {
    console.error("Add car error:", error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        success: false, 
        message: messages.join(', ') 
      });
    }
    
    res.status(500).json({ 
      success: false, 
      message: "Server error while adding car" 
    });
  }
};

// Get Owner's Cars
export const getOwnerCars = async (req, res) => {
  try {
    const { _id, role } = req.user;

    if (role !== 'owner') {
      return res.status(403).json({ 
        success: false, 
        message: "Access denied" 
      });
    }

    const cars = await Car.find({ 
      owner: _id, 
      isDeleted: false 
    })
    .sort({ createdAt: -1 })
    .lean();

    res.status(200).json({ 
      success: true, 
      cars,
      count: cars.length
    });

  } catch (error) {
    console.error("Get owner cars error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error" 
    });
  }
};

// Toggle Car Availability - WITH REAL-TIME UPDATE
export const toggleCarAvailability = async (req, res) => {
  try {
    const { _id, role } = req.user;
    const { carId } = req.params;

    if (role !== 'owner') {
      return res.status(403).json({ 
        success: false, 
        message: "Only owners can modify car availability" 
      });
    }

    if (!carId) {
      return res.status(400).json({ 
        success: false, 
        message: "Car ID is required" 
      });
    }

    const car = await Car.findOne({ 
      _id: carId, 
      isDeleted: false 
    });

    if (!car) {
      return res.status(404).json({ 
        success: false, 
        message: "Car not found" 
      });
    }

    if (car.owner.toString() !== _id.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: "You don't have permission to modify this car" 
      });
    }

    if (car.isAvailable) {
      const activeBookings = await Booking.countDocuments({
        car: carId,
        status: { $in: ['pending', 'confirmed'] },
        returnDate: { $gte: new Date() }
      });

      if (activeBookings > 0) {
        return res.status(400).json({ 
          success: false, 
          message: "Cannot make car unavailable. There are active bookings." 
        });
      }
    }

    car.isAvailable = !car.isAvailable;
    await car.save();

    // 🔥 REAL-TIME: Notify all users about availability change
    try {
      const io = getIO();
      io.emit('car-availability-changed', {
        carId: car._id,
        isAvailable: car.isAvailable,
        city: car.city.toLowerCase()
      });
      console.log('📤 Emitted car-availability-changed event');
    } catch (socketError) {
      console.error('Socket emission error:', socketError);
    }

    res.status(200).json({ 
      success: true, 
      message: `Car is now ${car.isAvailable ? 'available' : 'unavailable'}`,
      isAvailable: car.isAvailable
    });

  } catch (error) {
    console.error("Toggle availability error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error" 
    });
  }
};

// Delete Car - WITH REAL-TIME UPDATE
export const deleteCar = async (req, res) => {
  try {
    const { _id, role } = req.user;
    const { carId } = req.params;

    if (role !== 'owner') {
      return res.status(403).json({ 
        success: false, 
        message: "Only owners can delete cars" 
      });
    }

    if (!carId) {
      return res.status(400).json({ 
        success: false, 
        message: "Car ID is required" 
      });
    }

    const car = await Car.findOne({ 
      _id: carId, 
      isDeleted: false 
    });

    if (!car) {
      return res.status(404).json({ 
        success: false, 
        message: "Car not found" 
      });
    }

    if (car.owner.toString() !== _id.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: "You don't have permission to delete this car" 
      });
    }

    const activeBookings = await Booking.countDocuments({
      car: carId,
      status: { $in: ['pending', 'confirmed'] },
      returnDate: { $gte: new Date() }
    });

    if (activeBookings > 0) {
      return res.status(400).json({ 
        success: false, 
        message: "Cannot delete car. There are active bookings. Please wait until all bookings are completed." 
      });
    }

    // Soft delete
    await car.softDelete();

    // 🔥 REAL-TIME: Notify all users about deleted car
    try {
      const io = getIO();
      io.emit('car-deleted', { 
        carId: car._id,
        city: car.city.toLowerCase()
      });
      console.log('📤 Emitted car-deleted event');
    } catch (socketError) {
      console.error('Socket emission error:', socketError);
    }

    res.status(200).json({ 
      success: true, 
      message: "Car deleted successfully" 
    });

  } catch (error) {
    console.error("Delete car error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error" 
    });
  }
};

// Get Dashboard Data for Owner
export const getDashboardData = async (req, res) => {
  try {
    const { _id, role } = req.user;

    if (role !== 'owner') {
      return res.status(403).json({ 
        success: false, 
        message: "Access denied" 
      });
    }

    const [cars, bookings, pendingBookings, confirmedBookings] = await Promise.all([
      Car.find({ owner: _id, isDeleted: false }),
      Booking.find({ owner: _id })
        .populate('car user', 'brand model name email')
        .sort({ createdAt: -1 })
        .lean(),
      Booking.countDocuments({ owner: _id, status: "pending" }),
      Booking.countDocuments({ owner: _id, status: "confirmed" })
    ]);

    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    const monthlyRevenue = bookings
      .filter(booking => {
        const bookingDate = new Date(booking.createdAt);
        return booking.status === 'confirmed' &&
               bookingDate.getMonth() === currentMonth &&
               bookingDate.getFullYear() === currentYear;
      })
      .reduce((acc, booking) => acc + (booking.price || 0), 0);

    const totalRevenue = bookings
      .filter(booking => booking.status === 'confirmed')
      .reduce((acc, booking) => acc + (booking.price || 0), 0);

    const availableCars = cars.filter(car => car.isAvailable).length;

    const dashboardData = {
      totalCars: cars.length,
      availableCars,
      unavailableCars: cars.length - availableCars,
      totalBookings: bookings.length,
      pendingBookings,
      confirmedBookings,
      cancelledBookings: bookings.filter(b => b.status === 'cancelled').length,
      recentBookings: bookings.slice(0, 5),
      monthlyRevenue,
      totalRevenue
    };

    res.status(200).json({ 
      success: true, 
      dashboardData 
    });

  } catch (error) {
    console.error("Dashboard data error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error" 
    });
  }
};

// Update User/Owner Profile Image
export const updateUserImage = async (req, res) => {
  try {
    const userId = req.user._id;
    const imageFile = req.file;

    if (!imageFile) {
      return res.status(400).json({ 
        success: false, 
        message: "No image file provided" 
      });
    }

    const optimizedImageUrl = await uploadAndOptimizeImage(imageFile, '/users');

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { image: optimizedImageUrl },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ 
        success: false, 
        message: "User not found" 
      });
    }

    res.status(200).json({ 
      success: true, 
      message: "Profile image updated successfully",
      image: optimizedImageUrl
    });

  } catch (error) {
    console.error("Update image error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error while updating image" 
    });
  }
};

// Update Car Details
export const updateCar = async (req, res) => {
  try {
    const { _id, role } = req.user;
    const { carId } = req.params;

    if (role !== 'owner') {
      return res.status(403).json({ 
        success: false, 
        message: "Only owners can update cars" 
      });
    }

    const car = await Car.findOne({ 
      _id: carId, 
      isDeleted: false 
    });

    if (!car) {
      return res.status(404).json({ 
        success: false, 
        message: "Car not found" 
      });
    }

    if (car.owner.toString() !== _id.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: "You don't have permission to update this car" 
      });
    }

    const updateData = req.body.carData ? JSON.parse(req.body.carData) : req.body;

    if (req.file) {
      updateData.image = await uploadAndOptimizeImage(req.file, '/cars');
    }

    const updatedCar = await Car.findByIdAndUpdate(
      carId,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({ 
      success: true, 
      message: "Car updated successfully",
      car: updatedCar
    });

  } catch (error) {
    console.error("Update car error:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error while updating car" 
    });
  }
};