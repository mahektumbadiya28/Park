import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const router = express.Router();

const createToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

const mapRole = (role) => {
  switch (role) {
    case 'owner':
      return 'car_owner';
    case 'provider':
      return 'space_provider';
    case 'valet':
      return 'valet_driver';
    case 'admin':
      return 'admin';
    default:
      return 'car_owner';
  }
};

const normalizeClientRole = (role) => {
  switch (role) {
    case 'car_owner':
      return 'owner';
    case 'space_provider':
      return 'provider';
    case 'valet_driver':
      return 'valet';
    default:
      return role;
  }
};

const normalizeUserForClient = (user) => {
  const normalized = user.toObject ? user.toObject() : { ...user };
  normalized.role = normalizeClientRole(normalized.role);
  delete normalized.password;
  return normalized;
};

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authorization token missing' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }
    req.user = normalizeUserForClient(user);
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token validation failed' });
  }
};

router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ success: false, message: 'Please provide name, email, password, and role' });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Email is already registered' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: mapRole(role),
      phone: '',
    });

    const token = createToken(user._id);
    const userData = normalizeUserForClient(user);

    return res.status(201).json({ success: true, token, user: userData });
  } catch (error) {
    console.error('Registration failed:', error);
    return res.status(500).json({ success: false, message: 'Server error during registration' });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password' });
  }

  try {
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = createToken(user._id);
    const userData = normalizeUserForClient(user);

    return res.json({ success: true, token, user: userData });
  } catch (error) {
    console.error('Login failed:', error);
    return res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

router.get('/profile', authMiddleware, async (req, res) => {
  const userData = req.user.toObject();
  delete userData.password;
  return res.json({ success: true, user: userData });
});

export default router;
