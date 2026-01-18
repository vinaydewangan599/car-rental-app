
// import React, { useState, useEffect } from 'react'
// import Title from '../../components/owner/Title'
// import { useAppContext } from '../../context/AppContext'
// import toast from 'react-hot-toast'
// import { Loader2 } from 'lucide-react'

// const ManageBookings = () => {
//     const { axios, currency } = useAppContext()
//     const [bookings, setBookings] = useState([])
//     const [isLoading, setIsLoading] = useState(true)
//     const [actionLoading, setActionLoading] = useState(null)

//     // Fetch owner's bookings
//     const fetchOwnerBookings = async () => {
//         try {
//             setIsLoading(true)
//             const { data } = await axios.get('/api/bookings/owner')
            
//             if (data.success) {
//                 setBookings(data.bookings)
//             } else {
//                 toast.error(data.message || "Failed to load bookings")
//             }
//         } catch (error) {
//             console.error("Fetch bookings error:", error)
//             toast.error(error.response?.data?.message || "Failed to load bookings")
//         } finally {
//             setIsLoading(false)
//         }
//     }

//     useEffect(() => {
//         fetchOwnerBookings()
//     }, [])

//     // Change booking status - Updated endpoint
//     const changeBookingStatus = async (bookingId, newStatus) => {
//         if (!newStatus || newStatus === 'pending') return

//         try {
//             setActionLoading(bookingId)
            
//             // Updated endpoint to match backend
//             const { data } = await axios.patch('/api/bookings/status', { 
//                 bookingId, 
//                 status: newStatus 
//             })
            
//             if (data.success) {
//                 toast.success(data.message || "Booking status updated")
//                 // Update local state
//                 setBookings(prevBookings =>
//                     prevBookings.map(booking =>
//                         booking._id === bookingId
//                             ? { ...booking, status: newStatus }
//                             : booking
//                     )
//                 )
//             } else {
//                 toast.error(data.message || "Failed to update status")
//             }
//         } catch (error) {
//             console.error("Change status error:", error)
//             toast.error(error.response?.data?.message || "Failed to update status")
//         } finally {
//             setActionLoading(null)
//         }
//     }

//     // Format date helper
//     const formatDate = (dateString) => {
//         const date = new Date(dateString)
//         return date.toLocaleDateString('en-US', { 
//             month: 'short', 
//             day: 'numeric', 
//             year: 'numeric' 
//         })
//     }

//     // Get status color
//     const getStatusColor = (status) => {
//         switch (status) {
//             case 'confirmed':
//                 return 'bg-green-100 text-green-600'
//             case 'pending':
//                 return 'bg-yellow-100 text-yellow-600'
//             case 'cancelled':
//                 return 'bg-red-100 text-red-600'
//             default:
//                 return 'bg-gray-100 text-gray-600'
//         }
//     }

//     // Get booking status badge
//     const getBookingTimingStatus = (booking) => {
//         const now = new Date()
//         const pickupDate = new Date(booking.pickupDate)
//         const returnDate = new Date(booking.returnDate)

//         if (returnDate < now) {
//             return { text: 'Past', color: 'text-gray-500' }
//         } else if (pickupDate <= now && returnDate >= now) {
//             return { text: 'Active', color: 'text-blue-600' }
//         } else {
//             return { text: 'Upcoming', color: 'text-purple-600' }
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
//                 title="Manage Bookings" 
//                 subTitle="Track all customer bookings, approve or cancel requests, and manage booking statuses." 
//             />
            
//             {bookings.length === 0 ? (
//                 <div className='text-center py-12 border border-borderColor rounded-md mt-6'>
//                     <p className='text-gray-400'>No bookings yet</p>
//                 </div>
//             ) : (
//                 <div className='max-w-4xl w-full rounded-md overflow-x-auto border border-borderColor mt-6'>
//                     <table className='w-full border-collapse text-left text-sm text-gray-600'>
//                         <thead className='text-gray-500 bg-gray-50'>
//                             <tr>
//                                 <th className="p-3 font-medium">Car</th>
//                                 <th className="p-3 font-medium max-md:hidden">Customer</th>
//                                 <th className="p-3 font-medium max-md:hidden">Date Range</th>
//                                 <th className="p-3 font-medium">Total</th>
//                                 <th className="p-3 font-medium max-md:hidden">Timing</th>
//                                 <th className="p-3 font-medium">Status</th>
//                             </tr>
//                         </thead>
//                         <tbody>
//                             {bookings.map((booking) => {
//                                 const timingStatus = getBookingTimingStatus(booking)
//                                 const isPastBooking = timingStatus.text === 'Past'
                                
//                                 return (
//                                     <tr 
//                                         key={booking._id} 
//                                         className='border-t border-borderColor hover:bg-gray-50 transition-colors'
//                                     >
//                                         <td className='p-3 flex items-center gap-3'>
//                                             <img 
//                                                 src={booking.car?.image} 
//                                                 alt={`${booking.car?.brand} ${booking.car?.model}`}
//                                                 className='h-12 w-12 aspect-square rounded-md object-cover' 
//                                             />
//                                             <div className='max-md:hidden'>
//                                                 <p className='font-medium'>
//                                                     {booking.car?.brand} {booking.car?.model}
//                                                 </p>
//                                                 <p className='text-xs text-gray-500'>
//                                                     {booking.car?.location}
//                                                 </p>
//                                             </div>
//                                         </td>
                                        
//                                         <td className='p-3 max-md:hidden'>
//                                             <p className='font-medium'>{booking.user?.name}</p>
//                                             <p className='text-xs text-gray-500'>{booking.user?.email}</p>
//                                         </td>
                                        
//                                         <td className='p-3 max-md:hidden'>
//                                             <p className='text-xs'>
//                                                 {formatDate(booking.pickupDate)}
//                                             </p>
//                                             <p className='text-xs text-gray-500'>to</p>
//                                             <p className='text-xs'>
//                                                 {formatDate(booking.returnDate)}
//                                             </p>
//                                         </td>
                                        
//                                         <td className='p-3 font-medium'>
//                                             {currency}{booking.price}
//                                         </td>
                                        
//                                         <td className='p-3 max-md:hidden'>
//                                             <span className={`text-xs font-medium ${timingStatus.color}`}>
//                                                 {timingStatus.text}
//                                             </span>
//                                         </td>
                                        
//                                         <td className='p-3'>
//                                             {booking.status === 'pending' && !isPastBooking ? (
//                                                 <div className='relative'>
//                                                     {actionLoading === booking._id ? (
//                                                         <Loader2 className="w-4 h-4 animate-spin text-primary" />
//                                                     ) : (
//                                                         <select 
//                                                             onChange={(e) => changeBookingStatus(booking._id, e.target.value)} 
//                                                             value={booking.status} 
//                                                             className='px-2 py-1.5 text-gray-600 border border-borderColor rounded-md outline-none focus:border-primary transition-colors cursor-pointer'
//                                                         >
//                                                             <option value="pending">Pending</option>
//                                                             <option value="confirmed">Confirm</option>
//                                                             <option value="cancelled">Cancel</option>
//                                                         </select>
//                                                     )}
//                                                 </div>
//                                             ) : (
//                                                 <span 
//                                                     className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusColor(booking.status)}`}
//                                                 >
//                                                     {booking.status}
//                                                 </span>
//                                             )}
//                                         </td>
//                                     </tr>
//                                 )
//                             })}
//                         </tbody>
//                     </table>
//                 </div>
//             )}
//         </div>
//     )
// }

// export default ManageBookings

import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import { assets } from '../../assets/assets';
import { useSocket } from '../../context/SocketContext';


const ManageBookings = () => {
  const { axios, currency, user } = useAppContext();
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, confirmed, cancelled, completed
    const { socket } = useSocket();

    // 🔥 LISTEN FOR REAL-TIME UPDATES
  useEffect(() => {
    if (!socket) return;

    socket.on(`new-booking:${user._id}`, () => {
      fetchBookings(); // Refresh bookings
    });

    socket.on(`booking-cancelled-by-user:${user._id}`, () => {
      fetchBookings(); // Refresh bookings
    });

    return () => {
      socket.off(`new-booking:${user._id}`);
      socket.off(`booking-cancelled-by-user:${user._id}`);
    };
  }, [socket, user]);




  // Fetch owner bookings
  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      const { data } = await axios.get('/api/bookings/owner');
      
      if (data.success) {
        setBookings(data.bookings);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error('Fetch bookings error:', error);
      toast.error('Failed to fetch bookings');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Change booking status
  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      const { data } = await axios.patch('/api/bookings/status', {
        bookingId,
        status: newStatus
      });
      
      if (data.success) {
        toast.success(`Booking ${newStatus} successfully`);
        fetchBookings(); // Refresh bookings
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error('Update status error:', error);
      toast.error('Failed to update booking status');
    }
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Get status badge color
  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-700';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      case 'completed':
        return 'bg-blue-100 text-blue-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  // 🔥 FIX: Extract city from car object
  const getCarCity = (car) => {
    if (!car) return 'N/A';
    
    // New format with city field
    if (car.city) {
      return car.city;
    }
    
    // Old format fallback (if location is still a string)
    if (typeof car.location === 'string') {
      return car.location;
    }
    
    // If location is GeoJSON but no city field
    return 'Location Available';
  };

  // Filter bookings
  const filteredBookings = filter === 'all' 
    ? bookings 
    : bookings.filter(b => b.status === filter);

  if (isLoading) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className='px-4 py-10 md:px-10 flex-1'>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold mb-2'>Manage Bookings</h1>
        <p className='text-gray-500'>View and manage all bookings for your cars</p>
      </div>

      {/* Filter Tabs */}
      <div className='flex gap-2 mb-6 overflow-x-auto pb-2'>
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg font-medium capitalize whitespace-nowrap transition-colors ${
              filter === status
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {status}
            <span className='ml-2 text-sm'>
              ({status === 'all' ? bookings.length : bookings.filter(b => b.status === status).length})
            </span>
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <div className='text-center py-20 bg-gray-50 rounded-lg'>
          <p className='text-gray-500 text-lg'>No {filter !== 'all' ? filter : ''} bookings found</p>
        </div>
      ) : (
        <div className='space-y-4'>
          {filteredBookings.map((booking) => (
            <div
              key={booking._id}
              className='bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow'
            >
              <div className='grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 md:p-6'>
                {/* Car Image */}
                <div className='lg:col-span-2'>
                  <img
                    src={booking.car?.image || assets.placeholder_car}
                    alt={`${booking.car?.brand} ${booking.car?.model}`}
                    className='w-full h-32 lg:h-full object-cover rounded-lg'
                  />
                </div>

                {/* Car & Booking Details */}
                <div className='lg:col-span-5 space-y-3'>
                  <div>
                    <h3 className='text-lg font-semibold'>
                      {booking.car?.brand} {booking.car?.model}
                    </h3>
                    <p className='text-gray-500 text-sm'>
                      {booking.car?.category} • {booking.car?.year}
                    </p>
                  </div>

                  {/* Dates */}
                  <div className='grid grid-cols-2 gap-3 text-sm'>
                    <div>
                      <p className='text-gray-500'>Pickup</p>
                      <p className='font-medium'>{formatDate(booking.pickupDate)}</p>
                    </div>
                    <div>
                      <p className='text-gray-500'>Return</p>
                      <p className='font-medium'>{formatDate(booking.returnDate)}</p>
                    </div>
                  </div>

                  {/* Car Details */}
                  <div className='flex flex-wrap gap-3 text-sm text-gray-600'>
                    <span className='flex items-center gap-1'>
                      <img src={assets.location_icon} className='h-4' alt="" />
                      {getCarCity(booking.car)}
                    </span>
                    <span className='flex items-center gap-1'>
                      <img src={assets.car_icon} className='h-4' alt="" />
                      {booking.car?.transmission}
                    </span>
                  </div>
                </div>

                {/* Customer Details */}
                <div className='lg:col-span-3 space-y-2 text-sm'>
                  <div>
                    <p className='text-gray-500'>Customer</p>
                    <p className='font-medium'>{booking.user?.name || 'N/A'}</p>
                    <p className='text-gray-600 text-xs'>{booking.user?.email}</p>
                  </div>
                  <div>
                    <p className='text-gray-500'>Total Amount</p>
                    <p className='text-xl font-bold text-gray-800'>
                      {currency}{booking.price}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className='lg:col-span-2 flex flex-col justify-between'>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium capitalize text-center ${getStatusColor(booking.status)}`}>
                    {booking.status}
                  </span>

                  {booking.status === 'pending' && (
                    <div className='space-y-2 mt-4'>
                      <button
                        onClick={() => handleStatusChange(booking._id, 'confirmed')}
                        className='w-full px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm font-medium'
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => handleStatusChange(booking._id, 'cancelled')}
                        className='w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium'
                      >
                        Reject
                      </button>
                    </div>
                  )}

                  {booking.status === 'confirmed' && (
                    <button
                      onClick={() => handleStatusChange(booking._id, 'completed')}
                      className='w-full px-4 py-2 mt-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium'
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageBookings;