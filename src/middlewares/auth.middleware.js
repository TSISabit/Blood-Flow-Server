const jwt = require('jsonwebtoken');
const { connectDB } = require('../config/db');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized access' });
  }
  const token = authHeader.split(' ')[1];
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: 'Invalid or expired token' });
    req.user = decoded;
    next();
  });
};

const verifyRoles = (...allowedRoles) => async (req, res, next) => {
  const db = await connectDB();
  const user = await db.collection('users').findOne({ email: req.user.email });
  if (!user || !allowedRoles.includes(user.role)) {
    return res.status(403).json({ message: 'Forbidden access' });
  }
  req.dbUser = user;
  next();
};

module.exports = { verifyToken, verifyRoles };