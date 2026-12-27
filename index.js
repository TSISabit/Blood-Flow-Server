// index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors({ origin: [process.env.CLIENT_URL, 'http://localhost:3000'], credentials: true }));
app.use(express.json());

app.get('/', (req, res) => res.send('Blood Donation Server is running 🩸'));

app.use('/api/auth', require('./src/modules/auth/auth.routes'));
app.use('/api/users', require('./src/modules/users/user.routes'));
app.use('/api/donations', require('./src/modules/donations/donation.routes'));
app.use('/api/funding', require('./src/modules/funding/funding.routes'));
app.use('/api/chatbot', require('./src/modules/chatbot/chatbot.routes'));

const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}
module.exports = app;