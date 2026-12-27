const express = require('express');
const router = express.Router();

const MODELS = [
  'gemini-flash-latest',
  'gemini-2.0-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash',
];

router.post('/ask', async (req, res) => {
  try {
    const { message } = req.body;
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is missing');
    }

    const prompt = `You are a helpful Blood Donation Assistant. Answer clearly and briefly about donor eligibility, preparation, donation process, and aftercare. Always end with a brief reminder to consult a healthcare professional for personal medical advice. User question: ${message}`;

    let lastError = '';

    for (const model of MODELS) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      const data = await response.json();
      if (response.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
        return res.json({ reply: data.candidates[0].content.parts[0].text });
      }
      lastError = `${model}: ${data.error?.message || response.status}`;
    }

    throw new Error(lastError);
  } catch (err) {
    console.error('Chatbot Error:', err.message);
    res.status(200).json({
      reply:
        'Generally, healthy adults aged 18–65 weighing at least 50 kg can donate blood every 3–4 months. Drink plenty of water and eat a healthy meal before donating. Please consult a healthcare professional for personal medical advice.',
    });
  }
});

module.exports = router;