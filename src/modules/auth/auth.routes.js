const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { connectDB } = require('../../config/db');
const { verifyToken } = require('../../middlewares/auth.middleware');

const router = express.Router();

// Register (Default role: donor, status: active)
router.post('/register', async (req, res) => {
  try {
    const db = await connectDB();
    const { name, email, password, avatar, bloodGroup, district, upazila } = req.body;
    const existing = await db.collection('users').findOne({ email });
    if (existing) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      name, email, password: hashedPassword, avatar, bloodGroup, district, upazila,
      role: 'donor', status: 'active', createdAt: new Date()
    };
    await db.collection('users').insertOne(newUser);

    const token = jwt.sign({ email, role: 'donor' }, process.env.JWT_SECRET, { expiresIn: '7d' });
    delete newUser.password;
    res.status(201).json({ token, user: newUser });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const db = await connectDB();
    const { email, password } = req.body;
    const user = await db.collection('users').findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const token = jwt.sign({ email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
    delete user.password;
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get Current User (Prevents redirect on reload!)
router.get('/me', verifyToken, async (req, res) => {
  const db = await connectDB();
  const user = await db.collection('users').findOne({ email: req.user.email }, { projection: { password: 0 } });
  res.json(user);
});

module.exports = router;