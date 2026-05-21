import React, { useEffect, useState } from "react";
import "./DashboardOverview.css";
import { Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import {
  getCurrentPosition,
  fetchDistrictIdFromGoogle,
  getDistrictIdByName,
  fetchAddressFromGoogle,
} from "../utils/locationService";
import { fetchDistricts, fetchDashboard } from "../redux/slices/districtSlice";
import axiosInstance from "../utils/axiosInstance";
import { fetchUserProfile } from "../redux/slices/authSlice";
import SubscriptionPopup from "./SubscriptionPopup";
import Banner from "./Banner";
import axios from "axios";

const GOOGLE_MAP_KEY = "AIzaSyAepBinSy2JxyEvbidFz_AnFYFsFlFqQo4";
const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_URL || "https://api.nearprop.com",
  apiPrefix: "api",
};

const COLORS = ["#0088FE", "#FF8042"];

const DashboardOverview = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const token = localStorage.getItem("token");

  // Redux state
  const { user } = useSelector((state) => state.auth);
  const { dashboard, districts } = useSelector((state) => state.districts);
  const districtList = districts?.list || [];

  // Local state
  const [address, setAddress] = useState("Fetching location...");
  const [subscriptionPopup, setSubscriptionPopup] = useState(false);
  const [mySubscription, setMySubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initial data fetch
  useEffect(() => {
    dispatch(fetchUserProfile());
    dispatch(fetchDistricts());
    dispatch(fetchDashboard());
  }, [dispatch]);

  // Subscription fetch
  useEffect(() => {
    const fetchMySubscription = async () => {
      try {
        const res = await axios.get(
          `${API_CONFIG.baseUrl}/${API_CONFIG.apiPrefix}/subscriptions/my-subscriptions?page=0&size=10&sortBy=startDate&direction=DESC`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const result = res.data;

        if (result.success && result.data?.content?.length > 0) {
          setMySubscription(result.data.content[0]);
          setSubscriptionPopup(false);
        } else {
          setMySubscription(null);
          setSubscriptionPopup(true);
        }
      } catch (error) {
        console.error("❌ Subscription fetch failed:", error);
        setMySubscription(null);
        setSubscriptionPopup(true);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchMySubscription();
    else setLoading(false);
  }, [token]);

  // Location tracking
  useEffect(() => {
    const sendLocation = async () => {
      try {
        const pos = await getCurrentPosition({ timeout: 10000 });
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;

        const { fullAddress } = await fetchAddressFromGoogle(lat, lng, GOOGLE_MAP_KEY);
        setAddress(fullAddress);

        const { districtName } = await fetchDistrictIdFromGoogle(lat, lng, GOOGLE_MAP_KEY);
        const districtId = getDistrictIdByName(districtName, districtList);

        await axiosInstance.post(
          "/api/v1/users/location",
          { latitude: lat, longitude: lng, districtId },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        localStorage.setItem(
          "userLocationData",
          JSON.stringify({ lat, lng, districtName, districtId })
        );
      } catch (error) {
        console.error("❌ Location update failed:", error);
      }
    };

    if (Array.isArray(districtList) && districtList.length > 0 && token) {
      sendLocation();
    }
  }, [districtList, token]);

  const getLocation = async () => {
    try {
      const pos = await new Promise((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 })
      );
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;

      const { fullAddress } = await fetchAddressFromGoogle(lat, lng, GOOGLE_MAP_KEY);
      setAddress(fullAddress);
    } catch (error) {
      console.error("❌ Location fetch failed:", error);
      setAddress("Unable to fetch location");
    }
  };

  if (loading) return <p className="loading">Loading...</p>;

  return (
    <>
      {/* Subscription popup */}
      <SubscriptionPopup open={subscriptionPopup} onClose={() => setSubscriptionPopup(false)} />

      {/* Banner */}
      <Banner user={user} />

      {/* Header */}
      <header className="landing-header">
        <section className="quick-actions">
          <button
            onClick={() => {
              if (mySubscription) navigate("/project");
              else setSubscriptionPopup(true);
            }}
          >
            ADD NEW PROPERTY
          </button>
        </section>

        <div className="header-actions">
          <Button
            className="website-btn"
            variant="contained"
            onClick={() => {
              if (token) {
                window.open(`https://nearprop.in/?token=${token}`, "_blank");
              } else alert("Token missing, please login again.");
            }}
          >
            Website NearProp
          </Button>
        </div>
      </header>

      {/* Location Bar */}
      <header
        style={{
          padding: "12px 20px",
          background: "#f8f9fa",
          display: "flex",
          alignItems: "center",
          borderBottom: "1px solid #ddd",
          justifyContent: "space-between",
        }}
      >
        <div>📍 <span style={{ fontWeight: 500 }}>{address}</span></div>
        <button
          onClick={getLocation}
          style={{
            padding: "6px 12px",
            background: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Refresh
        </button>
      </header>

      {/* Dashboard Overview */}
      <div className="dashboard-container">
        <h2>Developer Dashboard</h2>

        {/* Summary Cards */}
        <div className="summary-cards">
          <div className="card">Total Properties: {dashboard?.data?.totalProperties || 0}</div>
          <div className="card">Active Properties: {dashboard?.data?.activeProperties || 0}</div>
          <div className="card">Total Visits: {dashboard?.data?.totalScheduledVisits || 0}</div>
          <div className="card">Reel Views: {dashboard?.data?.totalViews || 0}</div>
           <div className="card">Expiring Soon: {dashboard?.data?.expiringSoonProperties || 0}</div>
        </div>

        {/* Charts */}
        <div className="charts">
          <div className="chart-container">
            <h3>Properties By Status</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={Object.entries(dashboard?.data?.propertiesByStatus || {}).filter(([key]) => key !== "TOTAL").map(([name, value]) => ({ name, value }))}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label
                >
                  {["#0088FE", "#FF8042", "#00C49F", "#FFBB28", "#FF8042"].map((color, i) => (
                    <Cell key={i} fill={color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Navigation */}
        <div className="quick-actions">
          <button onClick={() => navigate("/Property")}>View Properties</button>
          <button onClick={() => navigate("/ChatPanel")}>Chat Panel</button>
          <button onClick={() => navigate("/FeedPage")}>View Reel</button>
        </div>
             {mySubscription ? (
                <div className="renewal-details">
                  <p>
                    <strong>Plan:</strong>{" "}
                    <span className="plan-name">{mySubscription.plan?.name || "N/A"}</span>
                  </p>
                  <p>
                    <strong>Start Date:</strong>{" "}
                    {new Date(mySubscription.startDate).toLocaleDateString()}
                  </p>
                  <p>
                    <strong>End Date:</strong>{" "}
                    {new Date(mySubscription.endDate).toLocaleDateString()}
                  </p>
                  <p>
                    <strong>Days Remaining:</strong>{" "}
                    <span
                      className={`days-badge ${mySubscription.daysRemaining > 10
                        ? "safe"
                        : mySubscription.daysRemaining > 0
                          ? "warning"
                          : "expired"
                        }`}
                    >
                      {mySubscription.daysRemaining > 0
                        ? `${mySubscription.daysRemaining} days`
                        : "Expired"}
                    </span>
                  </p>
                </div>
              ) : (
                <p className="text-muted">No active subscription found.</p>
              )}
      </div>
    </>
  );
};

export default DashboardOverview;
