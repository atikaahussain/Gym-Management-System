import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import BarLoader from "./components/BarLoader";
import Homepage from "./pages/Homepage.jsx";
import SignUp from "./pages/Signup";
import Login from "./pages/Login.jsx";
import UserDash from "./pages/UserDash";
import TrainerDash from "./pages/TrainerDash";
import AdminDash from "./pages/AdminDash";

const App = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const ShowNavbar = () => {
    const location = useLocation();
    // Show Navbar only on homepage, signup, and login pages
    return ["/", "/signup", "/login"].includes(location.pathname) ? <Navbar /> : null;
  };

  return (
    <Router>
      {loading ? (
        <div className="h-screen w-screen flex items-center justify-center bg-black">
          <BarLoader />
        </div>
      ) : (
        <>
          <ShowNavbar />
          <main>
            <Routes>
              <Route path="/" element={<Homepage />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/login" element={<Login />} />
              <Route path="/userdash" element={<UserDash />} />
              <Route path="/trainerdash" element={<TrainerDash />} />
              <Route path="/admindash" element={<AdminDash />} />
            </Routes>
          </main>
          <Footer />
        </>
      )}
    </Router>
  );
};

export default App;
