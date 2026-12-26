const jwt = require('jsonwebtoken');
const User = require('../models/User');

function signToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function register(req, res, next) {
  try {
    const { name, email, password, phone = '' } = req.body;
    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required.');
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (!isValidEmail(normalizedEmail)) {
      res.status(400);
      throw new Error('Please enter a valid email address.');
    }

    if (String(password).length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters long.');
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      res.status(409);
      throw new Error('An account with this email already exists.');
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      phone: phone.trim(),
      role: 'customer',
    });

    res.status(201).json({
      token: signToken(user._id),
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide both email and password.');
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password.');
    }

    res.json({
      token: signToken(user._id),
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
}

async function getProfile(req, res) {
  res.json({ user: req.user.toSafeObject() });
}

async function updateProfile(req, res, next) {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found.');
    }

    if (req.body.name !== undefined) {
      if (!String(req.body.name).trim()) {
        res.status(400);
        throw new Error('Name cannot be empty.');
      }
      user.name = String(req.body.name).trim();
    }
    if (req.body.phone !== undefined) user.phone = String(req.body.phone).trim();
    if (req.body.address) {
      user.address = {
        street: req.body.address.street ?? user.address.street,
        city: req.body.address.city ?? user.address.city,
        state: req.body.address.state ?? user.address.state,
        pincode: req.body.address.pincode ?? user.address.pincode,
      };
    }

    await user.save();
    res.json({ user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      res.status(400);
      throw new Error('Current password and new password are required.');
    }
    if (String(newPassword).length < 6) {
      res.status(400);
      throw new Error('New password must be at least 6 characters long.');
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      res.status(404);
      throw new Error('User not found.');
    }
    if (!(await user.matchPassword(currentPassword))) {
      res.status(401);
      throw new Error('Current password is incorrect.');
    }

    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, getProfile, updateProfile, changePassword };
