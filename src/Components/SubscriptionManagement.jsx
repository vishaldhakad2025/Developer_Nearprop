import React, { useEffect, useState } from "react";
import "./SubscriptionManagement.css";
import PlanCheckout from "./PlanCheckout";
import { toast, ToastContainer } from "react-toastify";

const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_URL || "https://api.nearprop.com",
  apiPrefix: "api",
};

const SubscriptionManagement = () => {
  const [profilePlans, setProfilePlans] = useState([]);
  const [propertyPlans, setPropertyPlans] = useState([]);
  const [allPlans, setAllPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [mySubscription, setMySubscription] = useState(null);

  // Fetch plans from the dedicated endpoint
  const fetchPlans = async () => {
    try {
      const res = await fetch(
        `${API_CONFIG.baseUrl}/${API_CONFIG.apiPrefix}/subscriptions/plans`
      );
      const result = await res.json();
      if (res.ok && result?.success && Array.isArray(result.data)) {
        setAllPlans(result.data);
        // Profile tab: type_s === "PROFILE" but exclude DEVELOPER & ADVISOR types
        setProfilePlans(
          result.data.filter(
            (p) => p?.type_s === "PROFILE" && p?.type == "DEVELOPER" && p?.type !== "ADVISOR"
          )
        );
        // Property tab: type === "DEVELOPER"
        setPropertyPlans(result.data.filter((p) => p?.type === "DEVELOPER"));
      }
    } catch (err) {
      console.error("❌ Failed to fetch subscription plans:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch current user's subscription
  const fetchMySubscription = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await fetch(
        `${API_CONFIG.baseUrl}/${API_CONFIG.apiPrefix}/subscriptions/my-subscriptions?page=0&size=10&sortBy=startDate&direction=DESC`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const result = await res.json();
      if (res.ok && result?.success && result?.data?.content?.length > 0) {
        setMySubscription(result.data.content[0]);
      } else {
        setMySubscription(null);
      }
    } catch (err) {
      console.error("❌ Failed to fetch subscriptions:", err);
      setMySubscription(null);
    }
  };

  useEffect(() => {
    fetchPlans();
    fetchMySubscription();
  }, []);

  const handlePaymentSuccess = () => {
    setSelectedPlan(null);
    fetchMySubscription();
  };

  const handlePaymentError = ({ error }) => {
    toast.error(`Payment failed: ${error}`);
  };

  const computeButtonText = (plan) => {
    if (!mySubscription) return "Buy Now";
    const { isExpired, isInGrace } = computeSubscriptionState(mySubscription);

    if (isExpired || isInGrace) {
      return plan.id === mySubscription.plan?.id ? "Renew Plan" : "Renew / Upgrade";
    }
    if (plan.id === mySubscription.plan?.id && mySubscription.status === "ACTIVE") {
      return "Active";
    }
    const currentPlanPrice = mySubscription.plan?.price || 0;
    if (plan.price <= currentPlanPrice) return "Not Available";
    return "Upgrade Plan";
  };

  const isButtonDisabled = (plan) => {
    if (!mySubscription) return false;
    const { isExpired, isInGrace } = computeSubscriptionState(mySubscription);
    if (isExpired || isInGrace) return false;
    const currentPlanPrice = mySubscription.plan?.price || 0;
    return (
      (plan.id === mySubscription.plan?.id && mySubscription.status === "ACTIVE") ||
      plan.price <= currentPlanPrice
    );
  };

  const handlePlanClick = (plan) => {
    if (!mySubscription) {
      setSelectedPlan(plan);
      return;
    }
    const { isExpired, isInGrace } = computeSubscriptionState(mySubscription);

    if (isExpired || isInGrace) {
      setSelectedPlan(plan);
      toast.info(`Selected ${plan.name} for renewal`);
      return;
    }
    if (plan.id === mySubscription.plan?.id && mySubscription.status === "ACTIVE") {
      toast.info("This is your current active plan");
      return;
    }
    const currentPlanPrice = mySubscription.plan?.price || 0;
    if (plan.price <= currentPlanPrice) {
      toast.warning("Please select a higher-tier plan to upgrade");
      return;
    }
    setSelectedPlan(plan);
    toast.info(`Selected ${plan.name} for upgrade`);
  };

  const computeSubscriptionState = (sub) => {
    if (!sub) return { isExpired: false, isInGrace: false };
    const isInGrace = !!sub.isInGracePeriod;
    const isExpired =
      sub.status === "EXPIRED" ||
      (typeof sub.daysRemaining === "number" && sub.daysRemaining <= 0 && !isInGrace);
    return { isExpired, isInGrace };
  };

  const { isExpired: expired, isInGrace: inGrace, daysRemaining } = computeSubscriptionState(mySubscription);

  const renderBenefits = (plan) => {
    const items = [];
    items.push(`List up to ${plan.maxProperties} properties`);
    items.push(
      `${
        plan.maxTotalReels === -1
          ? "Unlimited"
          : `Maximum ${plan.maxTotalReels} total reels`
      } total reels`
    );
    items.push(`${plan.durationDays}-day validity`);
    if (plan.maxReelsPerProperty > 0) {
      items.push(`Up to ${plan.maxReelsPerProperty} reels per property`);
    }
    return items;
  };

  if (loading) {
    return (
      <div className="subscription-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading subscription plans…</p>
        </div>
      </div>
    );
  }

  const currentTabPlans = activeTab === "profile" ? profilePlans : propertyPlans;
  const sortedPlans = [...currentTabPlans].sort((a, b) => a.price - b.price);

  return (
    <div className="subscription-container">
      <ToastContainer />

      <h3 className="section-title">Choose a Plan</h3>

      {/* ├─ Tabs ───────────────────────────────────────────── */}
      <div className="sm-tabs">
        <button
          className={`sm-tab ${activeTab === "profile" ? "active" : ""}`}
          onClick={() => setActiveTab("profile")}
        >
          Profile Plans
          {profilePlans.length > 0 && (
            <span className="sm-tab-count">{profilePlans.length}</span>
          )}
        </button>
        <button
          className={`sm-tab ${activeTab === "property" ? "active" : ""}`}
          onClick={() => setActiveTab("property")}
        >
          Property Plans
          {propertyPlans.length > 0 && (
            <span className="sm-tab-count">{propertyPlans.length}</span>
          )}
        </button>
      </div>

      {/* ── Cards Grid ─────────────────────────────────────── */}
      {sortedPlans.length === 0 ? (
        <div className="no-plan-message">
          No plans available in this category
        </div>
      ) : (
        <div className="sm-plans-grid">
          {sortedPlans.map((plan) => {
            const isCurrent =
              mySubscription?.plan?.id === plan.id &&
              mySubscription?.status === "ACTIVE";

            return (
              <div
                key={plan.id}
                className={`sm-plan-card ${isCurrent ? "active" : ""}`}
                onClick={() => handlePlanClick(plan)}
              >
                {/* Popular badge / top label */}
                {isCurrent && (
                  <div className="sm-plan-badge active-badge">Current Plan</div>
                )}

                <div className="sm-plan-header">
                  <h4 className="sm-plan-name">{plan.name}</h4>
                  {plan.description && (
                    <p className="sm-plan-desc">{plan.description}</p>
                  )}
                </div>

                <p className="sm-price">
                  ₹{plan.price.toFixed(2)}
                  <span className="sm-price-period">/ valid {plan.durationDays} days</span>
                </p>

                <ul className="sm-benefits">
                  {renderBenefits(plan).map((benefit, i) => (
                    <li key={i}>
                      <span className="sm-check">✔</span>
                      {benefit}
                    </li>
                  ))}
                </ul>

                <button
                  className="sm-buy-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePlanClick(plan);
                  }}
                  disabled={isButtonDisabled(plan)}
                >
                  {computeButtonText(plan)}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Renewal Notice */}
      {mySubscription && (expired || inGrace) && (
        <div className="sm-renewal-bar">
          <p className="sm-renewal-text">
            ⚠️{" "}
            {expired
              ? "Your subscription has expired."
              : "Your subscription is in the Grace Period."}
            {typeof daysRemaining === "number" && (
              <strong>
                {daysRemaining > 0
                  ? ` ${daysRemaining} day${daysRemaining === 1 ? "" : "s"} left`
                  : ` ${Math.abs(daysRemaining)} day${Math.abs(daysRemaining) === 1 ? "" : "s"} overdue`}
              </strong>
            )}
          </p>
          <button
            className="sm-renew-btn"
            onClick={() => setSelectedPlan(mySubscription.plan)}
          >
            Renew Current Plan
          </button>
        </div>
      )}

      {/* Current Subscription Summary */}
      {mySubscription && (
        <div className="sm-current-sub">
          <div className="sm-current-sub-left">
            <h4>{mySubscription.plan?.name}</h4>
            <p>{mySubscription.plan?.description || ""}</p>
            <p className="sm-sub-dates">
              <strong>Start:</strong>{" "}
              {mySubscription.startDate
                ? new Date(mySubscription.startDate).toLocaleDateString()
                : "N/A"}{" "}
              • <strong>End:</strong>{" "}
              {mySubscription.endDate
                ? new Date(mySubscription.endDate).toLocaleDateString()
                : "N/A"}
            </p>
          </div>
          <div className="sm-current-sub-right">
            {inGrace ? (
              <span className="badge grace">Grace Period</span>
            ) : expired ? (
              <span className="badge expired">Expired</span>
            ) : (
              <span className="badge active">Active</span>
            )}
            {typeof daysRemaining === "number" && (
              <div
                className={`sm-days ${
                  daysRemaining > 10
                    ? "safe"
                    : daysRemaining > 0
                    ? "warning"
                    : "expired"
                }`}
              >
                {daysRemaining > 0
                  ? `${daysRemaining} days left`
                  : `${Math.abs(daysRemaining)} days past end`}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Checkout Modal ─────────────────────────────────── */}
      {selectedPlan && (
        <div className="sm-modal-overlay">
          <div className="sm-modal-content">
            <button
              className="sm-modal-close"
              onClick={() => setSelectedPlan(null)}
            >
              ×
            </button>
            <PlanCheckout
              plan={selectedPlan}
              onPaymentSuccess={handlePaymentSuccess}
              onPaymentError={handlePaymentError}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionManagement;
