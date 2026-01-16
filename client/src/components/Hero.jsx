import React, { useState } from 'react';
import { assets } from '../assets/assets';
import { useAppContext } from '../context/AppContext';
import { motion } from 'motion/react';
import usePlacesAutocomplete, { getGeocode, getLatLng } from 'use-places-autocomplete';
import { LoadScript } from '@react-google-maps/api';
import toast from 'react-hot-toast';

const libraries = ['places'];

const PlacesAutocomplete = ({ onSelectLocation }) => {
  const {
    ready,
    value,
    suggestions: { status, data },
    setValue,
    clearSuggestions,
  } = usePlacesAutocomplete({
    requestOptions: {
      componentRestrictions: { country: 'in' }, // Restrict to India
      types: ['(cities)'], // Only cities
    },
    debounce: 300,
  });

  const handleSelect = async (description) => {
    setValue(description, false);
    clearSuggestions();

    try {
      const results = await getGeocode({ address: description });
      const { lat, lng } = await getLatLng(results[0]);
      
      onSelectLocation({
        city: description,
        latitude: lat,
        longitude: lng,
      });
    } catch (error) {
      console.error("Error getting coordinates:", error);
      toast.error("Failed to get location coordinates");
    }
  };

  return (
    <div className="relative w-full">
      <select
        value={value}
        onChange={(e) => {
          if (e.target.value === '') {
            setValue('', false);
            return;
          }
          handleSelect(e.target.value);
        }}
        disabled={!ready}
        className="border border-borderColor px-4 py-2 rounded-lg md:rounded-full outline-none text-sm min-w-48 cursor-pointer w-full"
        required
      >
        <option value="">Pickup Location</option>
        {status === 'OK' &&
          data.map(({ place_id, description }) => (
            <option key={place_id} value={description}>
              {description}
            </option>
          ))}
      </select>

      {/* Autocomplete Input (Alternative) */}
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={!ready}
        placeholder="Search cities in India..."
        className="border border-borderColor px-4 py-2 rounded-lg outline-none text-sm w-full mt-2"
      />

      {/* Suggestions Dropdown */}
      {status === 'OK' && data.length > 0 && (
        <ul className="absolute z-50 w-full bg-white border border-borderColor rounded-lg mt-1 max-h-60 overflow-y-auto shadow-lg">
          {data.map(({ place_id, description }) => (
            <li
              key={place_id}
              onClick={() => handleSelect(description)}
              className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm"
            >
              {description}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const Hero = () => {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const { pickupDate, setPickupDate, returnDate, setReturnDate, navigate } = useAppContext();

  const handleSearch = (e) => {
    e.preventDefault();

    if (!selectedLocation) {
      toast.error("Please select a pickup location");
      return;
    }

    if (!pickupDate || !returnDate) {
      toast.error("Please select pickup and return dates");
      return;
    }

    // Navigate with coordinates
    const params = new URLSearchParams({
      city: selectedLocation.city,
      latitude: selectedLocation.latitude,
      longitude: selectedLocation.longitude,
      pickupDate,
      returnDate,
    });

    navigate(`/cars?${params.toString()}`);
  };

  return (
    <LoadScript
      googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}
      libraries={libraries}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="h-screen flex flex-col items-center justify-center gap-14 bg-light text-center px-4"
      >
        <motion.h1
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-4xl md:text-5xl font-semibold"
        >
          Luxury cars on Rent
        </motion.h1>

        <motion.form
          initial={{ scale: 0.95, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          onSubmit={handleSearch}
          className="flex flex-col md:flex-row items-start md:items-center justify-between p-6 rounded-lg md:rounded-full w-full max-w-80 md:max-w-200 bg-white shadow-[0px_8px_20px_rgba(0,0,0,0.1)] gap-6"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center gap-10 w-full">
            {/* Location Autocomplete */}
            <div className="flex flex-col items-start gap-2 w-full md:w-auto">
              <PlacesAutocomplete onSelectLocation={setSelectedLocation} />
              <p className="px-5 text-sm text-gray-500">
                {selectedLocation?.city || "Please select location"}
              </p>
            </div>

            {/* Pickup Date */}
            <div className="flex flex-col items-start gap-2">
              <label htmlFor="pickup-date" className="text-sm font-medium">
                Pickup Date
              </label>
              <input
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                type="date"
                id="pickup-date"
                min={new Date().toISOString().split('T')[0]}
                className="text-sm text-gray-500 border border-borderColor px-3 py-2 rounded-lg"
                required
              />
            </div>

            {/* Return Date */}
            <div className="flex flex-col items-start gap-2">
              <label htmlFor="return-date" className="text-sm font-medium">
                Return Date
              </label>
              <input
                value={returnDate}
                onChange={(e) => setReturnDate(e.target.value)}
                type="date"
                id="return-date"
                min={pickupDate || new Date().toISOString().split('T')[0]}
                className="text-sm text-gray-500 border border-borderColor px-3 py-2 rounded-lg"
                required
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="submit"
            className="flex items-center justify-center gap-1 px-9 py-3 max-sm:mt-4 bg-primary hover:bg-primary-dull text-white rounded-full cursor-pointer"
          >
            <img src={assets.search_icon} alt="search" className="brightness-300" />
            Search
          </motion.button>
        </motion.form>

        <motion.img
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          src={assets.main_car}
          alt="car"
          className="max-h-74"
        />
      </motion.div>
    </LoadScript>
  );
};

export default Hero;