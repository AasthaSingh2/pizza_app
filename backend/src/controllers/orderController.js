const mongoose = require('mongoose');
const { getIO } = require('../config/socket');
const Order = require('../models/Order');
const {
  getUnavailableIngredients,
  reduceInventoryStock,
} = require('../utils/inventoryStock');

const placeOrder = async (req, res, next) => {
  const session = await mongoose.startSession();

  try {
    const {
      pizzaBase,
      sauce,
      cheese,
      veggies = [],
      amount,
      paymentStatus,
    } = req.body;

    if (!pizzaBase || !sauce || !cheese || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Pizza base, sauce, cheese, and amount are required',
      });
    }

    if (!Array.isArray(veggies)) {
      return res.status(400).json({
        success: false,
        message: 'Veggies must be an array',
      });
    }

    const orderDetails = { pizzaBase, sauce, cheese, veggies };
    const unavailableItems = await getUnavailableIngredients(orderDetails);
    
    console.log("ORDER DETAILS:", JSON.stringify(orderDetails, null, 2));
console.log("UNAVAILABLE ITEMS:", JSON.stringify(unavailableItems, null, 2));

    if (unavailableItems.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Some selected ingredients are unavailable',
        unavailableItems,
      });
    }

    session.startTransaction();
    await reduceInventoryStock(orderDetails, session);

    const [order] = await Order.create(
      [
        {
          user: req.user._id,
          pizzaBase,
          sauce,
          cheese,
          veggies,
          amount,
          paymentStatus,
        },
      ],
      { session }
    );

    await session.commitTransaction();

    res.status(201).json({
      success: true,
      order,
    });
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  } finally {
    session.endSession();
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus } = req.body;

    if (!orderStatus) {
      return res.status(400).json({
        success: false,
        message: 'Order status is required',
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      {
        new: true,
        runValidators: true,
      }
    ).populate('user', 'name email role');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    const userId = order.user._id.toString();
    const payload = {
      orderId: order._id,
      user: order.user,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      updatedAt: order.updatedAt,
    };

    const io = getIO();
    io.to(`user:${userId}`).to(`order:${order._id}`).emit(
      'orderStatusUpdated',
      payload
    );
    io.to('admins').emit('adminOrderStatusUpdated', payload);

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  placeOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
};
