
import React, { useState } from 'react'
import Title from '../../components/owner/Title'
import { assets } from '../../assets/assets'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'
import { Loader2 } from 'lucide-react'

const AddCar = () => {
    const { axios, currency } = useAppContext()
    const [image, setImage] = useState(null)
    const [car, setCar] = useState({
        brand: '',
        model: '',
        year: new Date().getFullYear(),
        pricePerDay: '',
        category: '',
        transmission: '',
        fuel_type: '',
        seating_capacity: '',
        location: '',
        description: '',
    })
    const [isLoading, setIsLoading] = useState(false)

    // Validation
    const validateForm = () => {
        if (!image) {
            toast.error("Please upload a car image")
            return false
        }

        if (!car.brand.trim()) {
            toast.error("Brand is required")
            return false
        }

        if (!car.model.trim()) {
            toast.error("Model is required")
            return false
        }

        if (car.year < 1900 || car.year > new Date().getFullYear() + 1) {
            toast.error("Please enter a valid year")
            return false
        }

        if (!car.pricePerDay || car.pricePerDay <= 0) {
            toast.error("Please enter a valid price")
            return false
        }

        if (!car.category) {
            toast.error("Please select a category")
            return false
        }

        if (!car.transmission) {
            toast.error("Please select transmission type")
            return false
        }

        if (!car.fuel_type) {
            toast.error("Please select fuel type")
            return false
        }

        if (!car.seating_capacity || car.seating_capacity < 2 || car.seating_capacity > 12) {
            toast.error("Seating capacity must be between 2 and 12")
            return false
        }

        if (!car.location) {
            toast.error("Please select a location")
            return false
        }

        if (!car.description.trim() || car.description.trim().length < 20) {
            toast.error("Description must be at least 20 characters")
            return false
        }

        return true
    }

    // Handle form submission
    const onSubmitHandler = async (e) => {
        e.preventDefault()
        
        if (isLoading) return

        if (!validateForm()) return

        setIsLoading(true)

        try {
            const formData = new FormData()
            formData.append('image', image)
            formData.append('carData', JSON.stringify(car))
            
            const { data } = await axios.post('/api/owners/cars', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            })

            if (data.success) {
                toast.success(data.message || "Car added successfully")
                
                // Reset form
                setImage(null)
                setCar({
                    brand: '',
                    model: '',
                    year: new Date().getFullYear(),
                    pricePerDay: '',
                    category: '',
                    transmission: '',
                    fuel_type: '',
                    seating_capacity: '',
                    location: '',
                    description: '',
                })
            } else {
                toast.error(data.message || "Failed to add car")
            }
        } catch (error) {
            console.error("Add car error:", error)
            toast.error(error.response?.data?.message || "Failed to add car")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className='px-4 py-10 md:px-10 flex-1'>
            <Title 
                title="Add New Car" 
                subTitle="Fill in details to list a new car for booking, including pricing, availability, and car specifications."
            />
            
            <form onSubmit={onSubmitHandler} className='flex flex-col gap-5 text-gray-500 text-sm mt-6 max-w-xl'>
                {/* Car Image */}
                <div className='flex items-center gap-2 w-full'>
                    <label htmlFor="car-image" className='cursor-pointer'>
                        <img 
                            src={image ? URL.createObjectURL(image) : assets.upload_icon} 
                            alt="Upload" 
                            className='h-14 rounded hover:opacity-80 transition-opacity' 
                        />
                        <input 
                            type="file" 
                            id='car-image' 
                            accept="image/*" 
                            hidden 
                            onChange={(e) => setImage(e.target.files[0])} 
                            disabled={isLoading}
                        />
                    </label>
                    <p className='text-sm text-gray-500'>
                        Upload a clear picture of your car
                        {image && <span className='text-primary ml-2'>✓ Image selected</span>}
                    </p>
                </div>

                {/* Car Brand & Model */}
                <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                    <div className='flex flex-col w-full'>
                        <label className='font-medium'>Brand <span className='text-red-500'>*</span></label>
                        <input 
                            type="text" 
                            placeholder="e.g. BMW, Mercedes, Audi" 
                            required 
                            className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none focus:border-primary transition-colors' 
                            value={car.brand} 
                            onChange={(e) => setCar({...car, brand: e.target.value})} 
                            disabled={isLoading}
                        />
                    </div>
                    <div className='flex flex-col w-full'>
                        <label className='font-medium'>Model <span className='text-red-500'>*</span></label>
                        <input 
                            type="text" 
                            placeholder="e.g. X5, C-Class" 
                            required 
                            className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none focus:border-primary transition-colors' 
                            value={car.model} 
                            onChange={(e) => setCar({...car, model: e.target.value})} 
                            disabled={isLoading}
                        />
                    </div>
                </div>

                {/* Car Year, Price, Category */}
                <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6'>
                    <div className='flex flex-col w-full'>
                        <label className='font-medium'>Year <span className='text-red-500'>*</span></label>
                        <input 
                            type="number" 
                            placeholder={new Date().getFullYear()} 
                            required 
                            min="1900"
                            max={new Date().getFullYear() + 1}
                            className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none focus:border-primary transition-colors' 
                            value={car.year} 
                            onChange={(e) => setCar({...car, year: e.target.value})} 
                            disabled={isLoading}
                        />
                    </div>
                    <div className='flex flex-col w-full'>
                        <label className='font-medium'>Daily Price ({currency}) <span className='text-red-500'>*</span></label>
                        <input 
                            type="number" 
                            placeholder="100" 
                            required 
                            min="1"
                            className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none focus:border-primary transition-colors' 
                            value={car.pricePerDay} 
                            onChange={(e) => setCar({...car, pricePerDay: e.target.value})} 
                            disabled={isLoading}
                        />
                    </div>
                    <div className='flex flex-col w-full'>
                        <label className='font-medium'>Category <span className='text-red-500'>*</span></label>
                        <select 
                            onChange={(e) => setCar({...car, category: e.target.value})} 
                            value={car.category} 
                            className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none focus:border-primary transition-colors'
                            required
                            disabled={isLoading}
                        >
                            <option value="">Select a category</option>
                            <option value="Sedan">Sedan</option>
                            <option value="SUV">SUV</option>
                            <option value="Hatchback">Hatchback</option>
                            <option value="Luxury">Luxury</option>
                            <option value="Sports">Sports</option>
                            <option value="Electric">Electric</option>
                            <option value="Hybrid">Hybrid</option>
                        </select>
                    </div>
                </div>

                {/* Car Transmission, Fuel Type, Seating Capacity */}
                <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6'>
                    <div className='flex flex-col w-full'>
                        <label className='font-medium'>Transmission <span className='text-red-500'>*</span></label>
                        <select 
                            onChange={(e) => setCar({...car, transmission: e.target.value})} 
                            value={car.transmission} 
                            className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none focus:border-primary transition-colors'
                            required
                            disabled={isLoading}
                        >
                            <option value="">Select transmission</option>
                            <option value="Automatic">Automatic</option>
                            <option value="Manual">Manual</option>
                        </select>
                    </div>
                    <div className='flex flex-col w-full'>
                        <label className='font-medium'>Fuel Type <span className='text-red-500'>*</span></label>
                        <select 
                            onChange={(e) => setCar({...car, fuel_type: e.target.value})} 
                            value={car.fuel_type} 
                            className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none focus:border-primary transition-colors'
                            required
                            disabled={isLoading}
                        >
                            <option value="">Select fuel type</option>
                            <option value="Petrol">Petrol</option>
                            <option value="Diesel">Diesel</option>
                            <option value="Electric">Electric</option>
                            <option value="CNG">CNG</option>
                            <option value="Hybrid">Hybrid</option>
                        </select>
                    </div>
                    <div className='flex flex-col w-full'>
                        <label className='font-medium'>Seating Capacity <span className='text-red-500'>*</span></label>
                        <input 
                            type="number" 
                            placeholder="4" 
                            required 
                            min="2"
                            max="12"
                            className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none focus:border-primary transition-colors' 
                            value={car.seating_capacity} 
                            onChange={(e) => setCar({...car, seating_capacity: e.target.value})} 
                            disabled={isLoading}
                        />
                    </div>
                </div>

                {/* Car Location */}
                <div className='flex flex-col w-full'>
                    <label className='font-medium'>Location <span className='text-red-500'>*</span></label>
                    <select 
                        onChange={(e) => setCar({...car, location: e.target.value})} 
                        value={car.location} 
                        className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none focus:border-primary transition-colors'
                        required
                        disabled={isLoading}
                    >
                        <option value="">Select a location</option>
                        <option value="New York">New York</option>
                        <option value="Los Angeles">Los Angeles</option>
                        <option value="Houston">Houston</option>
                        <option value="Chicago">Chicago</option>
                    </select>
                </div>

                {/* Car Description */}
                <div className='flex flex-col w-full'>
                    <label className='font-medium'>Description <span className='text-red-500'>*</span></label>
                    <textarea 
                        rows={5} 
                        placeholder="Provide a detailed description of your car (minimum 20 characters)" 
                        required 
                        minLength={20}
                        maxLength={1000}
                        className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none focus:border-primary transition-colors resize-none' 
                        value={car.description} 
                        onChange={(e) => setCar({...car, description: e.target.value})}
                        disabled={isLoading}
                    ></textarea>
                    <p className='text-xs text-gray-400 mt-1'>
                        {car.description.length}/1000 characters
                    </p>
                </div>

                <button 
                    type="submit"
                    disabled={isLoading}
                    className='flex items-center justify-center gap-2 px-4 py-2.5 mt-4 bg-primary text-white rounded-md font-medium w-max cursor-pointer hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Listing...
                        </>
                    ) : (
                        <>
                            <img src={assets.tick_icon} alt="" />
                            List Your Car
                        </>
                    )}
                </button>
            </form>
        </div>
    )
}

export default AddCar
