import Booking from "../models/Booking.js";
import Car from "../models/Car.js";
import { getCityRadius, getNearbyCarsPipeline } from "../utils/geoUtils.js";

/* ================= HELPER ================= */
const checkAvailability = async (carId, pickupDate, returnDate) => {
  const bookings = await Booking.find({
    car: carId,
    status: { $in: ["pending", "confirmed"] },
    pickupDate: { $lte: new Date(returnDate) },
    returnDate: { $gte: new Date(pickupDate) },
  });
  return bookings.length === 0;
};

const calculateDays = (pickupDate, returnDate) => {
  const start = new Date(pickupDate);
  const end = new Date(returnDate);
  return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
};

/* ================= CHECK AVAILABILITY (IMPROVED) ================= */
export const checkAvailabilityOfCar = async (req, res) => {
  try {
    const { city, latitude, longitude, pickupDate, returnDate } = req.body;

    if (!pickupDate || !returnDate) {
      return res.status(400).json({ 
        success: false, 
        message: "Pickup and return dates are required" 
      });
    }

    let availableCars = [];

    // 🔥 METHOD 1: Search by coordinates (BEST - most accurate)
    if (latitude && longitude) {
      const radius = city ? getCityRadius(city) : 100; // Default 100km for broader search
      
      const carsWithDistance = await Car.aggregate(
        getNearbyCarsPipeline(longitude, latitude, radius)
      );

      console.log(`Found ${carsWithDistance.length} cars within ${radius}km`);

      // Check availability for each car
      for (const car of carsWithDistance) {
        const isFree = await checkAvailability(car._id, pickupDate, returnDate);
        if (isFree) {
          availableCars.push({
            ...car,
            distance: car.distanceKm
          });
        }
      }
    }
    // 🔥 METHOD 2: Search by city name (FUZZY MATCH for similar cities)
    else if (city) {
      // Create case-insensitive regex for flexible matching
      const cityRegex = new RegExp(city.trim(), 'i');
      
      const cars = await Car.find({
        city: cityRegex, // This will match "Bhilai" in "Bhilai, Durg, Chhattisgarh"
        isAvailable: true,
        isDeleted: false,
      }).lean();

      console.log(`Found ${cars.length} cars matching city: ${city}`);

      for (const car of cars) {
        const isFree = await checkAvailability(car._id, pickupDate, returnDate);
        if (isFree) {
          availableCars.push(car);
        }
      }
    }
    else {
      return res.status(400).json({ 
        success: false, 
        message: "Please provide city or coordinates" 
      });
    }

    // Sort by distance if available
    if (availableCars.length > 0 && availableCars[0].distance !== undefined) {
      availableCars.sort((a, b) => a.distance - b.distance);
    }

    res.json({ 
      success: true, 
      availableCars,
      count: availableCars.length,
      searchedCity: city,
      searchRadius: latitude && longitude ? getCityRadius(city) : null
    });

  } catch (error) {
    console.error("Availability check error:", error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

/* ================= GET NEARBY CARS (CURRENT LOCATION) ================= */
export const getNearbyCars = async (req, res) => {
  try {
    const { latitude, longitude, maxDistance = 30 } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({ 
        success: false, 
        message: "Latitude and longitude are required" 
      });
    }

    const nearbyCars = await Car.aggregate(
      getNearbyCarsPipeline(
        parseFloat(longitude), 
        parseFloat(latitude), 
        parseFloat(maxDistance)
      )
    );

    res.json({ 
      success: true, 
      cars: nearbyCars,
      count: nearbyCars.length
    });

  } catch (error) {
    console.error("Nearby cars error:", error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

/* ================= GET ALL CARS (FOR /CARS WITHOUT PARAMS) ================= */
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
      message: error.message 
    });
  }
};

/* ================= CREATE BOOKING ================= */
export const createBooking = async (req, res) => {
  try {
    const { _id, role } = req.user;
    const { car, pickupDate, returnDate } = req.body;

    if (role !== "user") {
      return res.status(403).json({ 
        success: false, 
        message: "Only users can book cars" 
      });
    }

    const carData = await Car.findOne({ _id: car, isDeleted: false });

    if (!carData || !carData.isAvailable) {
      return res.status(400).json({ 
        success: false, 
        message: "Car not available" 
      });
    }

    const isFree = await checkAvailability(car, pickupDate, returnDate);
    if (!isFree) {
      return res.status(400).json({ 
        success: false, 
        message: "Car already booked for these dates" 
      });
    }

    const days = calculateDays(pickupDate, returnDate);
    const price = carData.pricePerDay * days;

    const booking = await Booking.create({
      car,
      owner: carData.owner,
      user: _id,
      pickupDate,
      returnDate,
      price,
    });

    res.status(201).json({ 
      success: true, 
      message: "Booking created successfully", 
      booking 
    });

  } catch (error) {
    console.error("Create booking error:", error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};

/* ================= USER BOOKINGS ================= */
export const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("car")
      .sort({ createdAt: -1 });

    res.json({ success: true, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= OWNER BOOKINGS ================= */
export const getOwnerBookings = async (req, res) => {
  try {
    if (req.user.role !== "owner") {
      return res.status(403).json({ 
        success: false, 
        message: "Unauthorized" 
      });
    }

    const bookings = await Booking.find({ owner: req.user._id })
      .populate("car user")
      .sort({ createdAt: -1 });

    res.json({ success: true, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= CHANGE BOOKING STATUS ================= */
/* ================= CHANGE BOOKING STATUS ================= */
export const changeBookingStatus = async (req, res) => {
  try {
    const { bookingId, status } = req.body;

    // Validate status
    const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid status. Must be: pending, confirmed, cancelled, or completed" 
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ 
        success: false, 
        message: "Booking not found" 
      });
    }

    // Verify ownership
    if (booking.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: "Unauthorized. You can only update your own car bookings." 
      });
    }

    booking.status = status;
    await booking.save();

    res.json({ 
      success: true, 
      message: `Booking ${status} successfully` 
    });
  } catch (error) {
    console.error("Change booking status error:", error);
    res.status(500).json({ 
      success: false, 
      message: error.message 
    });
  }
};
/* ================= CANCEL BOOKING ================= */
export const cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ 
        success: false, 
        message: "Booking not found" 
      });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: "Unauthorized" 
      });
    }

    booking.status = "cancelled";
    await booking.save();

    res.json({ success: true, message: "Booking cancelled" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};