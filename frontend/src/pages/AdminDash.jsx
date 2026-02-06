import React, { useState, useEffect } from "react";
import axios from "axios";

const AdminDash = () => {
  const [activeTab, setActiveTab] = useState("members"); // State to track active tab
  const [admin] = useState({ name: "Admin User" }); // Admin details
  const [members, setMembers] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [analytics, setAnalytics] = useState({
    activeInactiveMembers: [],
    revenueByMembership: [],
  });
  const [pendingPayments, setPendingPayments] = useState([]);
  const [formData, setFormData] = useState({ trainerId: "", classId: "" });

  // Fetch data for all tabs
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [
          membersRes,
          trainersRes,
          activeInactiveRes,
          revenueByMembershipRes,
          pendingPaymentsRes,
        ] = await Promise.all([
          axios.get("http://localhost:3000/api/members"),
          axios.get("http://localhost:3000/api/trainers"),
          axios.get("http://localhost:3000/api/active-inactive-members"),
          axios.get("http://localhost:3000/api/revenue-by-membership"),
          axios.get("http://localhost:3000/api/pending-payments"),
        ]);

        setMembers(membersRes.data);
        setTrainers(trainersRes.data);
        setAnalytics({
          activeInactiveMembers: activeInactiveRes.data,
          revenueByMembership: revenueByMembershipRes.data,
        });
        setPendingPayments(pendingPaymentsRes.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  // Handle input changes for assigning trainer to class
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Assign trainer to class
  const assignTrainerToClass = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:3000/api/assign-trainer", formData);
      alert("Trainer assigned successfully!");
      setFormData({ trainerId: "", classId: "" });
    } catch (error) {
      console.error("Error assigning trainer:", error);
      alert("Failed to assign trainer.");
    }
  };

  // Clear pending payments
  const clearPendingPayments = async () => {
    try {
      await axios.post("http://localhost:3000/api/clear-pending-payments");
      alert("Pending payments cleared successfully!");
      setPendingPayments([]); // Clear the pending payments list
    } catch (error) {
      console.error("Error clearing pending payments:", error);
      alert("Failed to clear pending payments.");
    }
  };

  // Process a payment
  const processPayment = async (paymentId) => {
    try {
      await axios.post("http://localhost:3000/api/process-payment", { paymentId });
      alert("Payment processed successfully!");
      setPendingPayments((prev) =>
        prev.filter((payment) => payment.paymentId !== paymentId)
      );
    } catch (error) {
      console.error("Error processing payment:", error);
      alert("Failed to process payment.");
    }
  };

  // Remove inactive members
  const removeInactiveMembers = async () => {
    try {
      await axios.delete("http://localhost:3000/api/remove-inactive-members");
      alert("Inactive members removed successfully!");
      setMembers((prev) => prev.filter((member) => member.membershipStatus !== "Inactive"));
    } catch (error) {
      console.error("Error removing inactive members:", error);
      alert("Failed to remove inactive members.");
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
        <h2 className="text-2xl font-bold mb-6">Admin Dashboard</h2>
        <ul className="space-y-4">
          <li
            className={`cursor-pointer p-2 rounded ${
              activeTab === "members" ? "bg-red-600" : "hover:bg-red-700"
            }`}
            onClick={() => setActiveTab("members")}
          >
            All Members
          </li>
          <li
            className={`cursor-pointer p-2 rounded ${
              activeTab === "trainers" ? "bg-red-600" : "hover:bg-red-700"
            }`}
            onClick={() => setActiveTab("trainers")}
          >
            All Trainers
          </li>
          <li
            className={`cursor-pointer p-2 rounded ${
              activeTab === "analytics" ? "bg-red-600" : "hover:bg-red-700"
            }`}
            onClick={() => setActiveTab("analytics")}
          >
            Analytics
          </li>
          <li
            className={`cursor-pointer p-2 rounded ${
              activeTab === "assign" ? "bg-red-600" : "hover:bg-red-700"
            }`}
            onClick={() => setActiveTab("assign")}
          >
            Assign Trainer to Class
          </li>
          <li
            className={`cursor-pointer p-2 rounded ${
              activeTab === "payments" ? "bg-red-600" : "hover:bg-red-700"
            }`}
            onClick={() => setActiveTab("payments")}
          >
            Pending Payments
          </li>
          <li
            className={`cursor-pointer p-2 rounded ${
              activeTab === "inactive" ? "bg-red-600" : "hover:bg-red-700"
            }`}
            onClick={() => setActiveTab("inactive")}
          >
            Remove Inactive Members
          </li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="w-3/4 p-6">
        {/* Navbar */}
        <nav className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Welcome, {admin.name}!</h1>
          <button
            onClick={handleLogout}
            className="bg-red-600 px-4 py-2 rounded hover:bg-red-700"
          >
            Logout
          </button>
        </nav>

        {/* Tab Content */}
        {activeTab === "members" && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">All Members</h2>
            <div className="space-y-4">
              {members.map((member) => (
                <div
                  key={member.userId}
                  className="p-4 bg-[#3f3f3f] rounded shadow hover:shadow-lg"
                >
                  <h3 className="text-lg font-medium text-red-400">
                    {member.fName} {member.lName}
                  </h3>
                  <p>Email: {member.email}</p>
                  <p>Membership Type: {member.membershipType}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "trainers" && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">All Trainers</h2>
            <div className="space-y-4">
              {trainers.map((trainer) => (
                <div
                  key={trainer.userId}
                  className="p-4 bg-[#3f3f3f] rounded shadow hover:shadow-lg"
                >
                  <h3 className="text-lg font-medium text-red-400">
                    {trainer.fName} {trainer.lName}
                  </h3>
                  <p>Email: {trainer.email}</p>
                  <p>Specialization: {trainer.specialization}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "analytics" && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">Analytics</h2>
            <div className="grid grid-cols-2 gap-6">
              {/* Active/Inactive Members */}
              <div className="p-4 bg-[#3f3f3f] rounded shadow hover:shadow-lg">
                <h3 className="text-lg font-medium text-red-400">
                  Active/Inactive Members
                </h3>
                {analytics.activeInactiveMembers.map((status, index) => (
                  <p key={index}>
                    {status.membershipStatus}: {status.member_count}
                  </p>
                ))}
              </div>

              {/* Revenue by Membership */}
              <div className="p-4 bg-[#3f3f3f] rounded shadow hover:shadow-lg">
                <h3 className="text-lg font-medium text-red-400">
                  Revenue by Membership
                </h3>
                {analytics.revenueByMembership.map((revenue, index) => (
                  <p key={index}>
                    {revenue.membershipType}: ${revenue.totalRevenue}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "assign" && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">
              Assign Trainer to Class
            </h2>
            <form onSubmit={assignTrainerToClass} className="space-y-4">
              <input
                type="text"
                name="trainerId"
                value={formData.trainerId}
                onChange={handleInputChange}
                placeholder="Trainer ID"
                className="w-full p-2 rounded bg-[#3f3f3f] text-white focus:outline-none focus:ring-2 focus:ring-red-400"
                required
              />
              <input
                type="text"
                name="classId"
                value={formData.classId}
                onChange={handleInputChange}
                placeholder="Class ID"
                className="w-full p-2 rounded bg-[#3f3f3f] text-white focus:outline-none focus:ring-2 focus:ring-red-400"
                required
              />
              <button
                type="submit"
                className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700"
              >
                Assign Trainer
              </button>
            </form>
          </div>
        )}

        {activeTab === "payments" && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">Pending Payments</h2>
            <div className="space-y-4">
              {pendingPayments.map((payment) => (
                <div
                  key={payment.paymentId}
                  className="p-4 bg-[#3f3f3f] rounded shadow hover:shadow-lg"
                >
                  <h3 className="text-lg font-medium text-red-400">
                    {payment.fName} {payment.lName}
                  </h3>
                  <p>Member ID: {payment.memberId}</p>
                  <p>Amount: ${payment.amount}</p>
                  <p>Status: {payment.status}</p>
                  <button
                    onClick={() => processPayment(payment.paymentId)}
                    className="mt-2 bg-red-600 text-white py-1 px-4 rounded hover:bg-red-700"
                  >
                    Process Payment
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "inactive" && (
          <div>
            <h2 className="text-2xl font-semibold mb-4">Remove Inactive Members</h2>
            <button
              onClick={removeInactiveMembers}
              className="bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700"
            >
              Remove Inactive Members
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDash;