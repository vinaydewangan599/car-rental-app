// import React, { useState, useEffect, useRef } from 'react';

// /**
//  * City Autocomplete using Geoapify API
//  * Shows ALL cities, towns, villages in India
//  * 🔥 FIXED: Uses fetch instead of axios to avoid CORS issues
//  */
// const CityAutocomplete = ({ 
//   onSelectCity, 
//   selectedCity, 
//   placeholder = "Search any city, town or locality in India...",
//   disabled = false 
// }) => {
//   const [inputValue, setInputValue] = useState('');
//   const [suggestions, setSuggestions] = useState([]);
//   const [isLoading, setIsLoading] = useState(false);
//   const [showDropdown, setShowDropdown] = useState(false);
//   const dropdownRef = useRef(null);

//   const API_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY;

//   // Close dropdown when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
//         setShowDropdown(false);
//       }
//     };

//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, []);

//   // Debounce search
//   useEffect(() => {
//     if (inputValue.length < 2) {
//       setSuggestions([]);
//       setShowDropdown(false);
//       return;
//     }

//     const timeoutId = setTimeout(() => {
//       searchCities(inputValue);
//     }, 400);

//     return () => clearTimeout(timeoutId);
//   }, [inputValue]);

//   const searchCities = async (query) => {
//     if (!API_KEY) {
//       console.error('❌ Geoapify API key is missing! Add VITE_GEOAPIFY_API_KEY to .env');
//       return;
//     }

//     setIsLoading(true);
//     try {
//       // 🔥 FIX: Use fetch instead of axios to avoid CORS issues
//       const url = new URL('https://api.geoapify.com/v1/geocode/autocomplete');
//       url.searchParams.append('text', query);
//       url.searchParams.append('filter', 'countrycode:in');
//       url.searchParams.append('limit', '10');
//       url.searchParams.append('format', 'json');
//       url.searchParams.append('apiKey', API_KEY);

//       const response = await fetch(url.toString(), {
//         method: 'GET',
//         // 🔥 No Authorization header - this fixes CORS
//       });

//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }

//       const data = await response.json();

//       if (data && data.results) {
//         const places = data.results.map(place => {
//           // Extract the most relevant name
//           const cityName = 
//             place.city || 
//             place.town || 
//             place.village || 
//             place.suburb || 
//             place.locality || 
//             place.name || 
//             place.address_line1;

//           // Build display name with hierarchy
//           let displayParts = [];
          
//           if (cityName) displayParts.push(cityName);
          
//           // Add district if different from city
//           if (place.county && place.county !== cityName) {
//             displayParts.push(place.county);
//           }
          
//           // Add state
//           if (place.state) {
//             displayParts.push(place.state);
//           }

//           return {
//             name: cityName,
//             displayName: displayParts.join(', '),
//             district: place.county || '',
//             state: place.state || '',
//             fullName: place.formatted,
//             latitude: place.lat,
//             longitude: place.lon,
//             type: place.city ? 'City' : place.town ? 'Town' : place.village ? 'Village' : 'Locality'
//           };
//         });

//         // Filter out duplicates and invalid entries
//         const uniquePlaces = places.filter((place, index, self) => 
//           place.name && 
//           index === self.findIndex(p => 
//             p.latitude === place.latitude && 
//             p.longitude === place.longitude
//           )
//         );

//         setSuggestions(uniquePlaces);
//         setShowDropdown(uniquePlaces.length > 0);
//       }
//     } catch (error) {
//       console.error('City search error:', error);
//       setSuggestions([]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleSelect = (place) => {
//     setInputValue(place.name);
//     setShowDropdown(false);
//     onSelectCity({
//       city: place.name,
//       latitude: place.latitude,
//       longitude: place.longitude,
//     });
//   };

//   const handleClear = () => {
//     setInputValue('');
//     setSuggestions([]);
//     setShowDropdown(false);
//     onSelectCity(null);
//   };

//   return (
//     <div className="relative w-full" ref={dropdownRef}>
//       <div className="relative">
//         <input
//           type="text"
//           value={inputValue}
//           onChange={(e) => setInputValue(e.target.value)}
//           onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
//           placeholder={placeholder}
//           className="px-3 py-2 w-full border border-borderColor rounded-md outline-none focus:border-primary transition-colors pr-20"
//           autoComplete="off"
//           disabled={disabled}
//         />

//         {/* Loading Spinner */}
//         {isLoading && (
//           <div className="absolute right-10 top-1/2 -translate-y-1/2">
//             <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
//           </div>
//         )}

//         {/* Clear Button */}
//         {inputValue && !disabled && (
//           <button
//             type="button"
//             onClick={handleClear}
//             className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
//           >
//             ✕
//           </button>
//         )}
//       </div>

//       {/* Suggestions Dropdown */}
//       {showDropdown && suggestions.length > 0 && (
//         <ul className="absolute z-50 w-full bg-white border border-borderColor rounded-lg mt-1 max-h-60 overflow-y-auto shadow-lg">
//           {suggestions.map((place, index) => (
//             <li
//               key={index}
//               onClick={() => handleSelect(place)}
//               className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-0 transition-colors"
//             >
//               <div className="flex items-start gap-2">
//                 <span className="text-gray-400 mt-0.5">📍</span>
//                 <div className="flex-1">
//                   <div className="font-medium text-gray-800">
//                     {place.name}
//                     <span className="ml-2 text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded">
//                       {place.type}
//                     </span>
//                   </div>
//                   <div className="text-xs text-gray-500 mt-0.5">
//                     {place.district && place.district !== place.name && (
//                       <span>{place.district} • </span>
//                     )}
//                     {place.state}
//                   </div>
//                 </div>
//               </div>
//             </li>
//           ))}
//         </ul>
//       )}

//       {/* Selected City Confirmation */}
//       {selectedCity && !showDropdown && (
//         <p className="text-sm text-green-600 mt-1 flex items-center gap-1">
//           <span>✓</span>
//           <span>Selected: {selectedCity}</span>
//         </p>
//       )}

//       {/* No Results Message */}
//       {inputValue.length >= 2 && suggestions.length === 0 && !isLoading && (
//         <p className="text-sm text-gray-400 mt-1">
//           No locations found. Try different spelling or nearby city.
//         </p>
//       )}
//     </div>
//   );
// };

// export default CityAutocomplete;

// import React, { useState, useEffect, useRef } from 'react';
// import { MapPin, Crosshair } from 'lucide-react'; // Make sure to install lucide-react

// const CityAutocomplete = ({ 
//   onSelectCity, 
//   selectedCity, 
//   onUseCurrentLocation, // New Prop: function to trigger GPS
//   isGettingLocation,    // New Prop: loading state for GPS
//   placeholder = "Search city, town or locality...",
//   disabled = false,
//   className = "px-4 py-2.5 w-full border border-gray-300 rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
// }) => {
//   const [inputValue, setInputValue] = useState(selectedCity || '');
//   const [suggestions, setSuggestions] = useState([]);
//   const [isLoading, setIsLoading] = useState(false);
//   const [showDropdown, setShowDropdown] = useState(false);
//   const dropdownRef = useRef(null);

//   const API_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY;

//   useEffect(() => {
//     if (selectedCity) {
//       setInputValue(selectedCity);
//     }
//   }, [selectedCity]);

//   // Close dropdown when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
//         setShowDropdown(false);
//       }
//     };
//     document.addEventListener('mousedown', handleClickOutside);
//     return () => document.removeEventListener('mousedown', handleClickOutside);
//   }, []);

//   // Debounce search
//   useEffect(() => {
//     if (inputValue === selectedCity) return;
    
//     // If input is cleared, clear suggestions but keep dropdown open for "Use Current Location"
//     if (inputValue.length < 2) {
//       setSuggestions([]);
//       return;
//     }

//     const timeoutId = setTimeout(() => {
//       searchCities(inputValue);
//     }, 400);

//     return () => clearTimeout(timeoutId);
//   }, [inputValue]);

//   const searchCities = async (query) => {
//     if (!API_KEY) return;
//     setIsLoading(true);
//     try {
//       const response = await fetch(
//         `https://api.geoapify.com/v1/geocode/autocomplete?text=${query}&filter=countrycode:in&limit=5&format=json&apiKey=${API_KEY}`
//       );
//       const data = await response.json();

//       if (data && data.results) {
//         const places = data.results.map(place => {
//           const cityName = place.city || place.town || place.village || place.name;
//           let displayParts = [];
//           if (cityName) displayParts.push(cityName);
//           if (place.state) displayParts.push(place.state);

//           return {
//             name: cityName,
//             displayName: displayParts.join(', '),
//             district: place.county || '',
//             state: place.state || '',
//             latitude: place.lat,
//             longitude: place.lon,
//             type: place.city ? 'City' : 'Location'
//           };
//         });

//         // Unique filter
//         const uniquePlaces = places.filter((place, index, self) => 
//           place.name && index === self.findIndex(p => p.latitude === place.latitude)
//         );
//         setSuggestions(uniquePlaces);
//       }
//     } catch (error) {
//       console.error(error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handleSelect = (place) => {
//     setInputValue(place.name);
//     setShowDropdown(false);
//     onSelectCity({
//       city: place.name,
//       latitude: place.latitude,
//       longitude: place.longitude,
//     });
//   };

//   // Wrapper for "Use Current Location" click
//   const handleLocationClick = () => {
//     if (onUseCurrentLocation) {
//       onUseCurrentLocation();
//       setShowDropdown(false); // Close dropdown after clicking
//     }
//   };

//   return (
//     <div className="relative w-full" ref={dropdownRef}>
//       <div className="relative flex items-center">
//         <input
//           type="text"
//           value={inputValue}
//           onChange={(e) => {
//             setInputValue(e.target.value);
//             setShowDropdown(true); // Always open dropdown on type
//           }}
//           onFocus={() => setShowDropdown(true)} // Open dropdown immediately on focus
//           placeholder={placeholder}
//           className={className}
//           autoComplete="off"
//           disabled={disabled}
//         />
        
//         {/* Clear Button */}
//         {inputValue && !disabled && (
//           <button
//             type="button"
//             onClick={() => {
//               setInputValue('');
//               setSuggestions([]);
//               onSelectCity(null);
//             }}
//             className="absolute right-3 text-gray-400 hover:text-gray-600"
//           >
//             ✕
//           </button>
//         )}
//       </div>

//       {/* DROPDOWN MENU */}
//       {showDropdown && (
//         <ul className="absolute z-[60] left-0 right-0 top-full mt-2 bg-white border border-gray-100 rounded-xl shadow-[0px_4px_20px_rgba(0,0,0,0.15)] overflow-hidden">
          
//           {/* 🔥 OLX STYLE: Use Current Location (Always First) */}
//           <li 
//             onClick={handleLocationClick}
//             className="px-4 py-4 hover:bg-blue-50 cursor-pointer border-b border-gray-100 transition-colors flex items-center gap-3 text-blue-600 group"
//           >
//             <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
//               {isGettingLocation ? (
//                 <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
//               ) : (
//                 <Crosshair className="w-5 h-5" />
//               )}
//             </div>
//             <div className="flex flex-col text-left">
//               <span className="font-semibold text-base">Use current location</span>
//               <span className="text-xs text-blue-400">Using GPS</span>
//             </div>
//           </li>

//           {/* Section Divider Title if we have suggestions */}
//           {suggestions.length > 0 && (
//             <li className="px-4 py-2 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider text-left">
//               Popular Locations
//             </li>
//           )}

//           {/* Search Suggestions */}
//           {suggestions.map((place, index) => (
//             <li
//               key={index}
//               onClick={() => handleSelect(place)}
//               className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-0 transition-colors text-left"
//             >
//               <div className="flex items-start gap-3">
//                 <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
//                 <div>
//                   <div className="font-medium text-gray-700">{place.name}</div>
//                   <div className="text-xs text-gray-500">{place.state}</div>
//                 </div>
//               </div>
//             </li>
//           ))}

//           {/* No Results (Only show if typed something and no suggestions) */}
//           {inputValue.length > 2 && suggestions.length === 0 && !isLoading && (
//             <li className="px-4 py-4 text-center text-gray-400 text-sm">
//               No matching locations found
//             </li>
//           )}
//         </ul>
//       )}
//     </div>
//   );
// };

// export default CityAutocomplete;

import React, { useState, useEffect, useRef } from 'react';
import { MapPin } from 'lucide-react'; 
import { BiCurrentLocation } from "react-icons/bi"; // 🔥 Imported BiCurrentLocation

const CityAutocomplete = ({ 
  onSelectCity, 
  selectedCity, 
  onUseCurrentLocation,
  isGettingLocation,
  placeholder = "Search city, town or locality...",
  disabled = false,
  className = "pl-10 pr-4 py-2.5 w-full border border-gray-300 rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
}) => {
  const [inputValue, setInputValue] = useState(selectedCity || '');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const API_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY;

  useEffect(() => {
    if (selectedCity) {
      setInputValue(selectedCity);
    }
  }, [selectedCity]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (inputValue === selectedCity) return;
    if (inputValue.length < 2) {
      setSuggestions([]);
      return;
    }
    const timeoutId = setTimeout(() => {
      searchCities(inputValue);
    }, 400);
    return () => clearTimeout(timeoutId);
  }, [inputValue]);

  const searchCities = async (query) => {
    if (!API_KEY) return;
    setIsLoading(true);
    try {
      const response = await fetch(
        `https://api.geoapify.com/v1/geocode/autocomplete?text=${query}&filter=countrycode:in&limit=5&format=json&apiKey=${API_KEY}`
      );
      const data = await response.json();

      if (data && data.results) {
        const places = data.results.map(place => {
          const cityName = place.city || place.town || place.village || place.name;
          let displayParts = [];
          if (cityName) displayParts.push(cityName);
          if (place.state) displayParts.push(place.state);

          return {
            name: cityName,
            displayName: displayParts.join(', '),
            district: place.county || '',
            state: place.state || '',
            latitude: place.lat,
            longitude: place.lon,
            type: place.city ? 'City' : 'Location'
          };
        });

        const uniquePlaces = places.filter((place, index, self) => 
          place.name && index === self.findIndex(p => p.latitude === place.latitude)
        );
        setSuggestions(uniquePlaces);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (place) => {
    setInputValue(place.name);
    setShowDropdown(false);
    onSelectCity({
      city: place.name,
      latitude: place.latitude,
      longitude: place.longitude,
    });
  };

  const handleLocationClick = () => {
    if (onUseCurrentLocation) {
      onUseCurrentLocation();
      setShowDropdown(false);
    }
  };

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <div className="relative flex items-center">
        
        {/* Input Icon (MapPin) */}
        <MapPin className="w-5 h-5 text-primary absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none z-10" />

        <input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setShowDropdown(true);
          }}
          onFocus={() => setShowDropdown(true)}
          placeholder={placeholder}
          className={`pl-8 ${className}`} 
          autoComplete="off"
          disabled={disabled}
        />
        
        {inputValue && !disabled && (
          <button
            type="button"
            onClick={() => {
              setInputValue('');
              setSuggestions([]);
              onSelectCity(null);
            }}
            className="absolute right-3 text-gray-400 hover:text-gray-600 z-10"
          >
            ✕
          </button>
        )}
      </div>

      {/* DROPDOWN MENU */}
      {showDropdown && (
        <ul className="absolute z-[60] left-0 right-0 top-full mt-2 bg-white border border-gray-100 rounded-xl shadow-[0px_4px_20px_rgba(0,0,0,0.15)] overflow-hidden">
          
          {/* 🔥 Use Current Location (First Item) */}
          <li 
            onClick={handleLocationClick}
            className="px-4 py-4 hover:bg-blue-50 cursor-pointer border-b border-gray-100 transition-colors flex items-center gap-3 text-blue-600 group"
          >
            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
              {isGettingLocation ? (
                <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                // 🔥 Replaced with BiCurrentLocation
                <BiCurrentLocation className="w-5 h-5" /> 
              )}
            </div>
            <div className="flex flex-col text-left">
              <span className="font-semibold text-base">Use current location</span>
              <span className="text-xs text-blue-400">Using GPS</span>
            </div>
          </li>

          {suggestions.length > 0 && (
            <li className="px-4 py-2 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider text-left">
              Popular Locations
            </li>
          )}

          {suggestions.map((place, index) => (
            <li
              key={index}
              onClick={() => handleSelect(place)}
              className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-0 transition-colors text-left"
            >
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <div className="font-medium text-gray-700">{place.name}</div>
                  <div className="text-xs text-gray-500">{place.state}</div>
                </div>
              </div>
            </li>
          ))}

          {inputValue.length > 2 && suggestions.length === 0 && !isLoading && (
            <li className="px-4 py-4 text-center text-gray-400 text-sm">
              No matching locations found
            </li>
          )}
        </ul>
      )}
    </div>
  );
};

export default CityAutocomplete;