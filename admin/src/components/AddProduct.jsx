import React, { useEffect, useState } from "react";
import "./AddProduct.css";

function AddProduct() {
  const [categories, setCategories] = useState([]);
  const [categoryid, setCategoryid] = useState("");

  const [productid, setProductid] = useState("");
  const [pname, setPname] = useState("");
  const [quantity, setQuantity] = useState("");
  const [description, setDescription] = useState("");
  const [rate, setRate] = useState("");
  const [photo, setPhoto] = useState(null);

  // POPUP MESSAGE
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [popupSuccess, setPopupSuccess] = useState(false);

  // CATEGORY DATA FETCH
  useEffect(() => {
    fetch("http://localhost:5000/api/category")
      .then((response) => {
        console.log("Status:", response.status);
        return response.json();
      })
      .then((data) => {
        console.log("Category Data:", data);
        setCategories(data);
      })
      .catch((error) => {
        console.log("Category Error:", error);

        setPopupMessage("Unable to load categories.");
        setPopupSuccess(false);
        setShowPopup(true);
      });
  }, []);

  // INSERT PRODUCT
  const insertProduct = async (e) => {
    e.preventDefault();

    const formData = new FormData();

    formData.append("productid", productid);
    formData.append("categoryid", categoryid);
    formData.append("pname", pname);
    formData.append("quantity", quantity);
    formData.append("description", description);
    formData.append("rate", rate);

    if (photo) {
      formData.append("photo", photo);
    }

    try {
      const response = await fetch("http://localhost:5000/api/product", {
        method: "POST",
        body: formData,
      });

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch (error) {
        data = {
          message: responseText || "Product operation completed successfully.",
        };
      }

      console.log("Server Response:", data);

      // SUCCESS
      if (response.ok) {
        setPopupMessage(data.message || "Product added successfully!");
        setPopupSuccess(true);
        setShowPopup(true);

        // RESET FORM
        setProductid("");
        setCategoryid("");
        setPname("");
        setQuantity("");
        setDescription("");
        setRate("");
        setPhoto(null);

        const photoInput = document.getElementById("photo");

        if (photoInput) {
          photoInput.value = "";
        }
      }

      // ERROR
      else {
        setPopupMessage(data.message || "Unable to add product.");
        setPopupSuccess(false);
        setShowPopup(true);
      }
    } catch (error) {
      console.log("Add Product Error:", error);

      setPopupMessage("Server error while adding product.");
      setPopupSuccess(false);
      setShowPopup(true);
    }
  };

  // RESET FORM
  const resetForm = () => {
    setProductid("");
    setCategoryid("");
    setPname("");
    setQuantity("");
    setDescription("");
    setRate("");
    setPhoto(null);

    const photoInput = document.getElementById("photo");

    if (photoInput) {
      photoInput.value = "";
    }

    setShowPopup(false);
  };

  return (
    <>
      <div className="product-page">
        {/* POPUP MESSAGE */}
        {showPopup && (
          <div className="add-category-popup-overlay">
            <div className="add-category-popup">
              <div
                className={`add-category-popup-icon ${
                  popupSuccess ? "success" : "error"
                }`}
              >
                {popupSuccess ? "✓" : "!"}
              </div>

              <h2>{popupSuccess ? "Success!" : "Oops!"}</h2>

              <p>{popupMessage}</p>

              <button
                className="add-category-popup-btn"
                onClick={() => setShowPopup(false)}
              >
                OK
              </button>
            </div>
          </div>
        )}

        {/* PAGE HEADER */}
        <div className="product-header">
          <div className="product-title-section">
            <div className="product-small-line"></div>

            <p className="product-badge">☕ CAFE MANAGEMENT</p>

            <h1>Add Product</h1>

            <p className="product-subtitle">
              Create and manage your cafe products
            </p>
          </div>

          <div className="product-header-icon">☕</div>
        </div>

        {/* FORM CARD */}
        <div className="product-card">
          {/* CARD HEADER */}
          <div className="card-header">
            <div className="product-plus-icon">+</div>

            <div>
              <h2>Product Information</h2>
              <p>Add a new product to your cafe menu</p>
            </div>
          </div>

          {/* FORM */}
          <form onSubmit={insertProduct}>
            <div className="product-form-grid">
              {/* PRODUCT ID */}
              <div className="form-group">
                <label>Product ID</label>

                <div className="input-box">
                  <input
                    type="text"
                    placeholder="Enter product ID"
                    value={productid}
                    onChange={(e) => setProductid(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* CATEGORY */}
              <div className="form-group">
                <label>Category</label>

                <div className="input-box select-box">
                  <select
                    value={categoryid}
                    onChange={(e) => setCategoryid(e.target.value)}
                    required
                  >
                    <option value="">Select Category</option>

                    {categories.map((category) => (
                      <option key={category._id} value={category.categoryid}>
                        {category.cname}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* PRODUCT NAME */}
              <div className="form-group">
                <label>Product Name</label>

                <div className="input-box">
                  <input
                    type="text"
                    placeholder="Enter product name"
                    value={pname}
                    onChange={(e) => setPname(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* QUANTITY */}
              <div className="form-group">
                <label>Quantity</label>

                <div className="input-box">
                  <input
                    type="number"
                    min="0"
                    placeholder="Enter quantity"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* DESCRIPTION */}
              <div className="form-group full-width">
                <label>Product Description</label>

                <div className="textarea-box">
                  <textarea
                    placeholder="Enter product description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  ></textarea>
                </div>
              </div>

              {/* RATE */}
              <div className="form-group">
                <label>Product Rate</label>

                <div className="input-box">
                  <input
                    type="number"
                    placeholder="Enter product rate"
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* PHOTO */}
              <div className="form-group">
                <label>Product Photo</label>

                <div className="file-box">
                  <input
                    id="photo"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPhoto(e.target.files[0])}
                    required
                  />
                </div>
              </div>
            </div>

            {/* BUTTONS */}
            <div className="form-buttons">
              <button type="button" className="reset-btn" onClick={resetForm}>
                Reset
              </button>

              <button type="submit" className="submit-btn">
                Save Product
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default AddProduct;
