import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAppContext } from './AppContext';
import toast from 'react-hot-toast';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const { user } = useAppContext();

  useEffect(() => {
    if (!user) {
      // Disconnect socket if user logs out
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setIsConnected(false);
      }
      return;
    }

    // Initialize socket connection
    const newSocket = io(import.meta.env.VITE_BASE_URL || 'http://localhost:3000', {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    newSocket.on('connect', () => {
      console.log('✅ Socket connected:', newSocket.id);
      setIsConnected(true);
      
      // Join room with user ID
      newSocket.emit('join', user._id);
    });

    newSocket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
      setIsConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setIsConnected(false);
    });

    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  // Listen for events specific to this user
  useEffect(() => {
    if (!socket || !user) return;

    // User-specific events
    socket.on(`new-booking:${user._id}`, (data) => {
      console.log('🔔 New booking:', data);
      toast.success(data.message, { duration: 5000 });
    });

    socket.on(`booking-updated:${user._id}`, (data) => {
      console.log('🔔 Booking updated:', data);
      toast.success(data.message, { duration: 5000 });
    });

    socket.on(`booking-cancelled-by-user:${user._id}`, (data) => {
      console.log('🔔 Booking cancelled:', data);
      toast.info(data.message);
    });

    // Global events (for car updates)
    socket.on('car-availability-changed', (data) => {
      console.log('🔔 Car availability changed:', data);
    });

    socket.on('car-deleted', (data) => {
      console.log('🔔 Car deleted:', data);
    });

    return () => {
      socket.off(`new-booking:${user._id}`);
      socket.off(`booking-updated:${user._id}`);
      socket.off(`booking-cancelled-by-user:${user._id}`);
      socket.off('car-availability-changed');
      socket.off('car-deleted');
    };
  }, [socket, user]);

  const value = {
    socket,
    isConnected,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};

export default SocketContext;