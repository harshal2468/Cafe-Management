const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    items: [
      {
        productId: String,
        pname: String,
        rate: Number,
        quantity: Number,
        photo: String,
      },
    ],

    phone: {
      type: String,
      required: true,
    },

    address: {
      type: String,
      required: true,
    },

    paymentMethod: {
      type: String,
      required: true,
    },

    totalAmount: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      default: "Pending",
    },

    deliveryType: {
      type: String,
      enum: ["Home Delivery", "Cafe Pickup"],
      default: "Home Delivery",
    },

    pincode: {
      type: String,
      default: "",
    },

    landmark: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Order", OrderSchema);
