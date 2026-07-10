const crypto = require('crypto');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

const sendTokenResponse = (user, statusCode, res) => {
  const token = user.getSignedJwtToken();

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
    },
  });
};

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required',
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User already exists with this email',
      });
    }

    // Use new User() + save() to avoid issues with pre('save') hook signatures.
    const user = new User({
      name,
      email,
      password,
    });

    const verificationToken = user.generateVerificationToken();
    await user.save({ validateBeforeSave: false });


    const apiUrl = process.env.API_URL || `${req.protocol}://${req.get('host')}`;
    const verificationUrl = `${apiUrl}/api/auth/verify/${verificationToken}`;
    const message = [
      `Hello ${user.name},`,
      '',
      'Please verify your Pizza Ordering account by opening this link:',
      verificationUrl,
      '',
      'If you did not create this account, you can ignore this email.',
    ].join('\n');

    try {
      await sendEmail({
        to: user.email,
        subject: 'Verify your Pizza Ordering account',
        text: message,
        html: `
          <p>Hello ${user.name},</p>
          <p>Please verify your Pizza Ordering account by clicking the link below:</p>
          <p><a href="${verificationUrl}">${verificationUrl}</a></p>
          <p>If you did not create this account, you can ignore this email.</p>
        `,
      });

      res.status(201).json({
        success: true,
        message: 'Registration successful. Please check your email to verify your account.',
      });
    } catch (emailError) {
      // In dev, allow registration to succeed even if email provider isn't configured.
      if (process.env.ALLOW_REGISTER_WITHOUT_EMAIL === 'true') {
        user.isVerified = true;
        user.verificationToken = undefined;
        await user.save({ validateBeforeSave: false });

        return res.status(201).json({
          success: true,
          message:
            'Registration successful (email disabled). Account auto-verified for development.',
          dev: { emailError: emailError.message },
        });
      }

      await user.deleteOne();

      res.status(500).json({
        success: false,
        message:
          'User registration failed because the verification email could not be sent',
        debug: emailError.message,
      });
    }

  } catch (error) {
    console.log("REGISTER ERROR:");
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

const verifyEmail = async (req, res, next) => {
  try {
    const verificationToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');

    const user = await User.findOne({ verificationToken });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification token',
      });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: 'Account verified successfully',
    });
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No user found with this email',
      });
    }

    const resetToken = user.generateResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    const apiUrl = process.env.API_URL || `${req.protocol}://${req.get('host')}`;
    const resetUrl = `${apiUrl}/api/auth/reset-password/${resetToken}`;
    const message = [
      `Hello ${user.name},`,
      '',
      'You requested a password reset for your Pizza Ordering account.',
      'Open this link to reset your password:',
      resetUrl,
      '',
      'This link expires in 10 minutes.',
      'If you did not request this, you can ignore this email.',
    ].join('\n');

    try {
      await sendEmail({
        to: user.email,
        subject: 'Reset your Pizza Ordering password',
        text: message,
        html: `
          <p>Hello ${user.name},</p>
          <p>You requested a password reset for your Pizza Ordering account.</p>
          <p><a href="${resetUrl}">${resetUrl}</a></p>
          <p>This link expires in 10 minutes.</p>
          <p>If you did not request this, you can ignore this email.</p>
        `,
      });

      res.status(200).json({
        success: true,
        message: 'Password reset email sent',
      });
    } catch (emailError) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });

      res.status(500).json({
        success: false,
        message: 'Password reset email could not be sent',
      });
    }
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        success: false,
        message: 'Password is required',
      });
    }

    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.token)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token',
      });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successful',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  verifyEmail,
  forgotPassword,
  resetPassword,
};
