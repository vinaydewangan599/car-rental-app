import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;

const carSchema = new mongoose.Schema({
  owner: {
    type: ObjectId, 
    ref: 'User',
    required: [true, "Car must have an owner"],
    index: true
  },
  brand: {
    type: String, 
    required: [true, "Brand is required"],
    trim: true
  },
  model: {
    type: String, 
    required: [true, "Model is required"],
    trim: true
  },
  image: {
    type: String, 
    required: [true, "Image is required"]
  },
  year: {
    type: Number, 
    required: [true, "Year is required"],
    min: [1900, "Year must be 1900 or later"],
    max: [new Date().getFullYear() + 1, "Year cannot be in the future"]
  },
  category: {
    type: String, 
    required: [true, "Category is required"],
    enum: {
      values: ['Sedan', 'SUV', 'Hatchback', 'Luxury', 'Sports', 'Electric', 'Hybrid'],
      message: "Invalid category"
    }
  },
  seating_capacity: {
    type: Number, 
    required: [true, "Seating capacity is required"],
    min: [2, "Minimum seating capacity is 2"],
    max: [12, "Maximum seating capacity is 12"]
  },
  fuel_type: {
    type: String, 
    required: [true, "Fuel type is required"],
    enum: {
      values: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'],
      message: "Invalid fuel type"
    }
  },
  transmission: {
    type: String, 
    required: [true, "Transmission type is required"],
    enum: {
      values: ['Manual', 'Automatic'],
      message: "Transmission must be Manual or Automatic"
    }
  },
  pricePerDay: {
    type: Number, 
    required: [true, "Price per day is required"],
    min: [1, "Price must be at least 1"]
  },
  
  // 🔥 GeoJSON Location (for geo queries)
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true,
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: [true, "Coordinates are required"],
      validate: {
        validator: function(coords) {
          return coords.length === 2 && 
                 coords[0] >= -180 && coords[0] <= 180 && // longitude
                 coords[1] >= -90 && coords[1] <= 90;     // latitude
        },
        message: "Invalid coordinates format"
      }
    }
  },
  
  // City name (for display and search)
  city: {
    type: String,
    required: [true, "City is required"],
    trim: true,
    index: true
  },
  
  // 🔥 NEW: Full address field
  address: {
    type: String,
    required: [true, "Address is required"],
    trim: true,
    minlength: [10, "Address must be at least 10 characters"],
    maxlength: [200, "Address cannot exceed 200 characters"]
  },
  
  description: {
    type: String, 
    required: [true, "Description is required"],
    minlength: [20, "Description must be at least 20 characters"],
    maxlength: [1000, "Description cannot exceed 1000 characters"]
  },
  isAvailable: {
    type: Boolean, 
    default: true,
    index: true
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// 🔥 CRITICAL: 2dsphere index for geospatial queries
carSchema.index({ location: "2dsphere" });

// Compound indexes
carSchema.index({ city: 1, isAvailable: 1 });
carSchema.index({ owner: 1, isDeleted: 1 });
carSchema.index({ isAvailable: 1, isDeleted: 1 });

// Soft delete method
carSchema.methods.softDelete = function() {
  this.isDeleted = true;
  this.isAvailable = false;
  return this.save();
};

const Car = mongoose.model("Car", carSchema);

export default Car;