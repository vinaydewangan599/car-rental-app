import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { assets } from '../assets/assets'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'
import { motion } from 'motion/react'
import { Loader2 } from 'lucide-react'

const CarDetails = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const { 
        cars, 
        axios, 
        pickupDate, 
        setPickupDate, 
        returnDate, 
        setReturnDate,
        user,
        setShowLogin
    } = useAppContext()

    const [car, setCar] = useState(null)
    const [isLoading, setIsLoading] = useState(false)
    const [isBookingLoading, setIsBookingLoading] = useState(false)
    const currency = import.meta.env.VITE_CURRENCY

    // Calculate number of days
    const calculateDays = () => {
        if (!pickupDate || !returnDate) return 0
        const start = new Date(pickupDate)
        const end = new Date(returnDate)
        const diffTime = Math.abs(end - start)
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    }

    const days = calculateDays()
    const totalPrice = days > 0 ? car?.pricePerDay * days : car?.pricePerDay

    // Validate dates
    const validateDates = () => {
        if (!pickupDate || !returnDate) {
            toast.error("Please select both pickup and return dates")
            return false
        }

        const pickup = new Date(pickupDate)
        const returnD = new Date(returnDate)
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        if (pickup < today) {
            toast.error("Pickup date cannot be in the past")
            return false
        }

        if (returnD <= pickup) {
            toast.error("Return date must be after pickup date")
            return false
        }

        return true
    }

    // Handle booking submission
    const handleSubmit = async (e) => {
        e.preventDefault()

        // Check if user is logged in
        if (!user) {
            toast.error("Please login to book a car")
            setShowLogin(true)
            return
        }

        // Check if user is trying to book as owner
        if (user.role === 'owner') {
            toast.error("Owners cannot book cars. Please use a user account.")
            return
        }

        // Validate dates
        if (!validateDates()) return

        setIsBookingLoading(true)

        try {
            const { data } = await axios.post('/api/bookings/create', {
                car: id,
                pickupDate,
                returnDate
            })

            if (data.success) {
                toast.success(data.message || "Booking created successfully!")
                navigate('/my-bookings')
            } else {
                toast.error(data.message || "Failed to create booking")
            }
        } catch (error) {
            console.error("Booking error:", error)
            toast.error(error.response?.data?.message || "Failed to create booking")
        } finally {
            setIsBookingLoading(false)
        }
    }

    // Fetch car details
    useEffect(() => {
        setIsLoading(true)
        const foundCar = cars.find((car) => car._id === id)
        
        if (foundCar) {
            setCar(foundCar)
            setIsLoading(false)
        } else if (cars.length > 0) {
            // Car not found and cars are loaded
            toast.error("Car not found")
            navigate('/cars')
        }
    }, [cars, id])

    // Set minimum return date based on pickup date
    useEffect(() => {
        if (pickupDate && returnDate) {
            const pickup = new Date(pickupDate)
            const returnD = new Date(returnDate)
            
            if (returnD <= pickup) {
                // Auto-adjust return date to next day
                const nextDay = new Date(pickup)
                nextDay.setDate(nextDay.getDate() + 1)
                setReturnDate(nextDay.toISOString().split('T')[0])
            }
        }
    }, [pickupDate])

    if (isLoading || !car) {
        return (
            <div className='flex items-center justify-center min-h-screen'>
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        )
    }

    // 🔥 FIX: Extract city from car object (handles both old and new format)
    const getCarCity = () => {
        if (car.city) {
            return car.city; // New format with separate city field
        }
        // Old format fallback (if location is still a string)
        if (typeof car.location === 'string') {
            return car.location;
        }
        // If location is GeoJSON but no city field, return placeholder
        return 'Location Available';
    };

    return (
        <div className='px-6 md:px-16 lg:px-24 xl:px-32 mt-16 mb-12'>
            {/* Back Button */}
            <button
                onClick={() => navigate(-1)}
                className='flex items-center gap-2 mb-6 text-gray-500 hover:text-gray-700 cursor-pointer transition-colors'
            >
                <img src={assets.arrow_icon} alt="" className='rotate-180 opacity-65' />
                Back to all cars
            </button>

            <div className='grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12'>
                {/* Left: Car Image & Details */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className='lg:col-span-2'
                >
                    {/* Car Image */}
                    <motion.img
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                        src={car.image}
                        alt={`${car.brand} ${car.model}`}
                        className='w-full h-auto md:max-h-100 object-cover rounded-xl mb-6 shadow-md'
                    />

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className='space-y-6'
                    >
                        {/* Car Title */}
                        <div>
                            <h1 className='text-3xl font-bold'>
                                {car.brand} {car.model}
                            </h1>
                            <p className='text-gray-500 text-lg'>
                                {car.category} • {car.year}
                            </p>
                            {car.isAvailable ? (
                                <span className='inline-block mt-2 px-3 py-1 bg-green-100 text-green-600 rounded-full text-sm font-medium'>
                                    ✓ Available Now
                                </span>
                            ) : (
                                <span className='inline-block mt-2 px-3 py-1 bg-red-100 text-red-600 rounded-full text-sm font-medium'>
                                    Currently Unavailable
                                </span>
                            )}
                        </div>

                        <hr className='border-borderColor my-6' />

                        {/* Car Specifications */}
                        <div className='grid grid-cols-2 sm:grid-cols-4 gap-4'>
                            {[
                                { icon: assets.users_icon, text: `${car.seating_capacity} Seats` },
                                { icon: assets.fuel_icon, text: car.fuel_type },
                                { icon: assets.car_icon, text: car.transmission },
                                { icon: assets.location_icon, text: getCarCity() } // 🔥 FIXED
                            ].map(({ icon, text }, index) => (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.4, delay: 0.1 * index }}
                                    key={text}
                                    className='flex flex-col items-center bg-light p-4 rounded-lg'
                                >
                                    <img src={icon} alt="" className='h-5 mb-2' />
                                    <span className='text-sm text-center'>{text}</span>
                                </motion.div>
                            ))}
                        </div>
                        {/* 🔥 NEW: Full Address Section */}
                        {car.address && (
                        <div className='mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200'>
                            <h2 className='text-sm font-medium text-blue-900 mb-2 flex items-center gap-2'>
                            <span>📍</span>
                            Pickup Address
                            </h2>
                            <p className='text-sm text-blue-800'>{car.address}</p>
                        </div>
                        )}

                        {/* Description */}
                        <div>
                            <h1 className='text-xl font-medium mb-3'>Description</h1>
                            <p className='text-gray-500 leading-relaxed'>{car.description}</p>
                        </div>

                        {/* Features */}
                        <div>
                            <h1 className='text-xl font-medium mb-3'>Features</h1>
                            <ul className='grid grid-cols-1 sm:grid-cols-2 gap-2'>
                                {[
                                    "360 Camera",
                                    "Bluetooth",
                                    "GPS Navigation",
                                    "Heated Seats",
                                    "Backup Camera"
                                ].map((item) => (
                                    <li key={item} className='flex items-center text-gray-500'>
                                        <img src={assets.check_icon} className='h-4 mr-2' alt="" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </motion.div>
                </motion.div>

                {/* Right: Booking Form */}
                <motion.form
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    onSubmit={handleSubmit}
                    className='shadow-lg h-max sticky top-18 rounded-xl p-6 space-y-6 text-gray-500 border border-borderColor'
                >
                    {/* Price */}
                    <div>
                        <p className='flex items-center justify-between text-2xl text-gray-800 font-semibold'>
                            {currency}{car.pricePerDay}
                            <span className='text-base text-gray-400 font-normal'>per day</span>
                        </p>
                        {days > 0 && (
                            <p className='text-sm text-gray-500 mt-2'>
                                {days} {days === 1 ? 'day' : 'days'} • Total: {currency}{totalPrice}
                            </p>
                        )}
                    </div>

                    <hr className='border-borderColor' />

                    {/* Pickup Date */}
                    <div className='flex flex-col gap-2'>
                        <label htmlFor="pickup-date" className='font-medium'>
                            Pickup Date
                        </label>
                        <input
                            value={pickupDate}
                            onChange={(e) => setPickupDate(e.target.value)}
                            type="date"
                            className='border border-borderColor px-3 py-2 rounded-lg outline-none focus:border-primary transition-colors'
                            required
                            id='pickup-date'
                            min={new Date().toISOString().split('T')[0]}
                            disabled={isBookingLoading}
                        />
                    </div>

                    {/* Return Date */}
                    <div className='flex flex-col gap-2'>
                        <label htmlFor="return-date" className='font-medium'>
                            Return Date
                        </label>
                        <input
                            value={returnDate}
                            onChange={(e) => setReturnDate(e.target.value)}
                            type="date"
                            className='border border-borderColor px-3 py-2 rounded-lg outline-none focus:border-primary transition-colors'
                            required
                            id='return-date'
                            min={pickupDate || new Date().toISOString().split('T')[0]}
                            disabled={isBookingLoading}
                        />
                    </div>

                    {/* Book Button */}
                    <button
                        type="submit"
                        disabled={isBookingLoading || !car.isAvailable}
                        className='w-full bg-primary hover:bg-primary-dull transition-all py-3 font-medium text-white rounded-xl cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed'
                    >
                        {isBookingLoading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Booking...
                            </>
                        ) : !car.isAvailable ? (
                            'Currently Unavailable'
                        ) : (
                            'Book Now'
                        )}
                    </button>

                    <p className='text-center text-sm text-gray-500'>
                        {user 
                            ? "No credit card required to reserve" 
                            : "Please login to book this car"}
                    </p>
                </motion.form>
            </div>
        </div>
    )
}

export default CarDetails