import Booking from "../models/Booking.js";
import Car from "../models/Car.js";
import { getCityRadius, getNearbyCarsPipeline } from "../utils/geoUtils.js";
import { emitToUser } from "../configs/socket.js"; // 🔥 NEW
import { 
  sendNewBookingEmail, 
  sendBookingConfirmedEmail, 
  sendBookingCancelledEmail 
} from "../services/emailService.js"; // 🔥 NEW

/* ================= HELPERS ================= */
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

/* ================= CHECK AVAILABILITY ================= */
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

    if (latitude && longitude) {
      const radius = city ? getCityRadius(city) : 100;
      const carsWithDistance = await Car.aggregate(
        getNearbyCarsPipeline(longitude, latitude, radius)
      );

      for (const car of carsWithDistance) {
        const isFree = await checkAvailability(car._id, pickupDate, returnDate);
        if (isFree) {
          availableCars.push({ ...car, distance: car.distanceKm });
        }
      }
    } else if (city) {
      const cityRegex = new RegExp(city.trim(), 'i');
      const cars = await Car.find({
        city: cityRegex,
        isAvailable: true,
        isDeleted: false,
      }).lean();

      for (const car of cars) {
        const isFree = await checkAvailability(car._id, pickupDate, returnDate);
        if (isFree) availableCars.push(car);
      }
    } else {
      return res.status(400).json({ 
        success: false, 
        message: "Please provide city or coordinates" 
      });
    }

    if (availableCars.length > 0 && availableCars[0].distance !== undefined) {
      availableCars.sort((a, b) => a.distance - b.distance);
    }

    res.json({ 
      success: true, 
      availableCars,
      count: availableCars.length
    });

  } catch (error) {
    console.error("Availability check error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= GET NEARBY CARS ================= */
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

    res.json({ success: true, cars: nearbyCars, count: nearbyCars.length });

  } catch (error) {
    console.error("Nearby cars error:", error);
    res.status(500).json({ success: false, message: error.message });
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

    const carData = await Car.findOne({ _id: car, isDeleted: false }).populate('owner', 'name email');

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
      owner: carData.owner._id,
      user: _id,
      pickupDate,
      returnDate,
      price,
    });

    // Populate booking with details
    const populatedBooking = await Booking.findById(booking._id)
      .populate('car')
      .populate('user', 'name email');

    // 🔥 REAL-TIME: Notify owner
    emitToUser(carData.owner._id.toString(), 'new-booking', {
      booking: populatedBooking,
      message: `New booking for ${carData.brand} ${carData.model}`
    });

    // 🔥 EMAIL: Send to owner
    sendNewBookingEmail(carData.owner.email, {
      ownerName: carData.owner.name,
      userName: req.user.name,
      userEmail: req.user.email,
      carName: `${carData.brand} ${carData.model}`,
      pickupDate,
      returnDate,
      price
    }).catch(err => console.error('Email error:', err));

    res.status(201).json({ 
      success: true, 
      message: "Booking created successfully", 
      booking: populatedBooking
    });

  } catch (error) {
    console.error("Create booking error:", error);
    res.status(500).json({ success: false, message: error.message });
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
      return res.status(403).json({ success: false, message: "Unauthorized" });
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
export const changeBookingStatus = async (req, res) => {
  try {
    const { bookingId, status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid status" 
      });
    }

    const booking = await Booking.findById(bookingId)
      .populate('car')
      .populate('user', 'name email');

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    booking.status = status;
    await booking.save();

    // 🔥 REAL-TIME: Notify user
    emitToUser(booking.user._id.toString(), 'booking-updated', {
      booking,
      status,
      message: `Your booking has been ${status}`
    });

    // 🔥 EMAIL: Send to user
    if (status === 'confirmed') {
      sendBookingConfirmedEmail(booking.user.email, {
        userName: booking.user.name,
        carName: `${booking.car.brand} ${booking.car.model}`,
        pickupDate: booking.pickupDate,
        returnDate: booking.returnDate,
        price: booking.price,
        carAddress: booking.car.address
      }).catch(err => console.error('Email error:', err));
    } else if (status === 'cancelled') {
      sendBookingCancelledEmail(booking.user.email, {
        userName: booking.user.name,
        carName: `${booking.car.brand} ${booking.car.model}`,
        pickupDate: booking.pickupDate,
        returnDate: booking.returnDate
      }).catch(err => console.error('Email error:', err));
    }

    res.json({ success: true, message: `Booking ${status} successfully` });
  } catch (error) {
    console.error("Change booking status error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= CANCEL BOOKING ================= */
export const cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.body;

    const booking = await Booking.findById(bookingId).populate('owner', 'name email');
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    booking.status = "cancelled";
    await booking.save();

    // 🔥 REAL-TIME: Notify owner
    emitToUser(booking.owner._id.toString(), 'booking-cancelled-by-user', {
      booking,
      message: "User cancelled booking"
    });

    res.json({ success: true, message: "Booking cancelled" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};