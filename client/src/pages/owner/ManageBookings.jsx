
import React, { useState, useEffect } from 'react'
import Title from '../../components/owner/Title'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'
import { Loader2 } from 'lucide-react'

const ManageBookings = () => {
    const { axios, currency } = useAppContext()
    const [bookings, setBookings] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [actionLoading, setActionLoading] = useState(null)

    // Fetch owner's bookings
    const fetchOwnerBookings = async () => {
        try {
            setIsLoading(true)
            const { data } = await axios.get('/api/bookings/owner')
            
            if (data.success) {
                setBookings(data.bookings)
            } else {
                toast.error(data.message || "Failed to load bookings")
            }
        } catch (error) {
            console.error("Fetch bookings error:", error)
            toast.error(error.response?.data?.message || "Failed to load bookings")
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchOwnerBookings()
    }, [])

    // Change booking status - Updated endpoint
    const changeBookingStatus = async (bookingId, newStatus) => {
        if (!newStatus || newStatus === 'pending') return

        try {
            setActionLoading(bookingId)
            
            // Updated endpoint to match backend
            const { data } = await axios.patch('/api/bookings/status', { 
                bookingId, 
                status: newStatus 
            })
            
            if (data.success) {
                toast.success(data.message || "Booking status updated")
                // Update local state
                setBookings(prevBookings =>
                    prevBookings.map(booking =>
                        booking._id === bookingId
                            ? { ...booking, status: newStatus }
                            : booking
                    )
                )
            } else {
                toast.error(data.message || "Failed to update status")
            }
        } catch (error) {
            console.error("Change status error:", error)
            toast.error(error.response?.data?.message || "Failed to update status")
        } finally {
            setActionLoading(null)
        }
    }

    // Format date helper
    const formatDate = (dateString) => {
        const date = new Date(dateString)
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
        })
    }

    // Get status color
    const getStatusColor = (status) => {
        switch (status) {
            case 'confirmed':
                return 'bg-green-100 text-green-600'
            case 'pending':
                return 'bg-yellow-100 text-yellow-600'
            case 'cancelled':
                return 'bg-red-100 text-red-600'
            default:
                return 'bg-gray-100 text-gray-600'
        }
    }

    // Get booking status badge
    const getBookingTimingStatus = (booking) => {
        const now = new Date()
        const pickupDate = new Date(booking.pickupDate)
        const returnDate = new Date(booking.returnDate)

        if (returnDate < now) {
            return { text: 'Past', color: 'text-gray-500' }
        } else if (pickupDate <= now && returnDate >= now) {
            return { text: 'Active', color: 'text-blue-600' }
        } else {
            return { text: 'Upcoming', color: 'text-purple-600' }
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
                title="Manage Bookings" 
                subTitle="Track all customer bookings, approve or cancel requests, and manage booking statuses." 
            />
            
            {bookings.length === 0 ? (
                <div className='text-center py-12 border border-borderColor rounded-md mt-6'>
                    <p className='text-gray-400'>No bookings yet</p>
                </div>
            ) : (
                <div className='max-w-4xl w-full rounded-md overflow-x-auto border border-borderColor mt-6'>
                    <table className='w-full border-collapse text-left text-sm text-gray-600'>
                        <thead className='text-gray-500 bg-gray-50'>
                            <tr>
                                <th className="p-3 font-medium">Car</th>
                                <th className="p-3 font-medium max-md:hidden">Customer</th>
                                <th className="p-3 font-medium max-md:hidden">Date Range</th>
                                <th className="p-3 font-medium">Total</th>
                                <th className="p-3 font-medium max-md:hidden">Timing</th>
                                <th className="p-3 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bookings.map((booking) => {
                                const timingStatus = getBookingTimingStatus(booking)
                                const isPastBooking = timingStatus.text === 'Past'
                                
                                return (
                                    <tr 
                                        key={booking._id} 
                                        className='border-t border-borderColor hover:bg-gray-50 transition-colors'
                                    >
                                        <td className='p-3 flex items-center gap-3'>
                                            <img 
                                                src={booking.car?.image} 
                                                alt={`${booking.car?.brand} ${booking.car?.model}`}
                                                className='h-12 w-12 aspect-square rounded-md object-cover' 
                                            />
                                            <div className='max-md:hidden'>
                                                <p className='font-medium'>
                                                    {booking.car?.brand} {booking.car?.model}
                                                </p>
                                                <p className='text-xs text-gray-500'>
                                                    {booking.car?.location}
                                                </p>
                                            </div>
                                        </td>
                                        
                                        <td className='p-3 max-md:hidden'>
                                            <p className='font-medium'>{booking.user?.name}</p>
                                            <p className='text-xs text-gray-500'>{booking.user?.email}</p>
                                        </td>
                                        
                                        <td className='p-3 max-md:hidden'>
                                            <p className='text-xs'>
                                                {formatDate(booking.pickupDate)}
                                            </p>
                                            <p className='text-xs text-gray-500'>to</p>
                                            <p className='text-xs'>
                                                {formatDate(booking.returnDate)}
                                            </p>
                                        </td>
                                        
                                        <td className='p-3 font-medium'>
                                            {currency}{booking.price}
                                        </td>
                                        
                                        <td className='p-3 max-md:hidden'>
                                            <span className={`text-xs font-medium ${timingStatus.color}`}>
                                                {timingStatus.text}
                                            </span>
                                        </td>
                                        
                                        <td className='p-3'>
                                            {booking.status === 'pending' && !isPastBooking ? (
                                                <div className='relative'>
                                                    {actionLoading === booking._id ? (
                                                        <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                                    ) : (
                                                        <select 
                                                            onChange={(e) => changeBookingStatus(booking._id, e.target.value)} 
                                                            value={booking.status} 
                                                            className='px-2 py-1.5 text-gray-600 border border-borderColor rounded-md outline-none focus:border-primary transition-colors cursor-pointer'
                                                        >
                                                            <option value="pending">Pending</option>
                                                            <option value="confirmed">Confirm</option>
                                                            <option value="cancelled">Cancel</option>
                                                        </select>
                                                    )}
                                                </div>
                                            ) : (
                                                <span 
                                                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusColor(booking.status)}`}
                                                >
                                                    {booking.status}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}

export default ManageBookings