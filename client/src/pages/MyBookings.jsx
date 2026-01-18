// import React, { useEffect, useState } from "react";
// import { assets } from "../assets/assets";
// import Title from "../components/Title";
// import { useAppContext } from "../context/AppContext";
// import toast from "react-hot-toast";
// import { motion } from "motion/react";
// import { Loader2 } from "lucide-react";

// const MyBookings = () => {
//   const { axios, user, currency, navigate } = useAppContext();

//   const [bookings, setBookings] = useState([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [cancellingId, setCancellingId] = useState(null);

//   /* ================= FETCH BOOKINGS ================= */
//   const fetchMyBookings = async () => {
//     try {
//       setIsLoading(true);
//       const res = await axios.get("/api/bookings/user");

//       if (res.data.success) {
//         setBookings(res.data.bookings);
//       } else {
//         toast.error(res.data.message || "Failed to load bookings");
//       }
//     } catch (error) {
//       toast.error(error.response?.data?.message || "Server error");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (user) fetchMyBookings();
//   }, [user]);

//   /* ================= CANCEL BOOKING ================= */
//   const handleCancelBooking = async (bookingId) => {
//     if (!window.confirm("Are you sure you want to cancel this booking?")) return;

//     try {
//       setCancellingId(bookingId);
//       const res = await axios.patch("/api/bookings/cancel", { bookingId });

//       if (res.data.success) {
//         toast.success("Booking cancelled");
//         setBookings((prev) =>
//           prev.map((b) =>
//             b._id === bookingId ? { ...b, status: "cancelled" } : b
//           )
//         );
//       } else {
//         toast.error(res.data.message);
//       }
//     } catch (error) {
//       toast.error(error.response?.data?.message || "Cancel failed");
//     } finally {
//       setCancellingId(null);
//     }
//   };

//   /* ================= HELPERS ================= */
//   const formatDate = (date) =>
//     new Date(date).toLocaleDateString("en-IN", {
//       day: "numeric",
//       month: "short",
//       year: "numeric",
//     });

//   const statusStyle = (status) => {
//     if (status === "confirmed") return "bg-green-100 text-green-600";
//     if (status === "pending") return "bg-yellow-100 text-yellow-600";
//     if (status === "cancelled") return "bg-red-100 text-red-600";
//     return "bg-gray-100 text-gray-600";
//   };

//   const canCancel = (booking) => {
//     if (booking.status !== "pending") return false;
//     return new Date(booking.pickupDate) > new Date();
//   };

//   /* ================= LOADER ================= */
//   if (isLoading) {
//     return (
//       <div className="flex items-center justify-center min-h-screen">
//         <Loader2 className="w-8 h-8 animate-spin text-primary" />
//       </div>
//     );
//   }

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 30 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.6 }}
//       className="px-6 md:px-16 lg:px-24 xl:px-32 2xl:px-48 mt-16 mb-12 text-sm max-w-7xl"
//     >
//       <Title
//         title="My Bookings"
//         subTitle="View and manage your car bookings"
//         align="left"
//       />

//       {bookings.length === 0 ? (
//         <div className="text-center py-20 border rounded-lg mt-12">
//           <p className="text-gray-400 text-lg mb-4">No bookings yet</p>
//           <button
//             onClick={() => navigate("/cars")}
//             className="text-primary hover:underline"
//           >
//             Browse cars
//           </button>
//         </div>
//       ) : (
//         bookings.map((booking, index) => (
//           <motion.div
//             key={booking._id}
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.4, delay: index * 0.1 }}
//             className="grid grid-cols-1 md:grid-cols-4 gap-6 p-6 border rounded-lg mt-6 hover:shadow-md"
//           >
//             {/* CAR INFO */}
//             <div>
//               <div className="rounded-md overflow-hidden mb-3">
//                 <img
//                   src={booking.car?.image}
//                   alt=""
//                   className="w-full aspect-video object-cover"
//                 />
//               </div>
//               <p className="text-lg font-medium">
//                 {booking.car?.brand} {booking.car?.model}
//               </p>
//               <p className="text-gray-500">
//                 {booking.car?.year} • {booking.car?.category} •{" "}
//                 {booking.car?.location}
//               </p>
//             </div>

//             {/* BOOKING INFO */}
//             <div className="md:col-span-2">
//               <div className="flex items-center gap-2 flex-wrap">
//                 <span className="px-3 py-1 bg-light rounded">
//                   Booking #{index + 1}
//                 </span>
//                 <span
//                   className={`px-3 py-1 text-xs rounded-full capitalize ${statusStyle(
//                     booking.status
//                   )}`}
//                 >
//                   {booking.status}
//                 </span>
//               </div>

//               <div className="flex items-start gap-2 mt-4">
//                 <img
//                   src={assets.calendar_icon_colored}
//                   alt=""
//                   className="w-4 h-4 mt-1"
//                 />
//                 <div>
//                   <p className="text-gray-500 text-xs">Rental Period</p>
//                   <p className="font-medium">
//                     {formatDate(booking.pickupDate)} -{" "}
//                     {formatDate(booking.returnDate)}
//                   </p>
//                 </div>
//               </div>

//               <div className="flex items-start gap-2 mt-3">
//                 <img
//                   src={assets.location_icon_colored}
//                   alt=""
//                   className="w-4 h-4 mt-1"
//                 />
//                 <div>
//                   <p className="text-gray-500 text-xs">Pick-up Location</p>
//                   <p className="font-medium">{booking.car?.location}</p>
//                 </div>
//               </div>

//               {canCancel(booking) && (
//                 <button
//                   onClick={() => handleCancelBooking(booking._id)}
//                   disabled={cancellingId === booking._id}
//                   className="mt-4 px-4 py-2 text-sm border border-red-200 text-red-600 hover:bg-red-50 rounded-md disabled:opacity-50 flex items-center gap-2"
//                 >
//                   {cancellingId === booking._id ? (
//                     <>
//                       <Loader2 className="w-4 h-4 animate-spin" />
//                       Cancelling...
//                     </>
//                   ) : (
//                     "Cancel Booking"
//                   )}
//                 </button>
//               )}
//             </div>

//             {/* PRICE */}
//             <div className="text-right text-gray-500">
//               <p className="text-xs">Total Price</p>
//               <p className="text-2xl font-semibold text-primary">
//                 {currency}
//                 {booking.price}
//               </p>
//               <p className="text-xs">
//                 Booked on {formatDate(booking.createdAt)}
//               </p>
//             </div>
//           </motion.div>
//         ))
//       )}
//     </motion.div>
//   );
// };

// export default MyBookings;

import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { assets } from '../assets/assets';
import { useSocket } from '../context/SocketContext'; 

const MyBookings = () => {
  const { axios, currency, user } = useAppContext();
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
    const { socket } = useSocket();

    // 🔥 LISTEN FOR REAL-TIME UPDATES
  useEffect(() => {
    if (!socket) return;

    socket.on(`booking-updated:${user._id}`, () => {
      fetchBookings(); // Refresh bookings
    });

    return () => {
      socket.off(`booking-updated:${user._id}`);
    };
  }, [socket, user]);

  // Fetch user bookings
  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      const { data } = await axios.get('/api/bookings/user');
      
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

  // Cancel booking
  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      const { data } = await axios.patch('/api/bookings/cancel', { bookingId });
      
      if (data.success) {
        toast.success('Booking cancelled successfully');
        fetchBookings(); // Refresh bookings
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error('Cancel booking error:', error);
      toast.error('Failed to cancel booking');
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

  if (isLoading) {
    return (
      <div className='flex items-center justify-center min-h-screen'>
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className='px-6 md:px-16 lg:px-24 xl:px-32 py-12 min-h-screen'>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className='text-3xl font-bold mb-8'>My Bookings</h1>

        {bookings.length === 0 ? (
          <div className='text-center py-20'>
            <p className='text-gray-500 text-lg mb-4'>You haven't made any bookings yet</p>
            <button
              onClick={() => window.location.href = '/cars'}
              className='px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dull transition-colors'
            >
              Browse Cars
            </button>
          </div>
        ) : (
          <div className='space-y-6'>
            {bookings.map((booking, index) => (
              <motion.div
                key={booking._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className='bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200'
              >
                <div className='grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 p-4 md:p-6'>
                  {/* Car Image */}
                  <div className='md:col-span-3'>
                    <img
                      src={booking.car?.image || assets.placeholder_car}
                      alt={`${booking.car?.brand} ${booking.car?.model}`}
                      className='w-full h-48 md:h-full object-cover rounded-lg'
                    />
                  </div>

                  {/* Booking Details */}
                  <div className='md:col-span-6 space-y-3'>
                    <div>
                      <h3 className='text-xl font-semibold'>
                        {booking.car?.brand} {booking.car?.model}
                      </h3>
                      <p className='text-gray-500 text-sm'>
                        {booking.car?.category} • {booking.car?.year}
                      </p>
                    </div>

                    {/* Booking Info */}
                    <div className='grid grid-cols-2 gap-4 text-sm'>
                      <div>
                        <p className='text-gray-500'>Pickup Date</p>
                        <p className='font-medium'>{formatDate(booking.pickupDate)}</p>
                      </div>
                      <div>
                        <p className='text-gray-500'>Return Date</p>
                        <p className='font-medium'>{formatDate(booking.returnDate)}</p>
                      </div>
                    </div>

                    {/* Car Specs */}
                    <div className='flex flex-wrap gap-4 text-sm text-gray-600'>
                      <span className='flex items-center gap-1'>
                        <img src={assets.users_icon} className='h-4' alt="" />
                        {booking.car?.seating_capacity} Seats
                      </span>
                      <span className='flex items-center gap-1'>
                        <img src={assets.fuel_icon} className='h-4' alt="" />
                        {booking.car?.fuel_type}
                      </span>
                      <span className='flex items-center gap-1'>
                        <img src={assets.car_icon} className='h-4' alt="" />
                        {booking.car?.transmission}
                      </span>
                      <span className='flex items-center gap-1'>
                        <img src={assets.location_icon} className='h-4' alt="" />
                        {getCarCity(booking.car)}
                      </span>
                    </div>
                  </div>

                  {/* Price & Status */}
                  <div className='md:col-span-3 flex flex-col justify-between items-end'>
                    <div className='text-right'>
                      <p className='text-2xl font-bold text-gray-800'>
                        {currency}{booking.price}
                      </p>
                      <p className='text-sm text-gray-500'>Total Price</p>
                    </div>

                    <div className='space-y-3 w-full'>
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(booking.status)}`}>
                        {booking.status}
                      </span>

                      {booking.status === 'pending' && (
                        <button
                          onClick={() => handleCancelBooking(booking._id)}
                          className='w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm'
                        >
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default MyBookings;
