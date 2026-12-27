const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const router = express.Router();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/ask', async (req, res) => {
  try {
    const { message } = req.body;
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `You are a helpful Blood Donation Assistant. Answer questions clearly about donor eligibility, preparation, donation process, and aftercare. Always end with a brief reminder to consult a healthcare professional for personal medical advice. User question: ${message}`;
    const result = await model.generateContent(prompt);
    res.json({ reply: result.response.text() });
  } catch (err) {
    res.status(500).json({ reply: 'Sorry, I am unable to respond right now. Please consult a doctor for medical advice.' });
  }
});

module.exports = router;