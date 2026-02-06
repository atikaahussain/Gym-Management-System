import React, { useState } from "react";
import "../index.css"; // Ensure styles are applied
import axios from "axios"; // Import axios for API calls

const SignUp = () => {
  const [userRole, setUserRole] = useState("member");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    dob: "",
    membershipType: "",
    specialization: "",
    experience: "",
    gender: "", // Add gender field
    status: "active", // Default status for members
  });
  const [message, setMessage] = useState(""); // State to store success/error message

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields based on user role
    if (
      !formData.firstName ||
      !formData.lastName ||
      !formData.email ||
      !formData.password ||
      !formData.dob ||
      !formData.gender || // Validate gender
      (userRole === "member" && !formData.membershipType) ||
      (userRole === "trainer" && (!formData.specialization || !formData.experience))
    ) {
      setMessage("Please fill in all required fields.");
      return;
    }

    try {
      const response = await axios.post("http://localhost:3000/api/signup", formData);
      setMessage(response.data.message); // Display success message
    } catch (error) {
      console.error("Axios POST error:", {
        message: error.message,
        response: error.response,
        config: error.config,
      }); // Log detailed error information
      setMessage(
        error.response?.data?.error ||
        "Unable to connect to the backend. Please ensure the server is running and try again."
      ); // Display fallback error message
    }
  };

  return (
    <div className="card">
      <h2 id="heading">Sign Up</h2>
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <input
            type="text"
            name="firstName"
            placeholder="First Name"
            value={formData.firstName}
            onChange={handleChange}
            className="input-field"
            required
          />
        </div>
        <div className="field">
          <input
            type="text"
            name="lastName"
            placeholder="Last Name"
            value={formData.lastName}
            onChange={handleChange}
            className="input-field"
            required
          />
        </div>
        <div className="field">
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            className="input-field"
            required
          />
        </div>
        <div className="field">
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="input-field"
            required
          />
        </div>
        <div className="field">
          <input
            type="date"
            name="dob"
            placeholder="Date of Birth"
            value={formData.dob}
            onChange={handleChange}
            className="input-field"
            required
          />
        </div>
        <div className="field">
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="input-field"
            required
          >
            <option value="" disabled>
              Select Gender
            </option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="field">
          <select
            name="userRole"
            value={userRole}
            onChange={(e) => {
              setUserRole(e.target.value);
              handleChange(e);
            }}
            className="input-field"
            required
          >
            <option value="member">Member</option>
            <option value="trainer">Trainer</option>
          </select>
        </div>
        {userRole === "member" && (
          <div className="field">
            <select
              name="membershipType"
              value={formData.membershipType}
              onChange={handleChange}
              className="input-field"
              required
            >
              <option value="" disabled>
                Select Membership Type
              </option>
              <option value="Basic">Basic</option>
              <option value="Premium">Premium</option>
              <option value="VIP">VIP</option>
            </select>
          </div>
        )}
        {userRole === "trainer" && (
          <>
            <div className="field">
              <input
                type="text"
                name="specialization"
                placeholder="Specialization"
                value={formData.specialization}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>
            <div className="field">
              <input
                type="number"
                name="experience"
                placeholder="Experience (in years)"
                value={formData.experience}
                onChange={handleChange}
                className="input-field"
                required
              />
            </div>
          </>
        )}
        <button type="submit" className="button1">
          Sign Up
        </button>
      </form>
      {message && <p style={{ marginTop: "20px", color: "white" }}>{message}</p>} {/* Display message */}
    </div>
  );
};

export default SignUp;
