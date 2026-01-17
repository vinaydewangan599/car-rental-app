import React, { useMemo } from 'react';
import { assets } from '../assets/assets';
import { useNavigate } from 'react-router-dom';
import { calculateDistance } from '../utils/locationUtils';

const CarCard = ({ car, userLocation }) => {
  const currency = import.meta.env.VITE_CURRENCY;
  const navigate = useNavigate();

  // Calculate distance if user location is available
  const distance = useMemo(() => {
    // If backend already provided distance
    if (car.distance !== undefined && car.distance !== null) {
      return parseFloat(car.distance);
    }

    // Calculate distance if user location and car location are available
    if (
      userLocation &&
      car.location &&
      car.location.coordinates &&
      car.location.coordinates.length === 2
    ) {
      const [carLng, carLat] = car.location.coordinates;
      const dist = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        carLat,
        carLng
      );
      return dist ? parseFloat(dist) : null;
    }

    return null;
  }, [car, userLocation]);

  // Format distance to 1 decimal place
  const formatDistance = (km) => {
    if (!km || isNaN(km)) return null;
    return km.toFixed(1);
  };

  const handleClick = () => {
    navigate(`/car-details/${car._id}`);
    window.scrollTo(0, 0);
  };

  return (
    <div
      onClick={handleClick}
      className="group rounded-xl overflow-hidden shadow-lg hover:-translate-y-1 hover:shadow-xl transition-all duration-500 cursor-pointer bg-white"
    >
      {/* Car Image with Overlay Info */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={car.image}
          alt={`${car.brand} ${car.model}`}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Availability Badge - Top Left */}
        {car.isAvailable && (
          <div className="absolute top-4 left-4 bg-primary/90 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-full font-medium">
            ✓ Available Now
          </div>
        )}

        {/* Price Badge - Bottom Right */}
        <div className="absolute bottom-4 right-4 bg-black/80 backdrop-blur-sm text-white px-3 py-2 rounded-lg">
          <span className="font-semibold text-lg">
            {currency}
            {car.pricePerDay}
          </span>
          <span className="text-sm text-white/80"> / day</span>
        </div>
      </div>

      {/* Car Details */}
      <div className="p-4 sm:p-5">
        {/* Title and Category */}
        <div className="mb-2">
          <h3 className="text-lg font-medium text-gray-800 group-hover:text-primary transition-colors">
            {car.brand} {car.model}
          </h3>
          <p className="text-gray-500 text-sm">
            {car.category} &middot; {car.year}
          </p>
          
          {/* 🔥 FIXED: Distance Below Title */}
          {distance !== null && (
            <p className="text-sm text-green-600 font-medium flex items-center gap-1 mt-1">
              <span>📍</span>
              <span>{formatDistance(distance)} km away</span>
            </p>
          )}
        </div>

        {/* Specifications Grid */}
        <div className="mt-4 grid grid-cols-2 gap-y-3 gap-x-2 text-gray-600">
          <div className="flex items-center text-sm text-gray-500">
            <img src={assets.users_icon} alt="Seats" className="h-4 mr-2" />
            <span>{car.seating_capacity} Seats</span>
          </div>
          <div className="flex items-center text-sm text-gray-500">
            <img src={assets.fuel_icon} alt="Fuel" className="h-4 mr-2" />
            <span>{car.fuel_type}</span>
          </div>
          <div className="flex items-center text-sm text-gray-500">
            <img src={assets.car_icon} alt="Transmission" className="h-4 mr-2" />
            <span>{car.transmission}</span>
          </div>
          <div className="flex items-center text-sm text-gray-500">
            <img src={assets.location_icon} alt="Location" className="h-4 mr-2" />
            <span>{car.city}</span>
          </div>
        </div>

        {/* View Details Link */}
        <div className="mt-4 pt-3 border-t border-borderColor">
          <span className="text-sm text-primary group-hover:underline font-medium">
            View Details →
          </span>
        </div>
      </div>
    </div>
  );
};

export default CarCard;