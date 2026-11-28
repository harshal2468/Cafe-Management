import React, { useEffect, useState } from "react";
import "./ViewOrders.css";

const API = "http://localhost:5000";

function ViewOrders() {
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [notification, setNotification] = useState({
    message: "",
    type: "",
  });

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${API}/api/orders`, {
        method: "GET",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch orders");
      }

      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch Orders Error:", error);
      alert(error.message || "Server error while fetching orders");
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/orders/${orderId}/status`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: newStatus }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        setNotification({
          message: data.message || "Unable to update order status.",
          type: "error",
        });
        return;
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId ? { ...order, status: newStatus } : order,
        ),
      );

      setNotification({
        message:
          newStatus === "Confirmed"
            ? "Order confirmed successfully! 🎉"
            : newStatus === "Preparing"
              ? "Order preparation started successfully!"
              : newStatus === "Delivered"
                ? "Order delivered successfully!"
                : `Order status updated to ${newStatus}.`,
        type: "success",
      });

      setTimeout(() => {
        setNotification({ message: "", type: "" });
      }, 1500);
    } catch (error) {
      console.error("Update Order Status Error:", error);
      alert("Server error while updating order status");
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API}/api/users`, {
        method: "GET",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch users");
      }

      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch Users Error:", error);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchOrders(), fetchUsers()]);
      setLoading(false);
    };

    loadData();
  }, []);

  const getUser = (order) => {
    const orderUserId =
      typeof order.userId === "object" ? order.userId?._id : order.userId;

    return users.find((user) => String(user._id) === String(orderUserId));
  };

  const getUserName = (order) => {
    const user = getUser(order);

    if (user?.name) return user.name;
    if (order.userId?.name) return order.userId.name;

    return "Customer";
  };

  const getUserEmail = (order) => {
    const user = getUser(order);
    return user?.email || order.userId?.email || "";
  };

  const getProductImage = (photo) => {
    if (!photo) return "";

    if (photo.startsWith("http://") || photo.startsWith("https://")) {
      return photo;
    }

    return `${API}/uploads/${photo.replace(/^\/+/, "")}`;
  };

  const filteredOrders = orders.filter((order) => {
    const customerName = getUserName(order).toLowerCase();
    const phone = (order.phone || "").toLowerCase();
    const orderId = (order._id || "").toLowerCase();

    const matchesSearch =
      customerName.includes(search.toLowerCase()) ||
      phone.includes(search.toLowerCase()) ||
      orderId.includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalSales = orders.reduce(
    (sum, order) => sum + (Number(order.totalAmount) || 0),
    0,
  );

  if (loading) {
    return <h2 className="orders-loading">Loading Orders...</h2>;
  }

  return (
    <div className="orders-page">
      {notification.message && (
        <div className={`order-notification ${notification.type}`}>
          <span className="notification-icon">
            {notification.type === "success" ? "✓" : "!"}
          </span>

          <span>{notification.message}</span>

          <button
            type="button"
            onClick={() => setNotification({ message: "", type: "" })}
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      )}
      <div className="orders-heading">
        <span>CAFE MANAGEMENT</span>
        <h1>View Orders</h1>
        <p>Manage customer orders, delivery details and payments.</p>
      </div>

      <div className="orders-stats">
        <div className="orders-stat-card">
          <span>Total Orders</span>
          <h2>{orders.length}</h2>
        </div>

        <div className="orders-stat-card">
          <span>Total Order Value</span>
          <h2>₹{totalSales.toLocaleString("en-IN")}</h2>
        </div>

        <div className="orders-stat-card">
          <span>Pending Orders</span>
          <h2>{orders.filter((order) => order.status === "Pending").length}</h2>
        </div>
      </div>

      <div className="orders-card">
        <div className="orders-toolbar">
          <input
            type="text"
            placeholder="Search customer, phone or order ID..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Preparing">Preparing</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <button
            type="button"
            className="orders-refresh-btn"
            onClick={() => {
              setLoading(true);
              Promise.all([fetchOrders(), fetchUsers()]).finally(() =>
                setLoading(false),
              );
            }}
          >
            Refresh Orders
          </button>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="no-orders">
            <h2>No Orders Found</h2>
            <p>Try another search or check your orders list.</p>
          </div>
        ) : (
          <div className="orders-list">
            {filteredOrders.map((order) => {
              const email = getUserEmail(order);
              const deliveryType = order.deliveryType || "Home Delivery";
              const items = Array.isArray(order.items) ? order.items : [];

              return (
                <article className="admin-order-card" key={order._id}>
                  <div className="admin-order-header">
                    <div>
                      <span className="order-small-label">ORDER ID</span>
                      <h3>#{order._id?.slice(-8).toUpperCase()}</h3>
                      <p className="order-date">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleString("en-IN")
                          : "Date unavailable"}
                      </p>
                    </div>

                    <div className="order-action-buttons">
                      {order.status === "Pending" && (
                        <button
                          type="button"
                          className="confirm-order-btn"
                          onClick={() =>
                            updateOrderStatus(order._id, "Confirmed")
                          }
                        >
                          Confirm Order
                        </button>
                      )}

                      {order.status === "Confirmed" && (
                        <button
                          type="button"
                          className="confirm-order-btn"
                          onClick={() =>
                            updateOrderStatus(order._id, "Preparing")
                          }
                        >
                          Start Preparing
                        </button>
                      )}

                      {order.status === "Preparing" && (
                        <button
                          type="button"
                          className="confirm-order-btn"
                          onClick={() =>
                            updateOrderStatus(order._id, "Delivered")
                          }
                        >
                          Mark Delivered
                        </button>
                      )}
                    </div>

                    <span
                      className={`status status-${String(
                        order.status || "Pending",
                      )
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {order.status || "Pending"}
                    </span>
                  </div>

                  <div className="order-details-grid">
                    <section className="order-info-section">
                      <h4>Customer Details</h4>
                      <p>
                        <strong>Name:</strong> {getUserName(order)}
                      </p>
                      <p>
                        <strong>Phone:</strong> {order.phone || "Not provided"}
                      </p>
                      {email && (
                        <p className="order-email">
                          <strong>Email:</strong> {email}
                        </p>
                      )}
                    </section>

                    <section className="order-info-section">
                      <h4>Delivery Details</h4>
                      <p>
                        <strong>Type:</strong> {deliveryType}
                      </p>

                      {deliveryType === "Home Delivery" ? (
                        <>
                          <p>
                            <strong>Address:</strong>{" "}
                            {order.address || "Not provided"}
                          </p>
                          <p>
                            <strong>Pincode:</strong>{" "}
                            {order.pincode || "Not provided"}
                          </p>
                          <p>
                            <strong>Landmark:</strong>{" "}
                            {order.landmark || "Not provided"}
                          </p>
                        </>
                      ) : (
                        <p>
                          <strong>Pickup:</strong> Customer will collect the
                          order from the cafe.
                        </p>
                      )}
                    </section>

                    <section className="order-info-section">
                      <h4>Payment Details</h4>
                      <p>
                        <strong>Method:</strong>{" "}
                        {order.paymentMethod || "Not specified"}
                      </p>
                      <p>
                        <strong>Total:</strong>{" "}
                        <span className="order-total">
                          ₹
                          {Number(order.totalAmount || 0).toLocaleString(
                            "en-IN",
                          )}
                        </span>
                      </p>
                    </section>
                  </div>

                  <div className="order-items-section">
                    <h4>Ordered Products ({items.length})</h4>

                    {items.length === 0 ? (
                      <p>No product details available.</p>
                    ) : (
                      <div className="order-items-list">
                        {items.map((item, index) => (
                          <div
                            className="admin-order-product"
                            key={item.productId || index}
                          >
                            {item.photo ? (
                              <img
                                src={getProductImage(item.photo)}
                                alt={item.pname || "Product"}
                                className="admin-order-product-image"
                                onError={(event) => {
                                  event.currentTarget.style.visibility =
                                    "hidden";
                                }}
                              />
                            ) : (
                              <div className="admin-order-product-placeholder">
                                No Image
                              </div>
                            )}

                            <div className="admin-order-product-info">
                              <strong>{item.pname || "Product"}</strong>
                              <span>
                                ₹
                                {Number(item.rate || 0).toLocaleString("en-IN")}{" "}
                                × {item.quantity || 0}
                              </span>
                            </div>

                            <strong className="product-line-total">
                              ₹
                              {(
                                Number(item.rate || 0) *
                                Number(item.quantity || 0)
                              ).toLocaleString("en-IN")}
                            </strong>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="admin-order-footer">
                    <span>
                      Payment: {order.paymentMethod || "Not specified"}
                    </span>
                    <strong>
                      Order Total: ₹
                      {Number(order.totalAmount || 0).toLocaleString("en-IN")}
                    </strong>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default ViewOrders;
