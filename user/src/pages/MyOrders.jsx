import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./MyOrders.css";

// ==========================================
// ORDER TRACKING COMPONENT
// ==========================================

const trackingSteps = ["Pending", "Confirmed", "Preparing", "Delivered"];

function OrderTracking({ status }) {
  const currentStatus = status || "Pending";
  const isCancelled = currentStatus.toLowerCase() === "cancelled";
  const currentIndex = trackingSteps.findIndex(
    (step) => step.toLowerCase() === currentStatus.toLowerCase(),
  );

  if (isCancelled) {
    return (
      <div className="customer-tracking cancelled-tracking">
        <h3>Order Tracking</h3>
        <div className="tracking-cancelled-message">
          <span className="tracking-cancel-icon">✕</span>
          <div>
            <strong>Order Cancelled</strong>
            <p>This order has been cancelled by the cafe.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="customer-tracking">
      <h3>Track Your Order</h3>

      <div className="customer-tracking-steps">
        {trackingSteps.map((step, index) => {
          const completed = currentIndex >= index;
          const active = currentIndex === index;

          return (
            <div
              className={`customer-tracking-step ${
                completed ? "completed" : ""
              } ${active ? "active" : ""}`}
              key={step}
            >
              <div className="customer-tracking-indicator">
                {currentIndex > index ? "✓" : index + 1}
              </div>

              <span>{step}</span>
            </div>
          );
        })}
      </div>

      <div className="tracking-status-message">
        <span>Current Status:</span>
        <strong>{currentStatus}</strong>
      </div>

      <p className="tracking-auto-message">
        Order status updates automatically every 10 seconds.
      </p>
    </div>
  );
}

// ==========================================
// MY ORDERS PAGE
// ==========================================

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelOrderId, setCancelOrderId] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelMessage, setCancelMessage] = useState("");

  const navigate = useNavigate();

  // ==========================================
  // FETCH MY ORDERS
  // ==========================================

  const fetchMyOrders = useCallback(async () => {
    try {
      const response = await fetch("http://localhost:5000/api/my-orders", {
        method: "GET",
        credentials: "include",
      });

      if (response.status === 401) {
        navigate("/login");
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load your orders");
      }

      if (Array.isArray(data)) {
        setOrders(data);
        setError("");
      } else {
        throw new Error("Invalid orders response from server");
      }
    } catch (err) {
      console.error("My Orders Error:", err);
      setError("Unable to refresh orders. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const cancelOrder = async () => {
    if (!cancelOrderId || cancelling) return;

    setCancelling(true);
    setCancelMessage("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/my-orders/${cancelOrderId}/cancel`,
        {
          method: "PUT",
          credentials: "include",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        setCancelMessage(data.message || "Unable to cancel order.");
        return;
      }

      setCancelOrderId(null);
      await fetchMyOrders();
    } catch (error) {
      console.error("Cancel Order Error:", error);
      setCancelMessage("Server connection failed. Please try again.");
    } finally {
      setCancelling(false);
    }
  };

  // ==========================================
  // AUTO REFRESH EVERY 10 SECONDS
  // ==========================================

  useEffect(() => {
    fetchMyOrders();

    const intervalId = setInterval(() => {
      fetchMyOrders();
    }, 10000);

    return () => clearInterval(intervalId);
  }, [fetchMyOrders]);

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <>
      <Navbar />

      <div className="my-orders-page">
        <div className="my-orders-header">
          <h1>My Orders</h1>
          <p>View your cafe orders and track their progress.</p>
        </div>

        {/* INITIAL LOADING */}

        {loading && (
          <div className="orders-loading">
            <div className="orders-spinner"></div>
            <p>Loading your orders...</p>
          </div>
        )}

        {/* REFRESH ERROR */}

        {!loading && error && (
          <div className="my-orders-error">
            <p>{error}</p>
            <button onClick={fetchMyOrders}>Try Again</button>
          </div>
        )}

        {/* NO ORDERS */}

        {!loading && !error && orders.length === 0 && (
          <div className="no-orders">
            <div className="no-orders-icon">🛒</div>
            <h2>No Orders Yet</h2>
            <p>You haven't placed any orders yet.</p>

            <Link to="/product" className="order-now-btn">
              Start Shopping
            </Link>
          </div>
        )}

        {/* ORDER LIST */}

        {!loading && orders.length > 0 && (
          <div className="orders-container">
            {orders.map((order) => (
              <div className="my-order-card" key={order._id}>
                {/* ORDER HEADER */}

                <div className="order-card-header">
                  <div>
                    <span className="order-label">Order ID</span>
                    <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                  </div>

                  <span
                    className={`order-status ${(order.status || "Pending")
                      .toLowerCase()
                      .replace(/\s+/g, "-")}`}
                  >
                    {order.status || "Pending"}
                  </span>

                  {["Pending", "Confirmed"].includes(
                    order.status || "Pending",
                  ) && (
                    <button
                      type="button"
                      className="cancel-order-btn"
                      onClick={() => {
                        setCancelMessage("");
                        setCancelOrderId(order._id);
                      }}
                    >
                      Cancel Order
                    </button>
                  )}
                </div>

                {/* ORDER DATE */}

                <div className="order-date">
                  Ordered on: {formatDate(order.createdAt)}
                </div>

                {/* LIVE ORDER TRACKING */}

                <OrderTracking status={order.status} />

                {/* ORDER ITEMS */}

                <div className="order-items">
                  {(order.items || []).map((item, index) => (
                    <div
                      className="my-order-item"
                      key={item._id || `${item.productId}-${index}`}
                    >
                      <img
                        src={
                          item.photo
                            ? `http://localhost:5000/uploads/${item.photo}`
                            : "/placeholder.png"
                        }
                        alt={item.pname || "Cafe product"}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "/placeholder.png";
                        }}
                      />

                      <div className="order-item-info">
                        <h3>{item.pname}</h3>
                        <p>
                          ₹{Number(item.rate || 0)} ×{" "}
                          {Number(item.quantity || 0)}
                        </p>
                      </div>

                      <strong className="item-total">
                        ₹
                        {(
                          Number(item.rate || 0) * Number(item.quantity || 0)
                        ).toFixed(2)}
                      </strong>
                    </div>
                  ))}
                </div>

                {/* DELIVERY DETAILS */}

                {(order.deliveryType ||
                  order.address ||
                  order.pincode ||
                  order.landmark) && (
                  <div className="my-order-delivery">
                    <h3>Delivery Details</h3>

                    {order.deliveryType && (
                      <p>
                        <strong>Type:</strong> {order.deliveryType}
                      </p>
                    )}

                    {order.address && (
                      <p>
                        <strong>Address:</strong> {order.address}
                      </p>
                    )}

                    {order.pincode && (
                      <p>
                        <strong>PIN Code:</strong> {order.pincode}
                      </p>
                    )}

                    {order.landmark && (
                      <p>
                        <strong>Landmark:</strong> {order.landmark}
                      </p>
                    )}
                  </div>
                )}

                {/* ORDER FOOTER */}

                <div className="order-card-footer">
                  <div>
                    <span>Payment</span>
                    <strong>{order.paymentMethod || "Not specified"}</strong>
                  </div>

                  <div>
                    <span>Total Amount</span>
                    <strong className="order-total">
                      ₹{Number(order.totalAmount || 0).toFixed(2)}
                    </strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {cancelOrderId && (
          <div
            className="cancel-modal-overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget && !cancelling) {
                setCancelOrderId(null);
                setCancelMessage("");
              }
            }}
          >
            <div
              className="cancel-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="cancel-modal-title"
            >
              <div className="cancel-modal-icon">!</div>

              <h2 id="cancel-modal-title">Cancel Your Order?</h2>

              <p>
                Are you sure you want to cancel this order? This action cannot
                be undone.
              </p>

              {cancelMessage && (
                <div className="cancel-modal-error">{cancelMessage}</div>
              )}

              <div className="cancel-modal-actions">
                <button
                  type="button"
                  className="keep-order-btn"
                  disabled={cancelling}
                  onClick={() => {
                    setCancelOrderId(null);
                    setCancelMessage("");
                  }}
                >
                  Keep My Order
                </button>

                <button
                  type="button"
                  className="confirm-cancel-btn"
                  disabled={cancelling}
                  onClick={cancelOrder}
                >
                  {cancelling ? "Cancelling..." : "Yes, Cancel Order"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}

export default MyOrders;
