const express = require('express');
const {
  forgotPassword,
  getMe,
  login,
  register,
  resetPassword,
  verifyEmail,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.get('/me', protect, getMe);
router.get('/verify/:token', verifyEmail);
router.get('/verify-email/:token', verifyEmail);

module.exports = router;
