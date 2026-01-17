import { getDistance } from 'geolib';

/**
 * Calculate distance between two points in kilometers
 * @param {Object} point1 - { latitude, longitude }
 * @param {Object} point2 - { latitude, longitude }
 * @returns {number} Distance in km
 */
export const calculateDistance = (point1, point2) => {
  try {
    const distanceInMeters = getDistance(
      { latitude: point1.latitude, longitude: point1.longitude },
      { latitude: point2.latitude, longitude: point2.longitude }
    );
    return (distanceInMeters / 1000).toFixed(1); // Convert to km
  } catch (error) {
    console.error("Distance calculation error:", error);
    return null;
  }
};

/**
 * MongoDB $geoNear aggregation for nearby cars
 * @param {number} longitude
 * @param {number} latitude
 * @param {number} maxDistanceKm - Default 100km (increased from 30km)
 * @returns {Array} Aggregation pipeline
 */
export const getNearbyCarsPipeline = (longitude, latitude, maxDistanceKm = 100) => {
  return [
    {
      $geoNear: {
        near: {
          type: "Point",
          coordinates: [longitude, latitude]
        },
        distanceField: "distance",
        maxDistance: maxDistanceKm * 1000, // Convert km to meters
        spherical: true,
        query: { isAvailable: true, isDeleted: false }
      }
    },
    {
      $addFields: {
        distanceKm: { $round: [{ $divide: ["$distance", 1000] }, 1] }
      }
    }
  ];
};

/**
 * Get city search radius (increased for better coverage)
 * @param {string} cityName
 * @returns {number} Radius in km
 */
export const getCityRadius = (cityName) => {
  if (!cityName) return 100; // Default large radius

  const lowerCity = cityName.toLowerCase();

  // 🔥 Metro cities - very large radius
  const metroCities = [
    'delhi', 'mumbai', 'bangalore', 'bengaluru', 'hyderabad', 
    'chennai', 'kolkata', 'pune', 'ahmedabad'
  ];

  if (metroCities.some(city => lowerCity.includes(city))) {
    return 100; // 100km for metros
  }

  // 🔥 Tier-2 cities - large radius
  const tier2Cities = [
    'jaipur', 'lucknow', 'kochi', 'indore', 'chandigarh', 'bhopal',
    'visakhapatnam', 'nagpur', 'surat', 'vadodara', 'coimbatore',
    'ludhiana', 'agra', 'nashik', 'faridabad', 'meerut', 'rajkot',
    'gurgaon', 'gurugram', 'noida', 'ghaziabad', 'navi mumbai', 'thane'
  ];

  if (tier2Cities.some(city => lowerCity.includes(city))) {
    return 75; // 75km for tier-2
  }

  // 🔥 Smaller cities/towns - medium radius
  return 50; // 50km for smaller cities
};

/**
 * Validate coordinates
 */
export const isValidCoordinates = (longitude, latitude) => {
  return (
    typeof longitude === 'number' &&
    typeof latitude === 'number' &&
    longitude >= -180 && longitude <= 180 &&
    latitude >= -90 && latitude <= 90
  );
};