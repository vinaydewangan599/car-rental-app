// Updated addCar function in ownerController.js

export const addCar = async (req, res) => {
  try {
    const { _id, role } = req.user;

    if (role !== 'owner') {
      return res.status(403).json({ 
        success: false, 
        message: "Only owners can add cars" 
      });
    }

    const carData = JSON.parse(req.body.carData);
    const imageFile = req.file;

    if (!imageFile) {
      return res.status(400).json({ 
        success: false, 
        message: "Car image is required" 
      });
    }

    // 🔥 VALIDATE GEO DATA
    const { city, latitude, longitude } = carData;

    if (!city || !latitude || !longitude) {
      return res.status(400).json({ 
        success: false, 
        message: "City and coordinates are required" 
      });
    }

    // Validate coordinates
    if (
      typeof latitude !== 'number' || 
      typeof longitude !== 'number' ||
      latitude < -90 || latitude > 90 ||
      longitude < -180 || longitude > 180
    ) {
      return res.status(400).json({ 
        success: false, 
        message: "Invalid coordinates" 
      });
    }

    // Upload image (keep existing logic)
    const optimizedImageUrl = await uploadAndOptimizeImage(imageFile, '/cars');

    // 🔥 CREATE CAR WITH GEOJSON
    const car = await Car.create({
      owner: _id,
      brand: carData.brand,
      model: carData.model,
      year: carData.year,
      category: carData.category,
      seating_capacity: carData.seating_capacity,
      fuel_type: carData.fuel_type,
      transmission: carData.transmission,
      pricePerDay: carData.pricePerDay,
      description: carData.description,
      image: optimizedImageUrl,
      
      // 🔥 GeoJSON location
      location: {
        type: 'Point',
        coordinates: [longitude, latitude] // [lng, lat]
      },
      city: city
    });

    res.status(201).json({ 
      success: true, 
      message: "Car added successfully",
      car
    });

  } catch (error) {
    console.error("Add car error:", error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        success: false, 
        message: messages.join(', ') 
      });
    }
    
    res.status(500).json({ 
      success: false, 
      message: "Server error while adding car" 
    });
  }
};