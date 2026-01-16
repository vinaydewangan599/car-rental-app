import { createContext, useContext, useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { getCurrentLocation } from "../utils/locationUtils";

axios.defaults.baseURL = import.meta.env.VITE_BASE_URL || "http://localhost:3000";
axios.defaults.headers.common["Content-Type"] = "application/json";

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const navigate = useNavigate();
  const currency = import.meta.env.VITE_CURRENCY || "₹";

  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [cars, setCars] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // 🔥 NEW: Location state
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationPermission, setLocationPermission] = useState(null); // 'granted', 'denied', null

  // Axios interceptor
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          handleLogout();
          toast.error("Session expired. Please login again.");
        } else if (error.response?.status === 403) {
          toast.error("Access denied. You don't have permission.");
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [navigate]);

  // 🔥 NEW: Request current location on mount
  useEffect(() => {
    const requestLocation = async () => {
      try {
        const location = await getCurrentLocation();
        setCurrentLocation(location);
        setLocationPermission('granted');
        console.log("✅ Location obtained:", location);
      } catch (error) {
        console.log("❌ Location denied or unavailable");
        setLocationPermission('denied');
      }
    };

    requestLocation();
  }, []);

  // Fetch user
  const fetchUser = async () => {
    try {
      const { data } = await axios.get("/api/users/data");
      if (data.success) {
        setUser(data.user);
        setIsOwner(data.user.role === "owner");
      } else {
        handleLogout();
      }
    } catch (error) {
      console.error("Fetch user error:", error);
      handleLogout();
    } finally {
      setIsLoading(false);
    }
  };

  // Get token from localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      setToken(storedToken);
      axios.defaults.headers.common["Authorization"] = `Bearer ${storedToken}`;
    } else {
      setIsLoading(false);
    }
  }, []);

  // Fetch user once token is available
  useEffect(() => {
    if (token) {
      fetchUser();
    }
  }, [token]);

  // 🔥 UPDATED: Fetch cars (nearby or default)
  const fetchCars = async () => {
    try {
      let endpoint = "/api/users/cars";
      let params = {};

      // If user has current location, fetch nearby cars (30km radius)
      if (currentLocation && locationPermission === 'granted') {
        endpoint = "/api/bookings/nearby";
        params = {
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          maxDistance: 30
        };
      }

      const { data } = await axios.get(endpoint, { params });
      
      if (data.success) {
        setCars(data.cars || data.cars);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Fetch cars error:", error);
    }
  };

  // Fetch cars when location is determined
  useEffect(() => {
    if (locationPermission !== null) {
      fetchCars();
    }
  }, [locationPermission, currentLocation]);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setIsOwner(false);
    delete axios.defaults.headers.common["Authorization"];
  };

  const logout = () => {
    handleLogout();
    toast.success("Logged out successfully");
    navigate("/");
  };

  // Login
  const handleLogin = (newToken, userData) => {
    setToken(newToken);
    setUser(userData);
    setIsOwner(userData.role === "owner");
    localStorage.setItem("token", newToken);
    axios.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;
    
    if (userData.role === "owner") {
      navigate("/owner");
    } else {
      navigate("/");
    }
  };

  const value = {
    navigate,
    currency,
    axios,
    user,
    setUser,
    token,
    setToken,
    isOwner,
    setIsOwner,
    isLoading,
    fetchUser,
    showLogin,
    setShowLogin,
    logout,
    handleLogin,
    fetchCars,
    cars,
    setCars,
    pickupDate,
    setPickupDate,
    returnDate,
    setReturnDate,
    
    // 🔥 NEW: Location data
    currentLocation,
    setCurrentLocation,
    locationPermission,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within AppProvider");
  }
  return context;
};

export default AppProvider;