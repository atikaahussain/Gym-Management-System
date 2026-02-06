import React, { useState, useEffect } from "react";
import axios from "axios";

const TrainerDash = () => {
  const [activeTab, setActiveTab] = useState("classes"); // State to track active tab
  const [trainer, setTrainer] = useState({ name: "Trainer User" }); // Trainer details
  const [classes, setClasses] = useState([]);
  const [membersInClasses, setMembersInClasses] = useState({});
  const [membersWithoutPlans, setMembersWithoutPlans] = useState([]);
  const [workoutPlans, setWorkoutPlans] = useState([]);
  const [formData, setFormData] = useState({ memberId: "", planName: "" });

  // Fetch data for all tabs
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [
          trainerRes,
          classesRes,
          membersInClassesRes,
          membersWithoutPlansRes,
          workoutPlansRes,
        ] = await Promise.all([
          axios.get("http://localhost:3000/api/trainer-info"), // Fetch trainer info
          axios.get("http://localhost:3000/api/trainers-classes"),
          axios.get("http://localhost:3000/api/members-in-classes"),
          axios.get("http://localhost:3000/api/members-no-workout"),
          axios.get("http://localhost:3000/api/workout-plans-by-trainer"),
        ]);

        setTrainer(trainerRes.data);
        setClasses(classesRes.data);

        // Transform membersInClassesRes into an object grouped by classId
        const groupedMembers = membersInClassesRes.data.reduce((acc, member) => {
          if (!acc[member.classId]) {
            acc[member.classId] = [];
          }
          acc[member.classId].push(member);
          return acc;
        }, {});
        setMembersInClasses(groupedMembers);

        setMembersWithoutPlans(membersWithoutPlansRes.data);
        setWorkoutPlans(workoutPlansRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  // Handle input changes for assigning workout plans
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Assign workout plan to a member
  const assignWorkoutPlan = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:3000/api/assign-workout-plan", formData);
      alert("Workout plan assigned successfully!");
      setFormData({ memberId: "", planName: "" });
      setMembersWithoutPlans((prev) =>
        prev.filter((member) => member.userId !== parseInt(formData.memberId))
      );
    } catch (error) {
      console.error("Error assigning workout plan:", error);
      alert("Failed to assign workout plan.");
    }
  };

  // Logout functionality
  const handleLogout = () => {
    alert("Logged out successfully!");
    window.location.href = "/login"; // Redirect to login page
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[--primary] to-[#171818] text-white flex">
      {/* Sidebar */}
      <div className="w-1/4 bg-red-800 p-6">
        <h2 className="text-2xl font-bold mb-6">Trainer Dashboard</h2>
        <ul className="space-y-4">
          <li
            className={`cursor-pointer p-2 rounded ${
              activeTab === "classes" ? "bg-red-600" : "hover:bg-red-700"
            }`}
            onClick={() => setActiveTab("classes")}
          >
            Classes Assigned
          </li>
          <li
            className={`cursor-pointer p-2 rounded ${
              activeTab === "assign" ? "bg-red-600" : "hover:bg-red-700"
            }`}
            onClick={() => setActiveTab("assign")}
          >
            Assign Workout Plan
          </li>
          <li
            className={`cursor-pointer p-2 rounded ${
              activeTab === "workoutPlans" ? "bg-red-600" : "hover:bg-red-700"
            }`}
            onClick={() => setActiveTab("workoutPlans")}
          >
            All Workout Plans
          </li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="w-3/4 p-6">
        {/* Navbar */}
        <nav className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">
            Welcome, {trainer.name || "Trainer"}!
          </h1>
          <button
            onClick={handleLogout}
            className="bg-red-600 px-4 py-2 rounded hover:bg-red-700"
          >
            Logout
          </button>
        </nav>

        {/* Tab Content */}
        {activeTab === "classes" && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">Classes Assigned</h2>
            <div className="space-y-4">
              {classes.map((cls) => (
                <div
                  key={cls.classId}
                  className="p-4 bg-[#3f3f3f] rounded shadow hover:shadow-lg"
                >
                  <h3 className="text-lg font-medium text-red-400">
                    {cls.className}
                  </h3>
                  <p>Class ID: {cls.classId}</p>
                  <p>Trainer: {cls.FirstName} {cls.LastName}</p>
                  <h4 className="text-md font-semibold text-red-400 mt-2">
                    Members:
                  </h4>
                  <ul className="list-disc list-inside">
                    {membersInClasses[cls.classId]?.map((member) => (
                      <li key={member.userId}>
                        {member.fName} {member.lName} (ID: {member.userId})
                      </li>
                    )) || <li>No members enrolled</li>}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "assign" && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">Assign Workout Plan</h2>
            <form onSubmit={assignWorkoutPlan} className="space-y-4">
              <input
                type="text"
                name="memberId"
                value={formData.memberId}
                onChange={handleInputChange}
                placeholder="Member ID"
                className="w-full p-2 rounded bg-[#3f3f3f] text-white focus:outline-none focus:ring-2 focus:ring-red-400"
                required
              />
              <input
                type="text"
                name="planName"
                value={formData.planName}
                onChange={handleInputChange}
                placeholder="Workout Plan Name"
                className="w-full p-2 rounded bg-[#3f3f3f] text-white focus:outline-none focus:ring-2 focus:ring-red-400"
                required
              />
              <button
                type="submit"
                className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700"
              >
                Assign Plan
              </button>
            </form>
          </div>
        )}

        {activeTab === "workoutPlans" && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">All Workout Plans</h2>
            <div className="space-y-4">
              {workoutPlans.map((plan) => (
                <div
                  key={plan.planId}
                  className="p-4 bg-[#3f3f3f] rounded shadow hover:shadow-lg"
                >
                  <h3 className="text-lg font-medium text-red-400">
                    {plan.plan_name}
                  </h3>
                  <p>Plan ID: {plan.planId}</p>
                  <p>Duration: {plan.duration_weeks} weeks</p>
                  <p>Assigned On: {new Date(plan.assigned_on).toLocaleDateString()}</p>
                  <p>Member: {plan.fName} {plan.lName}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrainerDash;