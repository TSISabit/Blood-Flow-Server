const express = require('express');
const { ObjectId } = require('mongodb');
const { connectDB } = require('../../config/db');
const { verifyToken, verifyRoles } = require('../../middlewares/auth.middleware');

const router = express.Router();

// Public Donor Search
router.get('/search', async (req, res) => {
  const db = await connectDB();
  const { bloodGroup, district, upazila } = req.query;
  const query = { role: 'donor', status: 'active' };
  if (bloodGroup) query.bloodGroup = bloodGroup;
  if (district) query.district = district;
  if (upazila) query.upazila = upazila;
  const donors = await db.collection('users').find(query, { projection: { password: 0 } }).toArray();
  res.json(donors);
});

// Update Own Profile (Email cannot be edited)
router.patch('/profile', verifyToken, async (req, res) => {
  const db = await connectDB();
  const { name, avatar, bloodGroup, district, upazila } = req.body;
  await db.collection('users').updateOne(
    { email: req.user.email },
    { $set: { name, avatar, bloodGroup, district, upazila } }
  );
  const updated = await db.collection('users').findOne({ email: req.user.email }, { projection: { password: 0 } });
  res.json(updated);
});

// Admin: Get All Users with filter & pagination
router.get('/', verifyToken, verifyRoles('admin'), async (req, res) => {
  const db = await connectDB();
  const { status, page = 1, limit = 10 } = req.query;
  const query = status && status !== 'all' ? { status } : {};
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const users = await db.collection('users').find(query, { projection: { password: 0 } }).skip(skip).limit(parseInt(limit)).toArray();
  const total = await db.collection('users').countDocuments(query);
  res.json({ users, total });
});

// Admin: Update Status (active/blocked) or Role (donor/volunteer/admin)
router.patch('/:id', verifyToken, verifyRoles('admin'), async (req, res) => {
  const db = await connectDB();
  const { status, role } = req.body;
  const updateDoc = {};
  if (status) updateDoc.status = status;
  if (role) updateDoc.role = role;
  const result = await db.collection('users').updateOne({ _id: new ObjectId(req.params.id) }, { $set: updateDoc });
  res.json(result);
});

module.exports = router;