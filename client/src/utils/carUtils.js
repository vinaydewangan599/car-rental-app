/**
 * Extract city name from car object
 * Handles both old (string) and new (GeoJSON) location formats
 */
export const getCarCity = (car) => {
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