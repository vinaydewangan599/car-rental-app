// import React, { useState } from 'react';
// import { assets } from '../assets/assets';
// import { useAppContext } from '../context/AppContext';
// import { motion } from 'motion/react';
// import toast from 'react-hot-toast';
// import CityAutocomplete from '../components/CityAutocomplete';
// import { getCurrentLocation } from '../utils/locationUtils';
// import { Calendar, Search, MapPin } from 'lucide-react';

// const Hero = () => {
//   const [selectedLocation, setSelectedLocation] = useState(null);
//   const [isGettingLocation, setIsGettingLocation] = useState(false);
//   const { 
//     pickupDate, setPickupDate, 
//     returnDate, setReturnDate, 
//     navigate, setCurrentLocation 
//   } = useAppContext();

//   // 1. Handle Search Button Click
//   const handleSearch = (e) => {
//     e.preventDefault();
//     if (!selectedLocation) return toast.error("Please select a pickup location");
//     if (!pickupDate || !returnDate) return toast.error("Select pickup and return dates");

//     const params = new URLSearchParams({
//       city: selectedLocation.city,
//       latitude: selectedLocation.latitude,
//       longitude: selectedLocation.longitude,
//       pickupDate,
//       returnDate,
//     });
//     navigate(`/cars?${params.toString()}`);
//   };

//   // 2. Handle "Use Current Location" (Passed to Dropdown)
//   const handleUseCurrentLocation = async () => {
//     setIsGettingLocation(true);
//     try {
//       const location = await getCurrentLocation();
//       const response = await fetch(
//         `https://api.geoapify.com/v1/geocode/reverse?lat=${location.latitude}&lon=${location.longitude}&apiKey=${import.meta.env.VITE_GEOAPIFY_API_KEY}`
//       );
//       const data = await response.json();
      
//       if (data.features && data.features.length > 0) {
//         const place = data.features[0].properties;
//         const cityName = place.city || place.town || place.village || 'Your Location';
        
//         const locData = {
//           city: cityName,
//           latitude: location.latitude,
//           longitude: location.longitude,
//         };

//         setSelectedLocation(locData);
//         setCurrentLocation(location);
//         toast.success(`Location set to ${cityName}`);
//       }
//     } catch (error) {
//       console.error(error);
//       toast.error('Location access denied or unavailable.');
//     } finally {
//       setIsGettingLocation(false);
//     }
//   };

//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       className="min-h-screen flex flex-col items-center justify-center gap-10 bg-light text-center px-4 py-20"
//     >
//       <motion.h1 
//         initial={{ y: 50, opacity: 0 }} 
//         animate={{ y: 0, opacity: 1 }} 
//         className="text-4xl md:text-5xl font-bold text-gray-900"
//       >
//         Luxury cars on Rent
//       </motion.h1>

//       <motion.div 
//         initial={{ scale: 0.95, opacity: 0, y: 30 }} 
//         animate={{ scale: 1, opacity: 1, y: 0 }} 
//         className="w-full max-w-5xl z-20"
//       >
//         <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-[0px_10px_40px_rgba(0,0,0,0.1)] p-2 md:p-3 flex flex-col md:flex-row items-center divide-y md:divide-y-0 md:divide-x divide-gray-100 border border-gray-100 relative">
          
//           {/* LOCATION INPUT SECTION */}
//           <div className="relative w-full md:w-[40%] px-4 py-2 flex flex-col text-left">
//             <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
//               Pickup Location
//             </label>
//             <div className="flex items-center w-full">
//               <MapPin className="w-5 h-5 text-primary mr-3 flex-shrink-0" />
//               <CityAutocomplete
//                 onSelectCity={setSelectedLocation}
//                 selectedCity={selectedLocation?.city}
//                 // 🔥 Pass these props to enable "Use Current Location" in dropdown
//                 onUseCurrentLocation={handleUseCurrentLocation}
//                 isGettingLocation={isGettingLocation}
//                 placeholder="Search city, area..."
//                 className="w-full outline-none text-gray-700 font-medium placeholder:text-gray-400 bg-transparent p-0 border-none focus:ring-0 text-base truncate"
//               />
//             </div>
//           </div>

//           {/* PICKUP DATE */}
//           <div className="w-full md:w-[25%] px-4 py-2 flex flex-col text-left">
//             <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
//               Pickup Date
//             </label>
//             <div className="flex items-center">
//               <Calendar className="w-5 h-5 text-gray-400 mr-3" />
//               <input
//                 value={pickupDate}
//                 onChange={(e) => setPickupDate(e.target.value)}
//                 type="date"
//                 min={new Date().toISOString().split('T')[0]}
//                 className="w-full outline-none text-gray-700 font-medium bg-transparent cursor-pointer"
//                 required
//               />
//             </div>
//           </div>

//           {/* RETURN DATE */}
//           <div className="w-full md:w-[25%] px-4 py-2 flex flex-col text-left">
//             <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
//               Return Date
//             </label>
//             <div className="flex items-center">
//               <Calendar className="w-5 h-5 text-gray-400 mr-3" />
//               <input
//                 value={returnDate}
//                 onChange={(e) => setReturnDate(e.target.value)}
//                 type="date"
//                 min={pickupDate || new Date().toISOString().split('T')[0]}
//                 className="w-full outline-none text-gray-700 font-medium bg-transparent cursor-pointer"
//                 required
//               />
//             </div>
//           </div>

//           {/* SEARCH BUTTON */}
//           <div className="w-full md:w-auto p-1">
//             <motion.button
//               whileHover={{ scale: 1.02 }}
//               whileTap={{ scale: 0.95 }}
//               type="submit"
//               className="w-full md:w-auto px-8 h-[56px] bg-primary hover:bg-blue-600 text-white rounded-xl font-semibold shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
//             >
//               <Search className="w-5 h-5" />
//               <span className="md:hidden">Search Cars</span>
//             </motion.button>
//           </div>
//         </form>
//       </motion.div>

//       <motion.img 
//         initial={{ opacity: 0, y: 100 }} 
//         animate={{ opacity: 1, y: 0 }} 
//         transition={{ duration: 0.8, delay: 0.6 }}
//         src={assets.main_car} 
//         alt="car" 
//         className="max-h-[300px] md:max-h-[450px] w-auto object-contain drop-shadow-2xl"
//       />
//     </motion.div>
//   );
// };

// export default Hero;

import React, { useState } from 'react';
import { assets } from '../assets/assets';
import { useAppContext } from '../context/AppContext';
import { motion } from 'motion/react';
import toast from 'react-hot-toast';
import CityAutocomplete from '../components/CityAutocomplete';
import { getCurrentLocation } from '../utils/locationUtils';
import { Calendar, Search } from 'lucide-react'; // MapPin removed from imports

const Hero = () => {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const { 
    pickupDate, setPickupDate, 
    returnDate, setReturnDate, 
    navigate, setCurrentLocation 
  } = useAppContext();

  const handleSearch = (e) => {
    e.preventDefault();
    if (!selectedLocation) return toast.error("Please select a pickup location");
    if (!pickupDate || !returnDate) return toast.error("Select pickup and return dates");

    const params = new URLSearchParams({
      city: selectedLocation.city,
      latitude: selectedLocation.latitude,
      longitude: selectedLocation.longitude,
      pickupDate,
      returnDate,
    });
    navigate(`/cars?${params.toString()}`);
  };

  const handleUseCurrentLocation = async () => {
    setIsGettingLocation(true);
    try {
      const location = await getCurrentLocation();
      const response = await fetch(
        `https://api.geoapify.com/v1/geocode/reverse?lat=${location.latitude}&lon=${location.longitude}&apiKey=${import.meta.env.VITE_GEOAPIFY_API_KEY}`
      );
      const data = await response.json();
      
      if (data.features && data.features.length > 0) {
        const place = data.features[0].properties;
        const cityName = place.city || place.town || place.village || 'Your Location';
        
        const locData = {
          city: cityName,
          latitude: location.latitude,
          longitude: location.longitude,
        };

        setSelectedLocation(locData);
        setCurrentLocation(location);
        toast.success(`Location set to ${cityName}`);
      }
    } catch (error) {
      console.error(error);
      toast.error('Location access denied or unavailable.');
    } finally {
      setIsGettingLocation(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen flex flex-col items-center justify-center gap-10 bg-light text-center px-4 py-20"
    >
      <motion.h1 
        initial={{ y: 50, opacity: 0 }} 
        animate={{ y: 0, opacity: 1 }} 
        className="text-4xl md:text-5xl font-bold text-gray-900"
      >
        Luxury cars on Rent
      </motion.h1>

      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 30 }} 
        animate={{ scale: 1, opacity: 1, y: 0 }} 
        className="w-full max-w-5xl z-20"
      >
        <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-[0px_10px_40px_rgba(0,0,0,0.1)] p-2 md:p-3 flex flex-col md:flex-row items-center divide-y md:divide-y-0 md:divide-x divide-gray-100 border border-gray-100 relative">
          
          {/* LOCATION INPUT SECTION */}
          <div className="relative w-full md:w-[40%] px-4 py-2 flex flex-col text-left">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
              Pickup Location
            </label>
            <div className="flex items-center w-full">
              {/* 🔥 MapPin Icon Removed from here, it's now inside CityAutocomplete */}
              <CityAutocomplete
                onSelectCity={setSelectedLocation}
                selectedCity={selectedLocation?.city}
                onUseCurrentLocation={handleUseCurrentLocation}
                isGettingLocation={isGettingLocation}
                placeholder="Search city, area..."
                // Note: 'pl-8' inside component logic + 'p-0' here might conflict if not handled. 
                // Since we handled it in CityAutocomplete using template literals (`pl-8 ${className}`), 
                // the pl-8 should work fine to give space for the icon.
                className="w-full outline-none text-gray-700 font-medium placeholder:text-gray-400 bg-transparent p-0 border-none focus:ring-0 text-base truncate"
              />
            </div>
          </div>

          {/* PICKUP DATE */}
          <div className="w-full md:w-[25%] px-4 py-2 flex flex-col text-left">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
              Pickup Date
            </label>
            <div className="flex items-center">
              <Calendar className="w-5 h-5 text-gray-400 mr-3" />
              <input
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                type="date"
                min={new Date().toISOString().split('T')[0]}
                className="w-full outline-none text-gray-700 font-medium bg-transparent cursor-pointer"
                required
              />
            </div>
          </div>

          {/* RETURN DATE */}
          <div className="w-full md:w-[25%] px-4 py-2 flex flex-col text-left">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1">
              Return Date
            </label>
            <div className="flex items-center">
              <Calendar className="w-5 h-5 text-gray-400 mr-3" />
              <input
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                type="date"
                min={pickupDate || new Date().toISOString().split('T')[0]}
                className="w-full outline-none text-gray-700 font-medium bg-transparent cursor-pointer"
                required
              />
            </div>
          </div>

          {/* SEARCH BUTTON */}
          <div className="w-full md:w-auto p-1">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              className="w-full md:w-auto px-8 h-[56px] bg-primary hover:bg-blue-600 text-white rounded-xl font-semibold shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
            >
              <Search className="w-5 h-5" />
              <span className="md:hidden">Search Cars</span>
            </motion.button>
          </div>
        </form>
      </motion.div>

      <motion.img 
        initial={{ opacity: 0, y: 100 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.8, delay: 0.6 }}
        src={assets.main_car} 
        alt="car" 
        className="max-h-[300px] md:max-h-[450px] w-auto object-contain drop-shadow-2xl"
      />
    </motion.div>
  );
};

export default Hero;