const crypto = require('crypto');
const mongoose = require('mongoose');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const {
  getUnavailableIngredients,
  reduceInventoryStock,
} = require('../utils/inventoryStock');

const getRazorpayInstance = () => {
  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;

  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay credentials are not defined in the environment');
  }

  return new Razorpay({
    key_id: RAZORPAY_KEY_ID,
    key_secret: RAZORPAY_KEY_SECRET,
  });
};

const validateOrderPayload = ({ pizzaBase, sauce, cheese, veggies, amount }) => {
  if (!pizzaBase || !sauce || !cheese || amount === undefined) {
    return 'Pizza base, sauce, cheese, and amount are required';
  }

  if (Number(amount) <= 0) {
    return 'Amount must be greater than 0';
  }

  if (veggies !== undefined && !Array.isArray(veggies)) {
    return 'Veggies must be an array';
  }

  return null;
};

const createRazorpayOrder = async (req, res, next) => {
  try {
    const {
      pizzaBase,
      sauce,
      cheese,
      veggies = [],
      amount,
    } = req.body;

    const validationError = validateOrderPayload({
      pizzaBase,
      sauce,
      cheese,
      veggies,
      amount,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const orderDetails = { pizzaBase, sauce, cheese, veggies };
    const unavailableItems = await getUnavailableIngredients(orderDetails);

    if (unavailableItems.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Some selected ingredients are unavailable',
        unavailableItems,
      });
    }

    const razorpay = getRazorpayInstance();
    const currency = process.env.RAZORPAY_CURRENCY || 'INR';
    const amountInPaise = Math.round(Number(amount) * 100);

    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency,
      receipt: `rcpt_${Date.now()}`,
      notes: {
        userId: req.user._id.toString(),
      },
    });

    await Payment.create({
      user: req.user._id,
      razorpayOrderId: razorpayOrder.id,
      amount: Number(amount),
      currency,
      orderDetails,
    });

    res.status(201).json({
      success: true,
      keyId: process.env.RAZORPAY_KEY_ID,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
    });
  } catch (error) {
    next(error);
  }
};

const verifyRazorpayPayment = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const {
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: razorpayPaymentId,
      razorpay_signature: razorpaySignature,
    } = req.body;

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: 'Razorpay order id, payment id, and signature are required',
      });
    }

    if (!process.env.RAZORPAY_KEY_SECRET) {
      throw new Error('Razorpay key secret is not defined in the environment');
    }

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      await Payment.findOneAndUpdate(
        { razorpayOrderId, user: req.user._id },
        { status: 'failed' }
      );

      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature',
      });
    }

    session.startTransaction();

    const payment = await Payment.findOne({
      razorpayOrderId,
      user: req.user._id,
    }).session(session);

    if (!payment) {
      const error = new Error('Payment order not found');
      error.statusCode = 404;
      throw error;
    }

    if (payment.status === 'paid') {
      const existingOrder = await Order.findById(payment.order).session(session);

      await session.commitTransaction();

      return res.status(200).json({
        success: true,
        message: 'Payment already verified',
        order: existingOrder,
      });
    }

    await reduceInventoryStock(payment.orderDetails, session);

    const [order] = await Order.create(
      [
        {
          user: req.user._id,
          pizzaBase: payment.orderDetails.pizzaBase,
          sauce: payment.orderDetails.sauce,
          cheese: payment.orderDetails.cheese,
          veggies: payment.orderDetails.veggies,
          amount: payment.amount,
          paymentStatus: 'Paid',
          razorpayOrderId,
          razorpayPaymentId,
        },
      ],
      { session }
    );

    payment.status = 'paid';
    payment.razorpayPaymentId = razorpayPaymentId;
    payment.order = order._id;
    await payment.save({ session });

    await session.commitTransaction();

    res.status(201).json({
      success: true,
      message: 'Payment verified and order placed successfully',
      order,
    });
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    next(error);
  } finally {
    session.endSession();
  }
};

module.exports = {
  createRazorpayOrder,
  verifyRazorpayPayment,
};
