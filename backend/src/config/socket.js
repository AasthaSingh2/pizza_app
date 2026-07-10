const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');
const Order = require('../models/Order');
const User = require('../models/User');

let io;

const getTokenFromSocket = (socket) => {
  const authHeader = socket.handshake.headers.authorization;
  const authToken = socket.handshake.auth && socket.handshake.auth.token;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }

  return authToken;
};

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = getTokenFromSocket(socket);

      if (!token) {
        return next(new Error('Socket authentication token is required'));
      }

      if (!process.env.JWT_SECRET) {
        return next(new Error('JWT_SECRET is not defined in the environment'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('name email role');

      if (!user) {
        return next(new Error('Socket user not found'));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Socket authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();

    socket.join(`user:${userId}`);

    if (socket.user.role === 'admin') {
      socket.join('admins');
    }

    socket.on('joinOrder', async (orderId, callback) => {
      try {
        const order = await Order.findById(orderId).select('user');

        if (!order) {
          throw new Error('Order not found');
        }

        const isOwner = order.user.toString() === userId;
        const isAdmin = socket.user.role === 'admin';

        if (!isOwner && !isAdmin) {
          throw new Error('Not authorized to track this order');
        }

        socket.join(`order:${orderId}`);

        if (callback) {
          callback({ success: true });
        }
      } catch (error) {
        if (callback) {
          callback({ success: false, message: error.message });
        }
      }
    });

    socket.on('leaveOrder', (orderId) => {
      socket.leave(`order:${orderId}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io has not been initialized');
  }

  return io;
};

module.exports = {
  initSocket,
  getIO,
};
