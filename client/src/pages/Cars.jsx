// import React, { useState, useEffect } from 'react';
// import Title from '../components/Title';
// import { assets } from '../assets/assets';
// import CarCard from '../components/CarCard';
// import { useSearchParams, useLocation, useNavigate } from 'react-router-dom';
// import { useAppContext } from '../context/AppContext';
// import toast from 'react-hot-toast';
// import { motion } from 'motion/react';
// import { Loader2 } from 'lucide-react';

// const Cars = () => {
//   const [searchParams] = useSearchParams();
//   const location = useLocation();
//   const navigate = useNavigate();

//   const city = searchParams.get('city');
//   const latitude = searchParams.get('latitude');
//   const longitude = searchParams.get('longitude');
//   const pickupDate = searchParams.get('pickupDate');
//   const returnDate = searchParams.get('returnDate');

//   const { cars, axios, currentLocation } = useAppContext();

//   const [inputValue, setInputValue] = useState('');
//   const [filteredCars, setFilteredCars] = useState([]);
//   const [isLoading, setIsLoading] = useState(false);

//   const isSearchData = city && pickupDate && returnDate;

//   /* -------------------- TEXT FILTER -------------------- */
//   const applyFilter = () => {
//     if (!inputValue) {
//       setFilteredCars(cars);
//       return;
//     }

//     const search = inputValue.toLowerCase();
//     const filtered = cars.filter((car) =>
//       car.brand.toLowerCase().includes(search) ||
//       car.model.toLowerCase().includes(search) ||
//       car.category.toLowerCase().includes(search) ||
//       car.transmission.toLowerCase().includes(search) ||
//       car.fuel_type.toLowerCase().includes(search) ||
//       car.city.toLowerCase().includes(search)
//     );

//     setFilteredCars(filtered);
//   };

//   /* -------------------- AVAILABILITY SEARCH (GEO-BASED) -------------------- */
//   const searchCarAvailability = async () => {
//     try {
//       setIsLoading(true);

//       const payload = {
//         pickupDate,
//         returnDate,
//       };

//       // Add coordinates if available
//       if (latitude && longitude) {
//         payload.latitude = parseFloat(latitude);
//         payload.longitude = parseFloat(longitude);
//         payload.city = city;
//       } else if (city) {
//         payload.city = city;
//       }

//       const { data } = await axios.post(
//         '/api/bookings/check-availability',
//         payload
//       );

//       if (data.success) {
//         // Add distance info if available from backend
//         const carsWithLocation = data.availableCars.map((car) => ({
//           ...car,
//           distance: car.distance || car.distanceKm, // Backend might send either
//         }));

//         setFilteredCars(carsWithLocation);

//         if (!carsWithLocation.length) {
//           toast.error('No cars available for selected dates and location');
//         }
//       } else {
//         toast.error(data.message || 'Search failed');
//       }
//     } catch (err) {
//       console.error('Availability search error:', err);
//       toast.error(err.response?.data?.message || 'Failed to check availability');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   /* -------------------- EFFECT 1: INITIAL LOAD -------------------- */
//   useEffect(() => {
//     if (isSearchData) {
//       searchCarAvailability();
//     } else if (cars.length > 0) {
//       // Show default cars from context (nearby or all)
//       setFilteredCars(cars);
//     }
//   }, [cars, isSearchData, city, latitude, longitude, pickupDate, returnDate]);

//   /* -------------------- EFFECT 2: SEARCH INPUT -------------------- */
//   useEffect(() => {
//     if (!isSearchData && cars.length > 0) {
//       applyFilter();
//     }
//   }, [inputValue]);

//   return (
//     <div>
//       {/* -------------------- HEADER -------------------- */}
//       <motion.div
//         initial={{ y: 30, opacity: 0 }}
//         animate={{ y: 0, opacity: 1 }}
//         transition={{ duration: 0.6 }}
//         className="flex flex-col items-center py-20 bg-light max-md:px-4"
//       >
//         <Title
//           title="Available Cars"
//           subTitle={
//             isSearchData
//               ? `Cars available in ${city} from ${pickupDate} to ${returnDate}`
//               : 'Browse our selection of premium vehicles'
//           }
//         />

//         <div className="flex items-center bg-white px-4 mt-6 max-w-140 w-full h-12 rounded-full shadow">
//           <img src={assets.search_icon} className="w-4.5 h-4.5 mr-2" alt="" />
//           <input
//             value={inputValue}
//             onChange={(e) => setInputValue(e.target.value)}
//             disabled={isLoading}
//             placeholder="Search by make, model, category, or features"
//             className="w-full h-full outline-none text-gray-500"
//           />
//         </div>
//       </motion.div>

//       {/* -------------------- CONTENT -------------------- */}
//       <div className="px-6 md:px-16 lg:px-24 xl:px-32 mt-10">
//         {/* -------------------- HEADER -------------------- */}
//         <div className="flex justify-between xl:px-20 max-w-7xl mx-auto mb-4">
//           <p className="text-gray-500">
//             {isLoading
//               ? 'Searching...'
//               : `Showing ${filteredCars.length} Car${filteredCars.length !== 1 ? 's' : ''}`}
//           </p>

//           {isSearchData && !isLoading && (
//             <button
//               onClick={() => navigate('/cars')}
//               className="text-sm text-primary hover:underline"
//             >
//               Clear filters
//             </button>
//           )}
//         </div>

//         {/* -------------------- GRID -------------------- */}
//         {isLoading ? (
//           <div className="flex justify-center min-h-[40vh]">
//             <Loader2 className="w-8 h-8 animate-spin text-primary" />
//           </div>
//         ) : filteredCars.length === 0 ? (
//           <div className="text-center py-20">
//             <p className="text-gray-400 text-lg">
//               {isSearchData
//                 ? 'No cars available for your search criteria'
//                 : 'No cars found'}
//             </p>
//             {isSearchData && (
//               <button
//                 onClick={() => navigate('/cars')}
//                 className="mt-4 text-primary hover:underline"
//               >
//                 View all cars
//               </button>
//             )}
//           </div>
//         ) : (
//           <motion.div
//             key={location.pathname + location.search}
//             className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-4 xl:px-20 max-w-7xl mx-auto mb-12"
//           >
//             {filteredCars.map((car, index) => (
//               <motion.div
//                 key={car._id}
//                 initial={{ opacity: 0, y: 20 }}
//                 animate={{ opacity: 1, y: 0 }}
//                 transition={{ duration: 0.4, delay: index * 0.1 }}
//               >
//                 <CarCard 
//                   car={car} 
//                   userLocation={
//                     latitude && longitude
//                       ? { latitude: parseFloat(latitude), longitude: parseFloat(longitude) }
//                       : currentLocation
//                   }
//                 />
//               </motion.div>
//             ))}
//           </motion.div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Cars;

import React, { useState, useEffect } from 'react';
import Title from '../components/Title';
import { assets } from '../assets/assets';
import CarCard from '../components/CarCard';
import { useSearchParams, useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { useSocket } from '../context/SocketContext'; // 🔥 ADD THIS
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';

const Cars = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const city = searchParams.get('city');
  const latitude = searchParams.get('latitude');
  const longitude = searchParams.get('longitude');
  const pickupDate = searchParams.get('pickupDate');
  const returnDate = searchParams.get('returnDate');

  const { cars, axios, currentLocation } = useAppContext();
  const { socket } = useSocket(); // 🔥 ADD THIS

  const [inputValue, setInputValue] = useState('');
  const [filteredCars, setFilteredCars] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const isSearchData = city && pickupDate && returnDate;

  /* -------------------- TEXT FILTER -------------------- */
  const applyFilter = () => {
    if (!inputValue) {
      setFilteredCars(cars);
      return;
    }

    const search = inputValue.toLowerCase();
    const filtered = cars.filter((car) =>
      car.brand.toLowerCase().includes(search) ||
      car.model.toLowerCase().includes(search) ||
      car.category.toLowerCase().includes(search) ||
      car.transmission.toLowerCase().includes(search) ||
      car.fuel_type.toLowerCase().includes(search) ||
      car.city.toLowerCase().includes(search)
    );

    setFilteredCars(filtered);
  };

  /* -------------------- AVAILABILITY SEARCH (GEO-BASED) -------------------- */
  const searchCarAvailability = async () => {
    try {
      setIsLoading(true);

      const payload = {
        pickupDate,
        returnDate,
      };

      if (latitude && longitude) {
        payload.latitude = parseFloat(latitude);
        payload.longitude = parseFloat(longitude);
        payload.city = city;
      } else if (city) {
        payload.city = city;
      }

      const { data } = await axios.post(
        '/api/bookings/check-availability',
        payload
      );

      if (data.success) {
        const carsWithLocation = data.availableCars.map((car) => ({
          ...car,
          distance: car.distance || car.distanceKm,
        }));

        setFilteredCars(carsWithLocation);

        if (!carsWithLocation.length) {
          toast.error('No cars available for selected dates and location');
        }
      } else {
        toast.error(data.message || 'Search failed');
      }
    } catch (err) {
      console.error('Availability search error:', err);
      toast.error(err.response?.data?.message || 'Failed to check availability');
    } finally {
      setIsLoading(false);
    }
  };

  /* -------------------- EFFECT 1: INITIAL LOAD -------------------- */
  useEffect(() => {
    if (isSearchData) {
      searchCarAvailability();
    } else if (cars.length > 0) {
      setFilteredCars(cars);
    }
  }, [cars, isSearchData, city, latitude, longitude, pickupDate, returnDate]);

  /* -------------------- EFFECT 2: SEARCH INPUT -------------------- */
  useEffect(() => {
    if (!isSearchData && cars.length > 0) {
      applyFilter();
    }
  }, [inputValue]);

  /* -------------------- 🔥 EFFECT 3: REAL-TIME UPDATES -------------------- */
  useEffect(() => {
    if (!socket) return;

    console.log('🔌 Setting up real-time listeners in Cars page');

    // New car added
    socket.on('car-added', (data) => {
      console.log('🔔 Cars page: car-added event received', data);
      
      // Add to list if not filtered by city or matches current city
      if (!city || data.city === city.toLowerCase()) {
        setFilteredCars(prev => {
          // Check if car already exists
          if (prev.some(car => car._id === data.car._id)) {
            return prev;
          }
          return [data.car, ...prev];
        });
        toast.success('New car available!', { icon: '🚗' });
      }
    });

    // Car availability changed
    socket.on('car-availability-changed', (data) => {
      console.log('🔔 Cars page: car-availability-changed event received', data);
      
      setFilteredCars(prev => prev.map(car => 
        car._id === data.carId 
          ? { ...car, isAvailable: data.isAvailable }
          : car
      ));
      
      if (!data.isAvailable) {
        toast('Car is now unavailable', { icon: '⚠️' });
      }
    });

    // Car deleted
    socket.on('car-deleted', (data) => {
      console.log('🔔 Cars page: car-deleted event received', data);
      
      setFilteredCars(prev => prev.filter(car => car._id !== data.carId));
      toast('A car has been removed', { icon: 'ℹ️' });
    });

    // Cleanup
    return () => {
      console.log('🧹 Cleaning up Cars page listeners');
      socket.off('car-added');
      socket.off('car-availability-changed');
      socket.off('car-deleted');
    };
  }, [socket, city]);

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
          subTitle={
            isSearchData
              ? `Cars available in ${city} from ${pickupDate} to ${returnDate}`
              : 'Browse our selection of premium vehicles'
          }
        />

        <div className="flex items-center bg-white px-4 mt-6 max-w-140 w-full h-12 rounded-full shadow">
          <img src={assets.search_icon} className="w-4.5 h-4.5 mr-2" alt="" />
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
            {isLoading
              ? 'Searching...'
              : `Showing ${filteredCars.length} Car${filteredCars.length !== 1 ? 's' : ''}`}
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
            <p className="text-gray-400 text-lg">
              {isSearchData
                ? 'No cars available for your search criteria'
                : 'No cars found'}
            </p>
            {isSearchData && (
              <button
                onClick={() => navigate('/cars')}
                className="mt-4 text-primary hover:underline"
              >
                View all cars
              </button>
            )}
          </div>
        ) : (
          <motion.div
            key={location.pathname + location.search}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-4 xl:px-20 max-w-7xl mx-auto mb-12"
          >
            {filteredCars.map((car, index) => (
              <motion.div
                key={car._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <CarCard 
                  car={car} 
                  userLocation={
                    latitude && longitude
                      ? { latitude: parseFloat(latitude), longitude: parseFloat(longitude) }
                      : currentLocation
                  }
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Cars;