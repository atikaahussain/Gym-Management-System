import React, { useState, useEffect } from "react";
import axios from "axios";

const UserDash = () => {
  const [user, setUser] = useState(null); // Initialize user as null
  const [dashboardData, setDashboardData] = useState({
    classes: [],
    membershipStatus: null,
    classDays: [],
    workoutPlan: null,
    attendance: [],
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const userId = localStorage.getItem("userId"); // Fetch userId from localStorage
        if (!userId) {
          console.error("User ID not found in localStorage");
          alert("User ID not found. Please log in again.");
          window.location.href = "/login";
          return;
        }

        const response = await axios.get("http://localhost:3000/api/user-details", {
          params: { userId },
          headers: { 'Content-Type': 'application/json' },
        });

        if (response.data && response.data.userId) {
          setUser({
            userId: response.data.userId,
            name: `${response.data.fName} ${response.data.lName}`,
          });
        } else {
          throw new Error("Invalid user data received");
        }
      } catch (error) {
        console.error("Error fetching user details:", error);
        alert("Failed to fetch user details. Please log in again.");
        window.location.href = "/login";
      }
    };

    fetchUserData();
  }, []);

  useEffect(() => {
    if (user) {
      const fetchDashboardData = async () => {
        try {
          const [
            classesRes,
            membershipRes,
            classDaysRes,
            workoutPlanRes,
            attendanceRes,
          ] = await Promise.all([
            axios.get("http://localhost:3000/api/user-classes", {
              params: { userId: user.userId },
              headers: { 'Content-Type': 'application/json' },
            }),
            axios.get("http://localhost:3000/api/membership-status", {
              params: { userId: user.userId },
              headers: { 'Content-Type': 'application/json' },
            }),
            axios.get("http://localhost:3000/api/class-days", {
              params: { userId: user.userId },
              headers: { 'Content-Type': 'application/json' },
            }),
            axios.get("http://localhost:3000/api/workout-plan", {
              params: { userId: user.userId },
              headers: { 'Content-Type': 'application/json' },
            }),
            axios.get("http://localhost:3000/api/attendance", {
              params: { userId: user.userId },
              headers: { 'Content-Type': 'application/json' },
            }),
          ]);

          setDashboardData({
            classes: classesRes.data || [],
            membershipStatus: membershipRes.data?.[0]?.status || "Unknown",
            classDays: classDaysRes.data || [],
            workoutPlan: workoutPlanRes.data || null,
            attendance: attendanceRes.data || [],
          });
        } catch (error) {
          console.error("Error fetching dashboard data:", error);
          alert("Failed to fetch dashboard data. Please try again.");
        }
      };

      fetchDashboardData();
    }
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem("userId"); // Clear userId from localStorage
    alert("Logged out successfully!");
    window.location.href = "/login"; // Redirect to login page
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[--primary] to-[#171818] text-white">
      {/* Navbar */}
      <nav className="bg-red-800 p-4 shadow-lg sticky top-0 z-10">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">User Dashboard</h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium">
              Welcome, {user?.name || "Loading..."}
            </span>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md transition"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Membership Status */}
        <div className="mb-6 p-4 bg-[#3f3f3f] rounded shadow hover:shadow-lg">
          <h2 className="text-xl font-semibold text-red-400 mb-2">Membership Status</h2>
          <p className="text-lg text-white">
            {dashboardData.membershipStatus || "Loading..."}
          </p>
        </div>

        {/* Classes Table */}
        <div className="mb-6 p-4 bg-[#3f3f3f] rounded shadow hover:shadow-lg">
          <h2 className="text-xl font-semibold text-red-400 mb-4">Classes</h2>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#2c2c2c] text-red-400">
                <th className="p-2 border-b border-[#4a4a4a]">Class Name</th>
                <th className="p-2 border-b border-[#4a4a4a]">Trainer</th>
                <th className="p-2 border-b border-[#4a4a4a]">Time</th>
              </tr>
            </thead>
            <tbody>
              {dashboardData.classes.map((cls, index) => (
                <tr key={index} className="hover:bg-[#2c2c2c]">
                  <td className="p-2 border-b border-[#4a4a4a]">{cls.className}</td>
                  <td className="p-2 border-b border-[#4a4a4a]">{cls.trainerName}</td>
                  <td className="p-2 border-b border-[#4a4a4a]">{cls.classTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Workout Plan */}
        <div className="mb-6 p-4 bg-[#3f3f3f] rounded shadow hover:shadow-lg">
          <h2 className="text-xl font-semibold text-red-400 mb-4">Workout Plan</h2>
          {dashboardData.workoutPlan ? (
            <div>
              <h3 className="text-lg font-medium text-white mb-2">
                {dashboardData.workoutPlan.planName}
              </h3>
              <p className="text-sm text-white">
                Trainer: {dashboardData.workoutPlan.trainerName}
              </p>
              <p className="text-sm text-white">
                Duration: {dashboardData.workoutPlan.durationWeeks} weeks
              </p>
              <ul className="mt-2 list-disc list-inside text-sm text-white">
                {(dashboardData.workoutPlan.exercises || []).map((exercise, index) => (
                  <li key={index}>{exercise}</li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-white">No active workout plan found</p>
          )}
        </div>

        {/* Attendance Table */}
        <div className="p-4 bg-[#3f3f3f] rounded shadow hover:shadow-lg">
          <h2 className="text-xl font-semibold text-red-400 mb-4">Attendance</h2>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#2c2c2c] text-red-400">
                <th className="p-2 border-b border-[#4a4a4a]">Class Name</th>
                <th className="p-2 border-b border-[#4a4a4a]">Present</th>
                <th className="p-2 border-b border-[#4a4a4a]">Absent</th>
                <th className="p-2 border-b border-[#4a4a4a]">Total Classes</th>
                <th className="p-2 border-b border-[#4a4a4a]">Attendance %</th>
              </tr>
            </thead>
            <tbody>
              {dashboardData.attendance.map((att, index) => (
                <tr key={index} className="hover:bg-[#2c2c2c]">
                  <td className="p-2 border-b border-[#4a4a4a]">{att.className}</td>
                  <td className="p-2 border-b border-[#4a4a4a]">{att.presentCount}</td>
                  <td className="p-2 border-b border-[#4a4a4a]">{att.absentCount}</td>
                  <td className="p-2 border-b border-[#4a4a4a]">{att.totalClasses}</td>
                  <td className="p-2 border-b border-[#4a4a4a]">{att.percent}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserDash;