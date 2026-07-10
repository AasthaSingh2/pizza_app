const express = require('express');
const {
  getAllOrders,
  getMyOrders,
  placeOrder,
  updateOrderStatus,
} = require('../controllers/orderController');
const { admin, protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, placeOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/', protect, admin, getAllOrders);
router.put('/:id/status', protect, admin, updateOrderStatus);

module.exports = router;
