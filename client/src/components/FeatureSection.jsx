// import React from 'react'
// import Title from './Title'
// import CarCard from './CarCard'
// import { dummyCarData, assets } from '../assets/assets'
// import {useNavigate} from 'react-router-dom'
// import { useAppContext } from '../context/AppContext'
// import {motion} from 'motion/react';

// const FeatureSection = () => {
//     const navigate = useNavigate()
//     const {cars} = useAppContext(); 

//   return (
//     <motion.div 
//     initial={{ opacity: 0, y:40 }}
//     animate={{ opacity: 1, y:0 }}
//     transition={{ duration: 1, ease: "easeInOut" }}
//     className='flex flex-col items-center py-24 px-6 md:px-16 lg:px-24 xl:px-32'>
//       <motion.div
//        initial={{ opacity: 0, y:20 }}
//     animate={{ opacity: 1, y:0 }}
//     transition={{ duration: 1, delay: 0.5}}
//       >
//         <Title title='Featured Vehicles' subTitle='Explore our selection of premium vehicles available for your next adventure.' />
//       </motion.div>
//       <motion.div 
//       initial={{ opacity: 0, y:100 }}
//       animate={{ opacity: 1, y:0 }}
//       transition={{ duration: 1, delay: 0.5}}
//       className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-18'>
//         {
//             cars.slice(0, 6).map((car) => (
//                 <motion.div 
//                 initial={{ opacity: 0, scale: 0.95}}
//                 animate={{ opacity: 1, scale: 1}}
//                 transition={{ duration: 0.4, ease: "easeOut"}}
//                 key={car._id}>
//                     <CarCard car={car} />
//                 </motion.div>
//             ))
//         }
//         </motion.div>

//         <motion.button 
//         initial={{ opacity: 0, y:20 }}
//         whileInView={{ opacity: 1, y:0 }}
//         transition={{ duration: 0.4, delay: 0.6}}
//         onClick={() => { navigate('/cars'); scrollTo(0, 0); }}
//         className='flex items-center justify-center gap-2 px-6 py-2 border border-borderColor hover:bg-gray-50 rounded-md mt-18 cursor-pointer'>
//             Explore all cars <img src={assets.arrow_icon} alt="arrow" />
//         </motion.button>
//     </motion.div>
//   )
// }
// export default FeatureSection

import React, { useState, useEffect } from 'react'
import Title from './Title'
import CarCard from './CarCard'
import { assets } from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import { useSocket } from '../context/SocketContext' // 🔥 ADD THIS
import { motion } from 'motion/react'

const FeatureSection = () => {
  const navigate = useNavigate()
  const { cars, setCars } = useAppContext()
  const { socket } = useSocket() // 🔥 ADD THIS
  const [displayCars, setDisplayCars] = useState([])

  // Update display cars when cars change
  useEffect(() => {
    setDisplayCars(cars.slice(0, 6))
  }, [cars])

  // 🔥 REAL-TIME UPDATES - Listen for car events
  useEffect(() => {
    if (!socket) return

    console.log('🔌 Setting up real-time listeners in FeatureSection')

    // New car added
    socket.on('car-added', (data) => {
      console.log('🔔 FeatureSection: car-added event received', data)
      
      setCars(prev => {
        // Check if car already exists
        if (prev.some(car => car._id === data.car._id)) {
          return prev
        }
        return [data.car, ...prev]
      })
    })

    // Car availability changed
    socket.on('car-availability-changed', (data) => {
      console.log('🔔 FeatureSection: car-availability-changed event received', data)
      
      setCars(prev => prev.map(car => 
        car._id === data.carId 
          ? { ...car, isAvailable: data.isAvailable }
          : car
      ))
    })

    // Car deleted
    socket.on('car-deleted', (data) => {
      console.log('🔔 FeatureSection: car-deleted event received', data)
      
      setCars(prev => prev.filter(car => car._id !== data.carId))
    })

    // Cleanup
    return () => {
      console.log('🧹 Cleaning up FeatureSection listeners')
      socket.off('car-added')
      socket.off('car-availability-changed')
      socket.off('car-deleted')
    }
  }, [socket, setCars])

  return (
    <motion.div 
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, ease: "easeInOut" }}
      className='flex flex-col items-center py-24 px-6 md:px-16 lg:px-24 xl:px-32'
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.5 }}
      >
        <Title 
          title='Featured Vehicles' 
          subTitle='Explore our selection of premium vehicles available for your next adventure.' 
        />
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.5 }}
        className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-18'
      >
        {displayCars.map((car) => (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            key={car._id}
          >
            <CarCard car={car} />
          </motion.div>
        ))}
      </motion.div>

      <motion.button 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.6 }}
        onClick={() => { navigate('/cars'); scrollTo(0, 0); }}
        className='flex items-center justify-center gap-2 px-6 py-2 border border-borderColor hover:bg-gray-50 rounded-md mt-18 cursor-pointer'
      >
        Explore all cars <img src={assets.arrow_icon} alt="arrow" />
      </motion.button>
    </motion.div>
  )
}

export default FeatureSection
