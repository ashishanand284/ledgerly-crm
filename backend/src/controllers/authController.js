/**
 * Auth Controller
 * Handles user authentication (login, register, logout)
 */
const { User } = require('../models');
const { generateToken } = require('../middlewares/auth');
const { successResponse, errorResponse, validationError } = require('../middlewares/errorHandler');
const { auth } = require('../utils/validation');
const { createLogger } = require('../config/logger');

const logger = createLogger('auth-controller');

const authController = {
  /**
   * POST /api/auth/login
   * Login with email and password
   */
  async login(req, res, next) {
    try {
      // Validate input
      const { error, value } = auth.login.validate(req.body);
      if (error) {
        return validationError(res, error.details);
      }

      const { email, password } = value;

      // Find user
      const user = await User.findOne({ where: { email } });
      if (!user) {
        return errorResponse(res, 'Invalid email or password', 401);
      }

      // Check password
      const isValidPassword = await user.comparePassword(password);
      if (!isValidPassword) {
        return errorResponse(res, 'Invalid email or password', 401);
      }

      // Check if active
      if (!user.isActive) {
        return errorResponse(res, 'Account is deactivated', 401);
      }

      // Generate token
      const token = generateToken(user);

      logger.info(`User logged in: ${email}`);

      return successResponse(res, 'Login successful', {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name
        }
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/auth/register
   * Register a new user (admin only in production)
   */
  async register(req, res, next) {
    try {
      // Validate input
      const { error, value } = auth.register.validate(req.body);
      if (error) {
        return validationError(res, error.details);
      }

      const { email, password, name } = value;

      // Check if user exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return errorResponse(res, 'Email already registered', 409);
      }

      // Create user
      const user = await User.create({ email, password, name });

      // Generate token
      const token = generateToken(user);

      logger.info(`New user registered: ${email}`);

      return successResponse(res, 'Registration successful', {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name
        }
      }, 201);
    } catch (err) {
      next(err);
    }
  },

  /**
   * GET /api/auth/me
   * Get current user profile
   */
  async me(req, res, next) {
    try {
      return successResponse(res, 'User profile', {
        id: req.user.id,
        email: req.user.email,
        name: req.user.name,
        isActive: req.user.isActive
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/auth/logout
   * Logout (client-side token removal)
   */
  async logout(req, res, next) {
    try {
      // In JWT, logout is handled client-side by removing the token
      // Here we just confirm the logout request
      logger.info(`User logged out: ${req.user.email}`);
      return successResponse(res, 'Logout successful');
    } catch (err) {
      next(err);
    }
  }
};

module.exports = authController;