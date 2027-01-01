import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  jobTitle: user.jobTitle || '',
  bio: user.bio || '',
  preferences: {
    emailDigest: user.preferences?.emailDigest ?? true,
    dueReminders: user.preferences?.dueReminders ?? true,
    defaultView: user.preferences?.defaultView || 'list',
    defaultPriority: user.preferences?.defaultPriority || 'Medium',
  },
  createdAt: user.createdAt,
});

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      res.status(400);
      return next(new Error('Please provide name, email, and password'));
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      res.status(400);
      return next(new Error('Please provide a valid email address'));
    }

    if (password.length < 6) {
      res.status(400);
      return next(new Error('Password must be at least 6 characters long'));
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      res.status(409);
      return next(new Error('An account with this email already exists'));
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user and return JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      res.status(400);
      return next(new Error('Please provide both email and password'));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      return next(new Error('Invalid email or password'));
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get currently authenticated user's profile
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: formatUserResponse(req.user),
  });
};

/**
 * @desc    Logout current user (stateless JWT acknowledgement)
 * @route   POST /api/auth/logout
 * @access  Private
 */
export const logoutUser = async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};

/**
 * @desc    Update authenticated user's profile and preferences
 * @route   PUT /api/auth/profile
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }

    const { name, jobTitle, bio, preferences } = req.body;

    if (name !== undefined) {
      if (!name.trim() || name.trim().length < 2) {
        res.status(400);
        return next(new Error('Name must be at least 2 characters'));
      }
      user.name = name.trim();
    }

    if (jobTitle !== undefined) {
      user.jobTitle = jobTitle.trim();
    }

    if (bio !== undefined) {
      user.bio = bio.trim();
    }

    if (preferences && typeof preferences === 'object') {
      user.preferences = user.preferences || {};

      if (preferences.emailDigest !== undefined) {
        user.preferences.emailDigest = Boolean(preferences.emailDigest);
      }
      if (preferences.dueReminders !== undefined) {
        user.preferences.dueReminders = Boolean(preferences.dueReminders);
      }
      if (preferences.defaultView !== undefined) {
        if (!['list', 'grid'].includes(preferences.defaultView)) {
          res.status(400);
          return next(new Error('Default view must be list or grid'));
        }
        user.preferences.defaultView = preferences.defaultView;
      }
      if (preferences.defaultPriority !== undefined) {
        if (!['Low', 'Medium', 'High'].includes(preferences.defaultPriority)) {
          res.status(400);
          return next(new Error('Default priority must be Low, Medium, or High'));
        }
        user.preferences.defaultPriority = preferences.defaultPriority;
      }
    }

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      user: formatUserResponse(updatedUser),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Change authenticated user's password
 * @route   PUT /api/auth/password
 * @access  Private
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      res.status(400);
      return next(new Error('Please provide current and new passwords'));
    }

    if (newPassword.length < 6) {
      res.status(400);
      return next(new Error('New password must be at least 6 characters long'));
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      res.status(401);
      return next(new Error('Current password is incorrect'));
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully',
    });
  } catch (error) {
    next(error);
  }
};
