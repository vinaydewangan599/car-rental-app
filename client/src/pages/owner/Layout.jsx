

import React, { useEffect } from 'react'
import NavbarOwner from '../../components/owner/NavbarOwner'
import Sidebar from '../../components/owner/Sidebar'
import { Outlet, useNavigate } from 'react-router-dom'
import { useAppContext } from '../../context/AppContext'
import { Loader2 } from 'lucide-react'

const Layout = () => {
  const { user, isOwner, isLoading, setShowLogin } = useAppContext()
  const navigate = useNavigate()

  useEffect(() => {
    // If not loading and user is not an owner, redirect
    if (!isLoading && user && !isOwner) {
      navigate('/')
    }
    
    // If not loading and no user, show login
    if (!isLoading && !user) {
      setShowLogin(true)
      navigate('/')
    }
  }, [isOwner, user, isLoading, navigate, setShowLogin])

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  // Don't render if not owner
  if (!isOwner || !user) {
    return null
  }

  return (
    <div className='flex flex-col min-h-screen'>
      <NavbarOwner />
      <div className='flex flex-1'>
        <Sidebar />
        <Outlet />
      </div>
    </div>
  )
}

export default Layout