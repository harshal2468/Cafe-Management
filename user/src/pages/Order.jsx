import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Order.css";

const API = "http://localhost:5000";

function Order() {
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [pincode, setPincode] = useState("");
  const [landmark, setLandmark] = useState("");
  const [deliveryType, setDeliveryType] = useState("Home Delivery");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");

  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderMessage, setOrderMessage] = useState("");

  const navigate = useNavigate();

  // CHECK SESSION AND LOAD USER CART
  useEffect(() => {
    let active = true;

    const loadOrderData = async () => {
      try {
        const response = await fetch(`${API}/api/session`, {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok || !data.loggedIn || !data.user) {
          navigate("/login");
          return;
        }

        const cartKey = `cart_${data.user.id}`;
        const savedCart = JSON.parse(localStorage.getItem(cartKey) || "[]");

        if (!Array.isArray(savedCart) || savedCart.length === 0) {
          navigate("/cart");
          return;
        }

        if (active) {
          setUser(data.user);
          setCart(savedCart);
          setPhone(data.user.mobile || "");
          setLoading(false);
        }
      } catch (error) {
        console.error("Order Session Error:", error);
        if (active) navigate("/login");
      }
    };

    loadOrderData();

    return () => {
      active = false;
    };
  }, [navigate]);

  // TOTAL PRICE
  const totalPrice = cart.reduce(
    (total, item) =>
      total + Number(item.rate || 0) * Number(item.quantity || 0),
    0,
  );

  // PLACE ORDER
  const placeOrder = async (e) => {
    e.preventDefault();
    setOrderMessage("");

    if (placingOrder) return;

    if (!user || cart.length === 0) {
      setOrderMessage("Your cart is empty. Please add products.");
      return;
    }

    if (!/^[0-9]{10}$/.test(phone.trim())) {
      setOrderMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (deliveryType === "Home Delivery") {
      if (!address.trim()) {
        setOrderMessage("Please enter your complete delivery address.");
        return;
      }

      if (!/^[0-9]{6}$/.test(pincode.trim())) {
        setOrderMessage("Please enter a valid 6-digit PIN code.");
        return;
      }
    }

    if (totalPrice <= 0) {
      setOrderMessage("Invalid order total.");
      return;
    }

    // Online payment is selected here, but a payment gateway
    // must be integrated separately to collect real payments.
    if (paymentMethod === "Online Payment") {
      setOrderMessage(
        "Online payment is not connected yet. Please select Cash on Delivery or integrate a payment gateway.",
      );
      return;
    }

    setPlacingOrder(true);

    try {
      const response = await fetch(`${API}/api/order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          items: cart,
          phone: phone.trim(),
          address:
            deliveryType === "Cafe Pickup" ? "Cafe Pickup" : address.trim(),
          pincode: deliveryType === "Home Delivery" ? pincode.trim() : "",
          landmark: deliveryType === "Home Delivery" ? landmark.trim() : "",
          deliveryType,
          paymentMethod,
          totalAmount: totalPrice,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setOrderMessage(data.message || "Unable to place order.");
        return;
      }

      localStorage.removeItem(`cart_${user.id}`);
      window.dispatchEvent(new Event("cartUpdated"));

      setCart([]);
      setOrderSuccess(true);
      setOrderMessage("Order placed successfully!");
    } catch (error) {
      console.error("Place Order Error:", error);
      setOrderMessage("Server error while placing your order.");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <section className="order-section">
          <h1>Loading Order...</h1>
        </section>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <section className="order-section">
        <div className="order-heading">
          <span>CHECKOUT</span>
          <h1>Complete Your Order</h1>
          <p>Choose your delivery option and payment method.</p>
        </div>

        <div className="order-container">
          {/* DELIVERY AND PAYMENT FORM */}
          <div className="customer-details">
            <h2>Delivery Details</h2>

            <form onSubmit={placeOrder}>
              <div className="form-group">
                <label>Customer Name</label>
                <input type="text" value={user?.name || ""} disabled />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input type="email" value={user?.email || ""} disabled />
              </div>

              <div className="form-group">
                <label>Mobile Number *</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="Enter 10-digit mobile number"
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  required
                />
              </div>

              {/* DELIVERY TYPE */}
              <div className="form-group">
                <label>Delivery Option *</label>

                <div className="delivery-options">
                  <label
                    className={`delivery-option ${
                      deliveryType === "Home Delivery" ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryType"
                      value="Home Delivery"
                      checked={deliveryType === "Home Delivery"}
                      onChange={(e) => setDeliveryType(e.target.value)}
                    />
                    <span className="option-icon">🏠</span>
                    <span>
                      <strong>Home Delivery</strong>
                      <small>Deliver to your address</small>
                    </span>
                  </label>

                  <label
                    className={`delivery-option ${
                      deliveryType === "Cafe Pickup" ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryType"
                      value="Cafe Pickup"
                      checked={deliveryType === "Cafe Pickup"}
                      onChange={(e) => setDeliveryType(e.target.value)}
                    />
                    <span className="option-icon">☕</span>
                    <span>
                      <strong>Cafe Pickup</strong>
                      <small>Collect your order at the cafe</small>
                    </span>
                  </label>
                </div>
              </div>

              {deliveryType === "Home Delivery" && (
                <>
                  <div className="form-group">
                    <label>Complete Address *</label>
                    <textarea
                      placeholder="House number, street, area..."
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      rows={3}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>PIN Code *</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="Enter 6-digit PIN code"
                      value={pincode}
                      onChange={(e) =>
                        setPincode(
                          e.target.value.replace(/\D/g, "").slice(0, 6),
                        )
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Nearby Landmark (Optional)</label>
                    <input
                      type="text"
                      placeholder="Nearby shop, school, building..."
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                    />
                  </div>
                </>
              )}

              {deliveryType === "Cafe Pickup" && (
                <div className="pickup-notice">
                  <strong>☕ Cafe Pickup Selected</strong>
                  <p>
                    Your order will be marked for cafe collection. No home
                    delivery address is required.
                  </p>
                </div>
              )}

              {/* PAYMENT METHOD */}
              <div className="form-group">
                <label>Payment Method *</label>

                <div className="payment-options">
                  <label
                    className={`payment-option ${
                      paymentMethod === "Cash on Delivery" ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="Cash on Delivery"
                      checked={paymentMethod === "Cash on Delivery"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />
                    <span>
                      <strong>Cash on Delivery</strong>
                      <small>Pay when your order arrives</small>
                    </span>
                  </label>

                  <label
                    className={`payment-option ${
                      paymentMethod === "Online Payment" ? "selected" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="Online Payment"
                      checked={paymentMethod === "Online Payment"}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />
                    <span>
                      <strong>Online Payment</strong>
                      <small>Online gateway integration required</small>
                    </span>
                  </label>
                </div>

                {paymentMethod === "Online Payment" && (
                  <p className="payment-notice">
                    Online payments are not active yet. To place an order,
                    select Cash on Delivery until a payment gateway is
                    integrated.
                  </p>
                )}
              </div>

              {orderMessage && (
                <div
                  className={`order-message ${
                    orderSuccess ? "success-message" : "error-message"
                  }`}
                  role="status"
                >
                  {orderMessage}
                </div>
              )}

              <button
                type="submit"
                className="place-order-btn"
                disabled={placingOrder || orderSuccess}
              >
                {placingOrder
                  ? "Placing Order..."
                  : `Place Order • ₹${totalPrice.toFixed(2)}`}
              </button>
            </form>
          </div>

          {/* ORDER SUMMARY */}
          <div className="order-summary">
            <h2>Order Summary</h2>

            {cart.map((item, index) => (
              <div
                className="order-item"
                key={item._id || `${item.productid}-${index}`}
              >
                <img src={`${API}/uploads/${item.photo}`} alt={item.pname} />

                <div className="order-item-info">
                  <h4>{item.pname}</h4>
                  <p>
                    ₹{Number(item.rate).toFixed(2)} × {item.quantity}
                  </p>
                </div>

                <strong>
                  ₹
                  {(
                    Number(item.rate || 0) * Number(item.quantity || 0)
                  ).toFixed(2)}
                </strong>
              </div>
            ))}

            <div className="order-divider" />

            <div className="order-total">
              <span>Total Amount</span>
              <strong>₹{totalPrice.toFixed(2)}</strong>
            </div>

            <p className="summary-delivery">
              {deliveryType === "Home Delivery"
                ? "Home Delivery"
                : "Cafe Pickup"}
            </p>

            <Link to="/cart" className="back-cart">
              ← Back to Cart
            </Link>
          </div>
        </div>
      </section>

      {orderSuccess && (
        <div className="success-overlay">
          <div className="success-popup">
            <div className="success-icon">✓</div>
            <h2>Order Placed Successfully!</h2>
            <p>Thank you for ordering from BrewHub.</p>
            <p>Your order has been received.</p>

            <div className="success-line" />

            <button
              className="continue-shopping-btn"
              onClick={() => navigate("/myorders")}
            >
              View My Orders
            </button>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}

export default Order;
