
import React, { useState, useEffect } from 'react'
import Title from '../components/Title'
import { assets } from '../assets/assets'
import CarCard from '../components/CarCard'
import { useSearchParams, useLocation, useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'
import { motion } from 'motion/react'
import { Loader2 } from 'lucide-react'

const Cars = () => {
    const [searchParams] = useSearchParams()
    const location = useLocation()
    const navigate = useNavigate()

    const pickupLocation = searchParams.get('pickupLocation')
    const pickupDate = searchParams.get('pickupDate')
    const returnDate = searchParams.get('returnDate')

    const { cars, axios } = useAppContext()

    const [inputValue, setInputValue] = useState('')
    const [filteredCars, setFilteredCars] = useState([])
    const [isLoading, setIsLoading] = useState(false)

    const isSearchData = pickupLocation && pickupDate && returnDate

    /* -------------------- TEXT FILTER -------------------- */
    const applyFilter = () => {
        if (!inputValue) {
            setFilteredCars(cars)
            return
        }

        const search = inputValue.toLowerCase()
        const filtered = cars.filter(car =>
            car.brand.toLowerCase().includes(search) ||
            car.model.toLowerCase().includes(search) ||
            car.category.toLowerCase().includes(search) ||
            car.transmission.toLowerCase().includes(search) ||
            car.fuel_type.toLowerCase().includes(search) ||
            car.location.toLowerCase().includes(search)
        )

        setFilteredCars(filtered)
    }

    /* -------------------- AVAILABILITY SEARCH -------------------- */
    const searchCarAvailability = async () => {
        try {
            setIsLoading(true)

            const { data } = await axios.post(
                '/api/bookings/check-availability',
                { location: pickupLocation, pickupDate, returnDate }
            )

            if (data.success) {
                setFilteredCars(data.availableCars)
                if (!data.availableCars.length) {
                    toast.error('No cars available')
                }
            } else {
                toast.error(data.message || 'Search failed')
            }
        } catch (err) {
            toast.error('Failed to check availability')
        } finally {
            setIsLoading(false)
        }
    }

    /* -------------------- EFFECT 1: INITIAL LOAD -------------------- */
    useEffect(() => {
        if (isSearchData) {
            searchCarAvailability()
        } else if (cars.length > 0) {
            setFilteredCars(cars)
        }
    }, [cars, isSearchData, pickupLocation, pickupDate, returnDate])

    /* -------------------- EFFECT 2: SEARCH INPUT -------------------- */
    useEffect(() => {
        if (!isSearchData && cars.length > 0) {
            applyFilter()
        }
    }, [inputValue])

    return (
        <div>
            {/* -------------------- HEADER -------------------- */}
            <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6 }}
                className="flex flex-col items-center py-20 bg-light max-md:px-4"
            >
                <Title
                    title="Available Cars"
                    subTitle="Browse our selection of premium vehicles available for your next adventure"
                />

                <div className="flex items-center bg-white px-4 mt-6 max-w-140 w-full h-12 rounded-full shadow">
                    <img src={assets.search_icon} className="w-4.5 h-4.5 mr-2" />
                    <input
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        disabled={isLoading}
                        placeholder="Search by make, model, category, or features"
                        className="w-full h-full outline-none text-gray-500"
                    />
                </div>
            </motion.div>

            {/* -------------------- CONTENT -------------------- */}
            <div className="px-6 md:px-16 lg:px-24 xl:px-32 mt-10">
                {/* -------------------- HEADER -------------------- */}
                <div className="flex justify-between xl:px-20 max-w-7xl mx-auto mb-4">
                    <p className="text-gray-500">
                        {isLoading ? 'Searching...' : `Showing ${filteredCars.length} Cars`}
                    </p>

                    {isSearchData && !isLoading && (
                        <button
                            onClick={() => navigate('/cars')}
                            className="text-sm text-primary hover:underline"
                        >
                            Clear filters
                        </button>
                    )}
                </div>

                {/* -------------------- GRID -------------------- */}
                {isLoading ? (
                    <div className="flex justify-center min-h-[40vh]">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                ) : filteredCars.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-gray-400 text-lg">No cars found</p>
                    </div>
                ) : (
                    <motion.div
                        key={location.pathname}   // 🔥 FIX 1: FORCE REMOUNT
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-4 xl:px-20 max-w-7xl mx-auto mb-12"
                    >
                        {filteredCars.map((car, index) => (
                            <motion.div
                                key={car._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: index * 0.1 }}
                            >
                                <CarCard car={car} />
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </div>
        </div>
    )
}

export default Cars
