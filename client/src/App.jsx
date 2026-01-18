
import React, { useEffect } from 'react'
import { Route, Routes, useLocation, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Footer from './components/Footer'
import CarDetails from './pages/CarDetails'
import Cars from './pages/Cars'
import MyBookings from './pages/MyBookings'
import Layout from './pages/owner/Layout'
import Dashboard from './pages/owner/Dashboard'
import AddCar from './pages/owner/AddCar'
import ManageCars from './pages/owner/ManageCars'
import ManageBookings from './pages/owner/ManageBookings'
import Login from './components/Login'
import { Toaster } from 'react-hot-toast'
import { useAppContext } from './context/AppContext'
import { Loader2 } from 'lucide-react'


// Protected Route Component for Users
const ProtectedUserRoute = ({ children }) => {
  const { user, isLoading } = useAppContext()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/" replace />
  }

  if (user.role !== 'user') {
    return <Navigate to="/owner" replace />
  }

  return children
}

// Protected Route Component for Owners - FIXED
const ProtectedOwnerRoute = ({ children }) => {
  const { user, isLoading } = useAppContext()

  // Show loading spinner while checking auth
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  // If no user, redirect to home
  if (!user) {
    return <Navigate to="/" replace />
  }

  // If user is not owner, redirect to home
  if (user.role !== 'owner') {
    return <Navigate to="/" replace />
  }

  // User is owner, render children
  return children
}

const App = () => {
  const { showLogin, isLoading } = useAppContext()
  const location = useLocation()
  const isOwnerPath = location.pathname.startsWith('/owner')

  return (
    <>
      <Toaster 
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#333',
            color: '#fff',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      
      {showLogin && <Login />}
      
      {!isOwnerPath && <Navbar />}
      
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path='/cars' element={<Cars />} />
        <Route path='/car-details/:id' element={<CarDetails />} />
        
        {/* Protected User Routes */}
        <Route 
          path='/my-bookings' 
          element={
            <ProtectedUserRoute>
              <MyBookings />
            </ProtectedUserRoute>
          } 
        />
        
        {/* Protected Owner Routes */}
        <Route 
          path='/owner' 
          element={
            <ProtectedOwnerRoute>
              <Layout />
            </ProtectedOwnerRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="add-car" element={<AddCar />} />
          <Route path="manage-cars" element={<ManageCars />} />
          <Route path="manage-bookings" element={<ManageBookings />} />
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      
      {!isOwnerPath && <Footer />}
    </>
  )
}

export default App