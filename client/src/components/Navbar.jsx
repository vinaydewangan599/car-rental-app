
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { assets, menuLinks } from "../assets/assets";
import { useAppContext } from "../context/AppContext";
import { motion } from "motion/react";

const Navbar = () => {
  const { setShowLogin, user, logout, isOwner } = useAppContext();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  console.log("NAVBAR USER 👉", user);

  // Navigate to owner dashboard
  const goToDashboard = () => {
    navigate("/owner");
    setOpen(false);
  };

  // Close mobile menu when clicking a link
  const handleLinkClick = () => {
    setOpen(false);
  };

  return (
    <motion.div
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`flex items-center justify-between px-6 md:px-16 lg:px-24 xl:px-32 py-4 text-gray-600 border-b border-borderColor relative transition-all ${
        location.pathname === "/" ? "bg-light" : "bg-white"
      }`}
    >
      {/* Logo */}
      <Link to="/" onClick={handleLinkClick}>
        <motion.img
          whileHover={{ scale: 1.05 }}
          src={assets.logo}
          alt="Company logo"
          className="h-8"
        />
      </Link>

      {/* Desktop & Mobile Menu */}
      <div
        className={`max-sm:fixed max-sm:h-screen max-sm:w-full max-sm:top-16 max-sm:border-t border-borderColor right-0 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8 max-sm:p-4 transition-all duration-300 z-50 ${
          open ? "max-sm:translate-x-0" : "max-sm:-translate-x-full"
        } ${location.pathname === "/" ? "bg-light" : "bg-white"}`}
      >
        
        {/* Navigation Links */}
        <div className="flex gap-6">
          {/* Always visible */}
          <Link
            to="/"
            onClick={handleLinkClick}
            className={`hover:text-primary transition-colors ${
              location.pathname === "/" ? "text-primary font-medium" : ""
            }`}
          >
            Home
          </Link>

          <Link
            to="/cars"
            onClick={handleLinkClick}
            className={`hover:text-primary transition-colors ${
              location.pathname === "/cars" ? "text-primary font-medium" : ""
            }`}
          >
            Cars
          </Link>

          {/* If logged in & role === user */}
          {user && user.role === "user" && (
            <Link
              to="/my-bookings"
              onClick={handleLinkClick}
              className={`hover:text-primary transition-colors ${
                location.pathname === "/my-bookings"
                  ? "text-primary font-medium"
                  : ""
              }`}
            >
              My Bookings
            </Link>
          )}

          {/* If logged in & role === owner */}
          {user && user.role === "owner" && (
            <Link
              to="/owner/add-car"
              onClick={handleLinkClick}
              className={`hover:text-primary transition-colors ${
                location.pathname === "/owner/add-car"
                  ? "text-primary font-medium"
                  : ""
              }`}
            >
              Add Car
            </Link>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex max-sm:flex-col items-start sm:items-center gap-6">
          {/* Owner Dashboard / List Cars Button */}
          {user &&
            (isOwner ? (
              // If user is owner, show Dashboard button
              <button
                onClick={goToDashboard}
                className="cursor-pointer hover:text-primary transition-colors font-medium"
              >
                Dashboard
              </button>
            ) : null)
            // Users don't see "List Cars" button anymore
          }

          {/* Login / Logout Button */}
          <button
            onClick={() => {
              if (user) {
                logout();
              } else {
                setShowLogin(true);
              }
              setOpen(false);
            }}
            className="cursor-pointer px-8 py-2 bg-primary hover:bg-primary-dull transition-all text-white rounded-lg font-medium"
          >
            {user ? "Logout" : "Login"}
          </button>
        </div>
      </div>

      {/* Mobile Menu Toggle */}
      <button
        className="sm:hidden cursor-pointer"
        aria-label="Menu"
        onClick={() => setOpen(!open)}
      >
        <img
          src={open ? assets.close_icon : assets.menu_icon}
          alt={open ? "close menu" : "open menu"}
        />
      </button>
    </motion.div>
  );
};

export default Navbar;
