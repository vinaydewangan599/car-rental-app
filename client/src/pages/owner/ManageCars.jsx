
// import React, { useState, useEffect } from 'react'
// import { assets } from '../../assets/assets'
// import Title from '../../components/owner/Title'
// import { useAppContext } from '../../context/AppContext'
// import toast from 'react-hot-toast'
// import { Loader2 } from 'lucide-react'

// const ManageCars = () => {
//     const { axios, currency } = useAppContext()
//     const [cars, setCars] = useState([])
//     const [isLoading, setIsLoading] = useState(true)
//     const [actionLoading, setActionLoading] = useState(null) // Track which car action is loading

//     // Fetch owner's cars
//     const fetchOwnerCars = async () => {
//         try {
//             setIsLoading(true)
//             const { data } = await axios.get('/api/owners/cars')
            
//             if (data.success) {
//                 setCars(data.cars)
//             } else {
//                 toast.error(data.message || "Failed to load cars")
//             }
//         } catch (error) {
//             console.error("Fetch cars error:", error)
//             toast.error(error.response?.data?.message || "Failed to load cars")
//         } finally {
//             setIsLoading(false)
//         }
//     }

//     useEffect(() => {
//         fetchOwnerCars()
//     }, [])

//     // Toggle car availability - Updated endpoint
//     const toggleCarAvailability = async (carId) => {
//         try {
//             setActionLoading(carId)
            
//             // Updated endpoint to match backend
//             const { data } = await axios.patch(`/api/owners/cars/${carId}/toggle-availability`)
            
//             if (data.success) {
//                 toast.success(data.message || "Availability updated")
//                 // Update local state instead of refetching
//                 setCars(prevCars => 
//                     prevCars.map(car => 
//                         car._id === carId 
//                             ? { ...car, isAvailable: data.isAvailable } 
//                             : car
//                     )
//                 )
//             } else {
//                 toast.error(data.message || "Failed to update availability")
//             }
//         } catch (error) {
//             console.error("Toggle availability error:", error)
//             toast.error(error.response?.data?.message || "Failed to update availability")
//         } finally {
//             setActionLoading(null)
//         }
//     }

//     // Delete car - Updated to use DELETE method
//     const deleteCar = async (carId) => {
//         const confirmed = window.confirm(
//             "Are you sure you want to remove this car? This action cannot be undone."
//         )
        
//         if (!confirmed) return

//         try {
//             setActionLoading(carId)
            
//             // Updated to use DELETE method
//             const { data } = await axios.delete(`/api/owners/cars/${carId}`)
            
//             if (data.success) {
//                 toast.success(data.message || "Car deleted successfully")
//                 // Remove car from local state
//                 setCars(prevCars => prevCars.filter(car => car._id !== carId))
//             } else {
//                 toast.error(data.message || "Failed to delete car")
//             }
//         } catch (error) {
//             console.error("Delete car error:", error)
//             toast.error(error.response?.data?.message || "Failed to delete car")
//         } finally {
//             setActionLoading(null)
//         }
//     }

//     if (isLoading) {
//         return (
//             <div className='px-4 pt-10 md:px-10 w-full flex items-center justify-center min-h-[60vh]'>
//                 <Loader2 className="w-8 h-8 animate-spin text-primary" />
//             </div>
//         )
//     }

//     return (
//         <div className='px-4 pt-10 md:px-10 w-full'>
//             <Title 
//                 title="Manage Cars" 
//                 subTitle="View all listed cars, update their details, or remove them from the booking platform." 
//             />
            
//             {cars.length === 0 ? (
//                 <div className='text-center py-12 border border-borderColor rounded-md mt-6'>
//                     <p className='text-gray-400 mb-4'>No cars listed yet</p>
//                     <a 
//                         href="/owner/add-car" 
//                         className='text-primary hover:underline'
//                     >
//                         Add your first car
//                     </a>
//                 </div>
//             ) : (
//                 <div className='max-w-3xl w-full rounded-md overflow-x-auto border border-borderColor mt-6'>
//                     <table className='w-full border-collapse text-left text-sm text-gray-600'>
//                         <thead className='text-gray-500 bg-gray-50'>
//                             <tr>
//                                 <th className="p-3 font-medium">Car</th>
//                                 <th className="p-3 font-medium max-md:hidden">Category</th>
//                                 <th className="p-3 font-medium">Price</th>
//                                 <th className="p-3 font-medium max-md:hidden">Status</th>
//                                 <th className="p-3 font-medium">Actions</th>
//                             </tr>
//                         </thead>
//                         <tbody>
//                             {cars.map((car, index) => (
//                                 <tr 
//                                     key={car._id} 
//                                     className='border-t border-borderColor hover:bg-gray-50 transition-colors'
//                                 >
//                                     <td className='p-3 flex items-center gap-3'>
//                                         <img 
//                                             src={car.image} 
//                                             alt={`${car.brand} ${car.model}`} 
//                                             className="h-12 w-12 aspect-square rounded-md object-cover" 
//                                         />
//                                         <div className='max-md:hidden'>
//                                             <p className='font-medium'>{car.brand} {car.model}</p>
//                                             <p className='text-xs text-gray-500'>
//                                                 {car.seating_capacity} seats • {car.transmission}
//                                             </p>
//                                         </div>
//                                     </td>
//                                     <td className='p-3 max-md:hidden'>{car.category}</td>
//                                     <td className='p-3 font-medium'>{currency}{car.pricePerDay}/day</td>
//                                     <td className='p-3 max-md:hidden'>
//                                         <span 
//                                             className={`px-3 py-1 rounded-full text-xs font-medium ${
//                                                 car.isAvailable 
//                                                     ? 'bg-green-100 text-green-600' 
//                                                     : 'bg-red-100 text-red-600'
//                                             }`}
//                                         >
//                                             {car.isAvailable ? "Available" : "Unavailable"}
//                                         </span>
//                                     </td>
//                                     <td className='p-3'>
//                                         <div className='flex items-center gap-2'>
//                                             {actionLoading === car._id ? (
//                                                 <Loader2 className="w-4 h-4 animate-spin text-primary" />
//                                             ) : (
//                                                 <>
//                                                     <button
//                                                         onClick={() => toggleCarAvailability(car._id)}
//                                                         className='hover:scale-110 transition-transform'
//                                                         title={car.isAvailable ? "Mark as unavailable" : "Mark as available"}
//                                                     >
//                                                         <img 
//                                                             src={car.isAvailable ? assets.eye_close_icon : assets.eye_icon} 
//                                                             alt="Toggle availability" 
//                                                             className='cursor-pointer' 
//                                                         />
//                                                     </button>
//                                                     <button
//                                                         onClick={() => deleteCar(car._id)}
//                                                         className='hover:scale-110 transition-transform'
//                                                         title="Delete car"
//                                                     >
//                                                         <img 
//                                                             src={assets.delete_icon} 
//                                                             alt="Delete" 
//                                                             className='cursor-pointer' 
//                                                         />
//                                                     </button>
//                                                 </>
//                                             )}
//                                         </div>
//                                     </td>
//                                 </tr>
//                             ))}
//                         </tbody>
//                     </table>
//                 </div>
//             )}
//         </div>
//     )
// }

// export default ManageCars

import React, { useState, useEffect } from 'react'
import { assets } from '../../assets/assets'
import Title from '../../components/owner/Title'
import { useAppContext } from '../../context/AppContext'
import { useSocket } from '../../context/SocketContext' // 🔥 ADD THIS
import toast from 'react-hot-toast'
import { Loader2 } from 'lucide-react'

const ManageCars = () => {
    const { axios, currency, user } = useAppContext()
    const { socket } = useSocket() // 🔥 ADD THIS
    const [cars, setCars] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [actionLoading, setActionLoading] = useState(null)

    // Fetch owner's cars
    const fetchOwnerCars = async () => {
        try {
            setIsLoading(true)
            const { data } = await axios.get('/api/owners/cars')
            
            if (data.success) {
                setCars(data.cars)
            } else {
                toast.error(data.message || "Failed to load cars")
            }
        } catch (error) {
            console.error("Fetch cars error:", error)
            toast.error(error.response?.data?.message || "Failed to load cars")
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchOwnerCars()
    }, [])

    // 🔥 REAL-TIME UPDATES - Listen for car events
    useEffect(() => {
        if (!socket || !user) return

        console.log('🔌 Setting up real-time listeners in ManageCars')

        // Listen for car-added event (when owner adds a car)
        socket.on('car-added', (data) => {
            console.log('🔔 ManageCars: car-added event received', data)
            // Check if this car belongs to current owner
            if (data.car.owner === user._id) {
                setCars(prev => [data.car, ...prev])
                toast.success('Car added successfully!', { icon: '🚗' })
            }
        })

        // Listen for car-availability-changed
        socket.on('car-availability-changed', (data) => {
            console.log('🔔 ManageCars: car-availability-changed event received', data)
            setCars(prev => prev.map(car => 
                car._id === data.carId 
                    ? { ...car, isAvailable: data.isAvailable }
                    : car
            ))
        })

        // Listen for car-deleted
        socket.on('car-deleted', (data) => {
            console.log('🔔 ManageCars: car-deleted event received', data)
            setCars(prev => prev.filter(car => car._id !== data.carId))
        })

        // Cleanup
        return () => {
            console.log('🧹 Cleaning up ManageCars listeners')
            socket.off('car-added')
            socket.off('car-availability-changed')
            socket.off('car-deleted')
        }
    }, [socket, user])

    // Toggle car availability
    const toggleCarAvailability = async (carId) => {
        try {
            setActionLoading(carId)
            
            const { data } = await axios.patch(`/api/owners/cars/${carId}/toggle-availability`)
            
            if (data.success) {
                toast.success(data.message || "Availability updated")
                // Real-time update will be handled by socket event
            } else {
                toast.error(data.message || "Failed to update availability")
            }
        } catch (error) {
            console.error("Toggle availability error:", error)
            toast.error(error.response?.data?.message || "Failed to update availability")
        } finally {
            setActionLoading(null)
        }
    }

    // Delete car
    const deleteCar = async (carId) => {
        const confirmed = window.confirm(
            "Are you sure you want to remove this car? This action cannot be undone."
        )
        
        if (!confirmed) return

        try {
            setActionLoading(carId)
            
            const { data } = await axios.delete(`/api/owners/cars/${carId}`)
            
            if (data.success) {
                toast.success(data.message || "Car deleted successfully")
                // Real-time update will be handled by socket event
            } else {
                toast.error(data.message || "Failed to delete car")
            }
        } catch (error) {
            console.error("Delete car error:", error)
            toast.error(error.response?.data?.message || "Failed to delete car")
        } finally {
            setActionLoading(null)
        }
    }

    if (isLoading) {
        return (
            <div className='px-4 pt-10 md:px-10 w-full flex items-center justify-center min-h-[60vh]'>
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className='px-4 pt-10 md:px-10 w-full'>
            <Title 
                title="Manage Cars" 
                subTitle="View all listed cars, update their details, or remove them from the booking platform." 
            />
            
            {cars.length === 0 ? (
                <div className='text-center py-12 border border-borderColor rounded-md mt-6'>
                    <p className='text-gray-400 mb-4'>No cars listed yet</p>
                    <a 
                        href="/owner/add-car" 
                        className='text-primary hover:underline'
                    >
                        Add your first car
                    </a>
                </div>
            ) : (
                <div className='max-w-3xl w-full rounded-md overflow-x-auto border border-borderColor mt-6'>
                    <table className='w-full border-collapse text-left text-sm text-gray-600'>
                        <thead className='text-gray-500 bg-gray-50'>
                            <tr>
                                <th className="p-3 font-medium">Car</th>
                                <th className="p-3 font-medium max-md:hidden">Category</th>
                                <th className="p-3 font-medium">Price</th>
                                <th className="p-3 font-medium max-md:hidden">Status</th>
                                <th className="p-3 font-medium">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cars.map((car, index) => (
                                <tr 
                                    key={car._id} 
                                    className='border-t border-borderColor hover:bg-gray-50 transition-colors'
                                >
                                    <td className='p-3 flex items-center gap-3'>
                                        <img 
                                            src={car.image} 
                                            alt={`${car.brand} ${car.model}`} 
                                            className="h-12 w-12 aspect-square rounded-md object-cover" 
                                        />
                                        <div className='max-md:hidden'>
                                            <p className='font-medium'>{car.brand} {car.model}</p>
                                            <p className='text-xs text-gray-500'>
                                                {car.seating_capacity} seats • {car.transmission}
                                            </p>
                                        </div>
                                    </td>
                                    <td className='p-3 max-md:hidden'>{car.category}</td>
                                    <td className='p-3 font-medium'>{currency}{car.pricePerDay}/day</td>
                                    <td className='p-3 max-md:hidden'>
                                        <span 
                                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                car.isAvailable 
                                                    ? 'bg-green-100 text-green-600' 
                                                    : 'bg-red-100 text-red-600'
                                            }`}
                                        >
                                            {car.isAvailable ? "Available" : "Unavailable"}
                                        </span>
                                    </td>
                                    <td className='p-3'>
                                        <div className='flex items-center gap-2'>
                                            {actionLoading === car._id ? (
                                                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                            ) : (
                                                <>
                                                    <button
                                                        onClick={() => toggleCarAvailability(car._id)}
                                                        className='hover:scale-110 transition-transform'
                                                        title={car.isAvailable ? "Mark as unavailable" : "Mark as available"}
                                                    >
                                                        <img 
                                                            src={car.isAvailable ? assets.eye_close_icon : assets.eye_icon} 
                                                            alt="Toggle availability" 
                                                            className='cursor-pointer' 
                                                        />
                                                    </button>
                                                    <button
                                                        onClick={() => deleteCar(car._id)}
                                                        className='hover:scale-110 transition-transform'
                                                        title="Delete car"
                                                    >
                                                        <img 
                                                            src={assets.delete_icon} 
                                                            alt="Delete" 
                                                            className='cursor-pointer' 
                                                        />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

export default ManageCars