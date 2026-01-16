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
 * @param {number} maxDistanceKm - Default 30km
 * @returns {Array} Aggregation pipeline
 */
export const getNearbyCarsPipeline = (longitude, latitude, maxDistanceKm = 30) => {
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
 * Get city boundaries (approximate radius in km)
 * @param {string} cityName
 * @returns {number} Radius in km
 */
export const getCityRadius = (cityName) => {
  const metroRadius = {
    'Delhi': 50,
    'Mumbai': 50,
    'Bangalore': 40,
    'Bengaluru': 40,
    'Hyderabad': 40,
    'Chennai': 40,
    'Kolkata': 40,
    'Pune': 35,
    'Ahmedabad': 35,
    'Gurgaon': 30,
    'Noida': 30,
    'Gurugram': 30,
    'Navi Mumbai': 30,
    'Thane': 30
  };

  return metroRadius[cityName] || 25; // Default 25km for other cities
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