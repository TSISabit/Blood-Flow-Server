const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const router = express.Router();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/ask', async (req, res) => {
  try {
    const { message } = req.body;
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const prompt = `You are a helpful Blood Donation Assistant. Answer questions clearly and briefly about donor eligibility, preparation, donation process, and aftercare. Always end with a brief reminder to consult a healthcare professional for personal medical advice. User question: ${message}`;
    const result = await model.generateContent(prompt);
    res.json({ reply: result.response.text() });
  } catch (err) {
    console.error('Chatbot Error:', err.message);
    res.status(200).json({
      reply:
        'Generally, healthy adults aged 18–65 weighing at least 50 kg can donate blood every 3–4 months. Drink plenty of water and eat a healthy meal before donating. Please consult a healthcare professional for personal medical advice.',
    });
  }
});

module.exports = router;