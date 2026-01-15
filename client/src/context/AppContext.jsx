// // src/context/AppContext.jsx
// import { createContext, useContext, useState, useEffect } from "react";
// import { toast } from "react-hot-toast";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";

// axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

// const AppContext = createContext();

// export const AppProvider = ({ children }) => {
//   const navigate = useNavigate();
//   const currency = import.meta.env.VITE_CURRENCY || "₹";

//   const [token, setToken] = useState(null);
//   const [user, setUser] = useState(null);
//   const [isOwner, setIsOwner] = useState(false);
//   const [showLogin, setShowLogin] = useState(false);
//   const [pickupDate, setPickupDate] = useState("");
//   const [returnDate, setReturnDate] = useState("");
//   const [cars, setCars] = useState([]);

//   // Fetch logged-in user data
//   const fetchUser = async () => {
//     try {
//       const { data } = await axios.get("/api/users/data");
//       if (data.success) {
//         setUser(data.user);
//         setIsOwner(data.user.role === "owner");
//       } else {
//         navigate("/");
//       }
//     } catch (error) {
//       toast.error(error.message);
//     }
//   };

//   // Get token from localStorage
//   useEffect(() => {
//     const storedToken = localStorage.getItem("token");
//     setToken(storedToken);
//   }, []);

//   // Fetch user once token is available
//   useEffect(() => {
//     if (token) {
//       axios.defaults.headers.common["Authorization"] = `${token}`;
//       fetchUser();
      
//     }
//   }, [token]);

//   const fetchCars = async () => {
//     try {
//       const { data } = await axios.get("/api/users/cars");
//       if (data.success) setCars(data.cars);
//       else toast.error(data.message);
//     } catch (error) {
//       toast.error(error.message);
//     }
//   };
//   useEffect(() => {
//     if (token) {
//       fetchCars(); // fetch cars for the context
//     }
//   }, [token]);


//   const logout = () => {
//     localStorage.removeItem("token");
//     setToken(null);
//     setUser(null);
//     setIsOwner(false);
//     delete axios.defaults.headers.common["Authorization"];
//     toast.success("Logout Successfully");
//     navigate("/");
//   };

//   const value = {
//     navigate,
//     currency,
//     axios,
//     user,
//     setUser,
//     token,
//     setToken,
//     isOwner,
//     setIsOwner,
//     fetchUser,
//     showLogin,
//     setShowLogin,
//     logout,
//     fetchCars,
//     cars,
//     setCars,
//     pickupDate,
//     setPickupDate,
//     returnDate,
//     setReturnDate,
//   };

//   return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
// };

// export const useAppContext = () => useContext(AppContext);

// export default AppProvider;


// src/context/AppContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import axios from "axios";
import { useNavigate } from "react-router-dom";

// Configure axios defaults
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

  // Axios interceptor for handling 401 errors globally
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          handleLogout();
          toast.error("Session expired. Please login again.");
        } else if (error.response?.status === 403) {
          // Forbidden - wrong role trying to access resource
          toast.error("Access denied. You don't have permission.");
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [navigate]);

  // Fetch logged-in user data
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

  // Get token from localStorage on mount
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

  // Fetch all available cars (for users)
  const fetchCars = async () => {
    try {
      const { data } = await axios.get("/api/users/cars");
      if (data.success) {
        setCars(data.cars);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error("Fetch cars error:", error);
      // Don't show error toast for public car fetching
    }
  };

  // Fetch cars when component mounts (for public viewing)
  useEffect(() => {
    fetchCars();
  }, []);

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setIsOwner(false);
    delete axios.defaults.headers.common["Authorization"];
  };

  // Logout with navigation
  const logout = () => {
    handleLogout();
    toast.success("Logged out successfully");
    navigate("/");
  };

  // Handle successful login
  const handleLogin = (newToken, userData) => {
    setToken(newToken);
    setUser(userData);
    setIsOwner(userData.role === "owner");
    localStorage.setItem("token", newToken);
    axios.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;
    
    // Navigate based on role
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