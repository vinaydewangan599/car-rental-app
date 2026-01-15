import Booking from "../models/Booking.js";
import Car from "../models/Car.js";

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

/* ================= CHECK AVAILABILITY ================= */
export const checkAvailabilityOfCar = async (req, res) => {
  try {
    const { location, pickupDate, returnDate } = req.body;

    if (!location || !pickupDate || !returnDate) {
      return res.status(400).json({ success: false, message: "All fields required" });
    }

    const cars = await Car.find({
      location: { $regex: location, $options: "i" },
      isAvailable: true,
      isDeleted: false,
    });

    const availableCars = [];

    for (const car of cars) {
      const isFree = await checkAvailability(car._id, pickupDate, returnDate);
      if (isFree) availableCars.push(car);
    }

    res.json({ success: true, availableCars });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= CREATE BOOKING ================= */
export const createBooking = async (req, res) => {
  try {
    const { _id, role } = req.user;
    const { car, pickupDate, returnDate } = req.body;

    if (role !== "user") {
      return res.status(403).json({ success: false, message: "Only users can book cars" });
    }

    const carData = await Car.findOne({ _id: car, isDeleted: false });

    if (!carData || !carData.isAvailable) {
      return res.status(400).json({ success: false, message: "Car not available" });
    }

    const isFree = await checkAvailability(car, pickupDate, returnDate);
    if (!isFree) {
      return res.status(400).json({ success: false, message: "Car already booked" });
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

    res.status(201).json({ success: true, message: "Booking created", booking });
  } catch (error) {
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

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    booking.status = status;
    await booking.save();

    res.json({ success: true, message: "Status updated" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/* ================= CANCEL BOOKING ================= */
export const cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found" });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Unauthorized" });
    }

    booking.status = "cancelled";
    await booking.save();

    res.json({ success: true, message: "Booking cancelled" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
