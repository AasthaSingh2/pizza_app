const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    pizzaBase: {
      type: String,
      required: [true, 'Pizza base is required'],
      trim: true,
    },
    sauce: {
      type: String,
      required: [true, 'Sauce is required'],
      trim: true,
    },
    cheese: {
      type: String,
      required: [true, 'Cheese is required'],
      trim: true,
    },
    veggies: {
      type: [String],
      default: [],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0, 'Amount cannot be negative'],
    },
    paymentStatus: {
      type: String,
      enum: {
        values: ['Pending', 'Paid', 'Failed', 'Refunded'],
        message: 'Payment status must be Pending, Paid, Failed, or Refunded',
      },
      default: 'Pending',
    },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    orderStatus: {
      type: String,
      enum: {
        values: ['Order Received', 'In Kitchen', 'Sent To Delivery', 'Delivered'],
        message:
          'Order status must be Order Received, In Kitchen, Sent To Delivery, or Delivered',
      },
      default: 'Order Received',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Order', orderSchema);
