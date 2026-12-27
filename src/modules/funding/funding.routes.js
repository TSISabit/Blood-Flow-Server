const express = require('express');
const SSLCommerzPayment = require('sslcommerz-lts');
const { connectDB } = require('../../config/db');
const { verifyToken } = require('../../middlewares/auth.middleware');

const router = express.Router();

// Get all paid fundings
router.get('/', verifyToken, async (req, res) => {
  const db = await connectDB();
  const fundings = await db.collection('fundings').find({ status: 'paid' }).sort({ createdAt: -1 }).toArray();
  res.json(fundings);
});

// Initiate SSLCommerz Payment
router.post('/init', verifyToken, async (req, res) => {
  const db = await connectDB();
  const { amount, name, email } = req.body;
  const tran_id = `BLOOD_${Date.now()}`;

  const data = {
    total_amount: Number(amount),
    currency: 'BDT',
    tran_id,
    success_url: `${process.env.SERVER_URL}/api/funding/success/${tran_id}`,
    fail_url: `${process.env.SERVER_URL}/api/funding/fail/${tran_id}`,
    cancel_url: `${process.env.SERVER_URL}/api/funding/fail/${tran_id}`,
    ipn_url: `${process.env.SERVER_URL}/api/funding/ipn`,
    shipping_method: 'No',
    product_name: 'Blood Donation Organization Fund',
    product_category: 'Donation',
    product_profile: 'non-physical-goods',
    cus_name: name,
    cus_email: email,
    cus_add1: 'Dhaka',
    cus_city: 'Dhaka',
    cus_country: 'Bangladesh',
    cus_phone: '01700000000',
  };

  await db.collection('fundings').insertOne({
    tran_id, name, email, amount: Number(amount), status: 'pending', createdAt: new Date()
  });

  const sslcz = new SSLCommerzPayment(process.env.STORE_ID, process.env.STORE_PASS, process.env.IS_LIVE === 'true');
  const apiResponse = await sslcz.init(data);
  res.json({ url: apiResponse.GatewayPageURL });
});

router.post('/success/:tranId', async (req, res) => {
  const db = await connectDB();
  await db.collection('fundings').updateOne({ tran_id: req.params.tranId }, { $set: { status: 'paid' } });
  res.redirect(`${process.env.CLIENT_URL}/funding?status=success`);
});

router.post('/fail/:tranId', async (req, res) => {
  const db = await connectDB();
  await db.collection('fundings').deleteOne({ tran_id: req.params.tranId });
  res.redirect(`${process.env.CLIENT_URL}/funding?status=failed`);
});

module.exports = router;