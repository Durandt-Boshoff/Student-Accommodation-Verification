import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function EditAccommodation() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    city: "",
    suburb: "",
    address: "",
    monthly_rent: "",
    verification_status: "",
    verified: false,
    rooms_available: "",
  });

  const AREA_DETAILS = {
    Braamfontein: {
        city: "Johannesburg",
        suburb: "Braamfontein",
    },
    "Auckland Park": {
        city: "Johannesburg",
        suburb: "Auckland Park",
    },
    Doornfontein: {
        city: "Johannesburg",
        suburb: "Doornfontein",
    },
    "Johannesburg CBD": {
        city: "Johannesburg",
        suburb: "Johannesburg CBD",
    },
    Hatfield: {
        city: "Pretoria",
        suburb: "Hatfield",
    },
    };

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

useEffect(() => {
  const fetchAccommodation = async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/properties/${id}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Failed to load accommodation"
        );
      }

      setFormData({
        name: data.name || "",
        city: data.city || "",
        suburb: data.suburb || "",
        address: data.address || "",
        monthly_rent: data.monthly_rent ?? "",
        verification_status: data.verification_status || "Unverified",
        verified: data.verified ?? false,
        rooms_available: data.rooms_available ?? "",
      });

    } catch (error) {
      console.error("Fetch accommodation error:", error);
      setError(error.message);

    } finally {
      setIsLoading(false);
    }
  };

  fetchAccommodation();
}, [id]);

const handleChange = (e) => {
  const { name, value } = e.target;

  setFormData((prev) => ({
    ...prev,
    [name]: value,
  }));
};

const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    setIsSaving(true);
    setError("");

    const payload = {
      name: formData.name.trim(),
      city: AREA_DETAILS[formData.area].city,
      suburb: AREA_DETAILS[formData.area].suburb,
      address: formData.address.trim(),
      monthly_rent: Number(formData.monthly_rent),
      verification_status: formData.verification_status,
      rooms_available: Number(formData.rooms_available),
    };

    const response = await fetch(
      `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/properties/${id}`,
      {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || data.error || "Failed to update accommodation"
      );
    }

    navigate("/admin/properties");

  } catch (error) {
    console.error("Update accommodation error:", error);
    setError(error.message);

  } finally {
    setIsSaving(false);
  }
};

if (isLoading) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
      <p className="text-sm font-medium text-[#64748B]">
        Loading accommodation...
      </p>
    </div>
  );
}

return (
  <div className="min-h-screen bg-[#F8FAFC] px-4 py-8 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-330 rounded-3xl border border-[#F1F5F9] bg-white p-6 shadow-sm sm:p-8 lg:p-10">

      <div className="mb-8">
        <h1 className="text-[28px] font-bold text-[#0F172A]">
          Edit Accommodation
        </h1>

        <p className="mt-2 text-sm text-[#64748B]">
          Update the accommodation details and verification status.
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm font-medium text-red-600">
            {error}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* PROPERTY NAME */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#1E293B]">
            Property Name
          </label>

          <input
            type="text"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            className="h-11.25 w-full rounded-2xl border border-[#E2E8F0] px-3.5 text-sm outline-none focus:border-[#087CFF]"
          />
        </div>

        {/* CITY AND SUBURB */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#1E293B]">
              City
            </label>

            <input
              type="text"
              name="city"
              required
              value={formData.city}
              onChange={handleChange}
              className="h-11.25 w-full rounded-2xl border border-[#E2E8F0] px-3.5 text-sm outline-none focus:border-[#087CFF]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#1E293B]">
              Suburb
            </label>

            <input
              type="text"
              name="suburb"
              value={formData.suburb}
              onChange={handleChange}
              required
              className="h-11.25 w-full rounded-2xl border border-[#E2E8F0] px-3.5 text-sm outline-none focus:border-[#087CFF]"
            />
          </div>

        </div>

        {/* ADDRESS */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#1E293B]">
            Full Address
          </label>

          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
            required
            className="h-11.25 w-full rounded-2xl border border-[#E2E8F0] px-3.5 text-sm outline-none focus:border-[#087CFF]"
          />
        </div>

        {/* RENT AND ROOMS */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#1E293B]">
              Monthly Rent (ZAR)
            </label>

            <input
              type="number"
              name="monthly_rent"
              min="1"
              required
              value={formData.monthly_rent}
              onChange={handleChange}
              className="h-11.25 w-full rounded-2xl border border-[#E2E8F0] px-3.5 text-sm outline-none focus:border-[#087CFF]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#1E293B]">
              Available Rooms
            </label>

            <input
              type="number"
              name="rooms_available"
              min="0"
              required
              value={formData.rooms_available}
              onChange={handleChange}
              className="h-11.25 w-full rounded-2xl border border-[#E2E8F0] px-3.5 text-sm outline-none focus:border-[#087CFF]"
            />
          </div>

        </div>

        {/* VERIFICATION STATUS */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#1E293B]">
            Verification Status
          </label>

          <select
            name="verification_status"
            value={formData.verification_status}
            onChange={handleChange}
            className="h-11.25 w-full rounded-2xl border border-[#E2E8F0] bg-white px-3.5 text-sm outline-none focus:border-[#087CFF]"
          >
            <option value="Unverified">Unverified</option>
            <option value="Pending">Pending</option>
            <option value="Platform Verified">Platform Verified</option>
            <option value="Institution Accredited">Institution Accredited</option>
          </select>
        </div>

        {/* ACTIONS */}
        <div className="flex flex-col gap-3 pt-4 sm:flex-row">

          <button
            type="button"
            onClick={() => navigate("/admin/properties")}
            className="w-full rounded-2xl border border-[#E2E8F0] px-4 py-3 text-sm font-semibold text-[#64748B] hover:bg-[#F8FAFC]"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full rounded-2xl bg-[#087CFF] px-4 py-3 text-sm font-semibold text-white hover:bg-[#006BE6] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>

        </div>

      </form>
    </div>
  </div>
);
}