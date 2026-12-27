const express = require('express');
const { ObjectId } = require('mongodb');
const { connectDB } = require('../../config/db');
const { verifyToken, verifyRoles } = require('../../middlewares/auth.middleware');

const router = express.Router();

// Public: All Pending Requests
router.get('/public', async (req, res) => {
  const db = await connectDB();
  const requests = await db.collection('donations').find({ status: 'pending' }).sort({ createdAt: -1 }).toArray();
  res.json(requests);
});

// Create Donation Request (Blocked users forbidden)
router.post('/', verifyToken, async (req, res) => {
  const db = await connectDB();
  const user = await db.collection('users').findOne({ email: req.user.email });
  if (user.status === 'blocked') {
    return res.status(403).json({ message: 'Blocked users cannot create donation requests' });
  }
  const newReq = {
    ...req.body,
    requesterName: user.name,
    requesterEmail: user.email,
    status: 'pending',
    createdAt: new Date()
  };
  const result = await db.collection('donations').insertOne(newReq);
  res.status(201).json(result);
});

// My Donation Requests (Supports limit=3 for Home, pagination & status filter)
router.get('/my-requests', verifyToken, async (req, res) => {
  const db = await connectDB();
  const { status, page = 1, limit = 10 } = req.query;
  const query = { requesterEmail: req.user.email };
  if (status && status !== 'all') query.status = status;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const requests = await db.collection('donations').find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)).toArray();
  const total = await db.collection('donations').countDocuments(query);
  res.json({ requests, total });
});

// Admin & Volunteer: All Donation Requests
router.get('/all', verifyToken, verifyRoles('admin', 'volunteer'), async (req, res) => {
  const db = await connectDB();
  const { status, page = 1, limit = 10 } = req.query;
  const query = status && status !== 'all' ? { status } : {};
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const requests = await db.collection('donations').find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)).toArray();
  const total = await db.collection('donations').countDocuments(query);
  res.json({ requests, total });
});

// Stats for Admin/Volunteer Dashboard
router.get('/stats', verifyToken, verifyRoles('admin', 'volunteer'), async (req, res) => {
  const db = await connectDB();
  const totalUsers = await db.collection('users').countDocuments({ role: 'donor' });
  const totalRequests = await db.collection('donations').countDocuments();
  const funds = await db.collection('fundings').aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]).toArray();
  res.json({ totalUsers, totalRequests, totalFunding: funds[0]?.total || 0 });
});

// Single Request Details (Private)
router.get('/:id', verifyToken, async (req, res) => {
  const db = await connectDB();
  const request = await db.collection('donations').findOne({ _id: new ObjectId(req.params.id) });
  res.json(request);
});

// Donate Action (pending -> inprogress)
router.patch('/:id/donate', verifyToken, async (req, res) => {
  const db = await connectDB();
  const { donorName, donorEmail } = req.body;
  const result = await db.collection('donations').updateOne(
    { _id: new ObjectId(req.params.id), status: 'pending' },
    { $set: { status: 'inprogress', donorName, donorEmail } }
  );
  res.json(result);
});

// Update Status (done / canceled) - Donor (own), Admin, Volunteer
router.patch('/:id/status', verifyToken, async (req, res) => {
  const db = await connectDB();
  const { status } = req.body;
  const result = await db.collection('donations').updateOne(
    { _id: new ObjectId(req.params.id) },
    { $set: { status } }
  );
  res.json(result);
});

// Edit Request (Donor own or Admin only)
router.put('/:id', verifyToken, async (req, res) => {
  const db = await connectDB();
  const { _id, ...updateData } = req.body;
  const result = await db.collection('donations').updateOne({ _id: new ObjectId(req.params.id) }, { $set: updateData });
  res.json(result);
});

// Delete Request (Donor own or Admin only)
router.delete('/:id', verifyToken, async (req, res) => {
  const db = await connectDB();
  const result = await db.collection('donations').deleteOne({ _id: new ObjectId(req.params.id) });
  res.json(result);
});

module.exports = router;