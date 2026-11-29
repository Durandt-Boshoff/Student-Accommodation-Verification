const supabase = require("./config/supabase");

const validateProperty = (property, isCreated = false) => {
  if (!property || typeof property !== "object" || Array.isArray(property)) {
    return {
      error: "Invalid property data"
    };
  }
  
  const allowedFields = [
    "name",
    "city",
    "suburb",
    "address",
    "monthly_rent",
    "verification_status",
    "verified",
    "rooms_available"
  ];

  const invalidFields = Object.keys(property).filter(
    (field) => !allowedFields.includes(field)
  );

  if (invalidFields.length > 0) {
    return {
      error: "Invalid fields provided",
      invalidFields
    };
  }

  if (isCreated && (!property.name || !property.city)) {
    return {
      error: "Name and city are required"
    };
  }

  if (isCreated && property.monthly_rent === undefined) {
    return {
      error: "Monthly rent is required"
    };
  }

  const stringFields = [
    "name",
    "city",
    "suburb",
    "address",
    "verification_status"
  ];

  for (const field of stringFields) {
    if (property[field] !== undefined) {
      if (
        typeof property[field] !== "string" ||
        !property[field].trim()
      ) {
        return {
          error: `${field} must be a non-empty string`
        };
      }
    }
  }

  if (property.monthly_rent !== undefined) {
    const rent = Number(property.monthly_rent);

    if (
      property.monthly_rent === null ||
      property.monthly_rent === "" ||
      !Number.isFinite(rent) ||
      rent <= 0
    ) {
      return {
        error: "Monthly rent must be a valid positive number"
      };
    }
  }

  if (property.rooms_available !== undefined) {
    const rooms = Number(property.rooms_available);

    if (
      property.rooms_available === null ||
      property.rooms_available === "" ||
      !Number.isInteger(rooms) ||
      rooms < 0
    ) {
      return {
        error: "Rooms available must be a non-negative whole number"
      };
    }
  }

  if (
    property.verified !== undefined &&
    typeof property.verified !== "boolean"
  ) {
    return {
      error: "Verified must be a boolean"
    };
  }

  return { error: null };
}

// GET /api/properties (supports optional ?city=, ?suburb=, ?maxPrice=, and ?verification_status=)
const getAllProperties = async (req, res) => {
  try {
    const { city, suburb, maxPrice, verification_status } = req.query;

    const { data, error } = await supabase
      .from("properties")
      .select("*");

    if (error) {
      return res.status(500).json({
        message: "Failed to retrieve properties",
        error: error.message
      });
    }

    let results = data || [];

    if (city) {
      results = results.filter(
        (p) => p.city && p.city.toLowerCase() === String(city).toLowerCase()
      );
    }

    if (suburb) {
      results = results.filter(
        (p) => p.suburb && p.suburb.toLowerCase() === String(suburb).toLowerCase()
      );
    }

    if (verification_status) {
      results = results.filter(
        (p) =>
          p.verification_status &&
          p.verification_status.toLowerCase() === String(verification_status).toLowerCase()
      );
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      const limit = Number(maxPrice);

      if (!Number.isFinite(limit) || limit < 0) {
        return res.status(400).json({
          error: "maxPrice must be a valid non-negative number"
        });
      }

      results = results.filter(
        (p) => Number(p.monthly_rent) <= limit
      );
    }

    return res.status(200).json(results);
  } catch (error) {
    console.error("Get all properties error:", error.message);

    return res.status(500).json({
      message: "Failed to retrieve properties",
      error: error.message
    });
  }
};

// GET /api/properties/:id
const getPropertyById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        error: "Invalid property ID"
      });
    }

    const { data, error } = await supabase
      .from("properties")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return res.status(404).json({
          error: "Property not found"
        });
      }

      return res.status(500).json({
        message: "Failed to retrieve property",
        error: error.message
      });
    }

    return res.status(200).json(data);

  } catch (error) {
    console.error("Get property by ID error:", error.message);
    
    return res.status(500).json({
      message: "Failed to retrieve property",
      error: error.message 
    });
  }
};

// POST /api/properties
const createProperty = async (req, res) => {
  try {
    const validation = validateProperty(req.body, true);

    if (validation.error) {
      return res.status(400).json(validation);
    }

    const {
      name,
      city,
      suburb,
      address,
      monthly_rent,
      verification_status,
      verified,
      rooms_available
    } = req.body;

    const resolvedStatus =
      verification_status ||
      (verified ? "Platform Verified" : "Unverified");

    const isVerified = resolvedStatus !== "Unverified";

    const { data, error } = await supabase
      .from("properties")
      .insert([
        {
          name: name.trim(),
          city: city.trim(),
          suburb: suburb?.trim() || null,
          address: address?.trim() || "",
          monthly_rent: Number(monthly_rent),
          verification_status: resolvedStatus,
          verified: isVerified,
          rooms_available: rooms_available !== undefined
            ? Number(rooms_available)
            : 1
        }
      ])
      .select()
      .single();

    if (error) {
      return res.status(500).json({
        message: "Failed to create property",
        error: error.message
      });
    }

    return res.status(201).json(data);

  } catch (error) {
    console.error("Property operation error:", error.message);

    return res.status(500).json({
      message: "An unexpected error occurred",
      error: error.message
    });
  }
};

const updateProperty = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        error: "Invalid property ID"
      });
    }

    const updates = req.body;

    if (
      !updates ||
      typeof updates !== "object" ||
      Array.isArray(updates) ||
      Object.keys(updates).length === 0
    ) {
      return res.status(400).json({
        error: "Please provide at least one field to update"
      });
    }

    if (
      updates.verified !== undefined &&
      updates.verification_status === undefined
    ) {
      return res.status(400).json({
        error: "Please update verification_status instead of verified"
      });
    }

    const validation = validateProperty(updates);

    if (validation.error) {
      return res.status(400).json(validation);
    }

    const cleanUpdates = { ...updates };

    if (cleanUpdates.name !== undefined) {
      cleanUpdates.name = cleanUpdates.name.trim();
    }

    if (cleanUpdates.city !== undefined) {
      cleanUpdates.city = cleanUpdates.city.trim();
    }

    if (cleanUpdates.suburb !== undefined) {
      cleanUpdates.suburb = cleanUpdates.suburb.trim();
    }

    if (cleanUpdates.address !== undefined) {
      cleanUpdates.address = cleanUpdates.address.trim();
    }

    if (cleanUpdates.verification_status !== undefined) {
      cleanUpdates.verification_status =
        cleanUpdates.verification_status.trim();
    }

    if (cleanUpdates.monthly_rent !== undefined) {
      cleanUpdates.monthly_rent = Number(cleanUpdates.monthly_rent);
    }

    if (cleanUpdates.rooms_available !== undefined) {
      cleanUpdates.rooms_available = Number(cleanUpdates.rooms_available);
    }

    if (cleanUpdates.verification_status !== undefined) {
      cleanUpdates.verified =
        cleanUpdates.verification_status !== "Unverified";
    }

    const { data, error } = await supabase
      .from("properties")
      .update(cleanUpdates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return res.status(404).json({
          error: "Property not found"
        });
      }

      return res.status(500).json({
        message: "Failed to update property",
        error: error.message
      });
    }

    return res.status(200).json(data);

  } catch (error) {
    console.error("Property operation error:", error.message);

      return res.status(500).json({
        message: "An unexpected error occurred",
        error: error.message
    });
  }
};

const deleteProperty = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== "string" || !id.trim()) {
      return res.status(400).json({
        error: "Invalid property ID"
      });
    }

    const { data, error } = await supabase
      .from("properties")
      .delete()
      .eq("id", id)
      .select()
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return res.status(404).json({
          error: "Property not found"
        });
      }

      return res.status(500).json({
        message: "Failed to delete property",
        error: error.message
      });
    }

    return res.status(200).json({
      message: "Property deleted successfully",
      property: data
    });
  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
};

module.exports = {
  getAllProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty
};