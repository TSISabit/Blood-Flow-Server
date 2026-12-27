const express = require('express');
const router = express.Router();

const MODELS = [
  { name: 'gemini-2.5-flash-lite', disableThinking: true },
  { name: 'gemini-2.0-flash', disableThinking: false },
  { name: 'gemini-flash-latest', disableThinking: true },
];

router.post('/ask', async (req, res) => {
  try {
    const { message } = req.body;
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is missing');
    }

    const prompt = `You are BloodCare AI, a helpful Blood Donation Assistant.
Rules:
1. Reply in the SAME language the user used (Bangla for Bangla/Banglish, English for English).
2. Keep the answer complete, clear, and concise (2-3 sentences).
3. End with a short reminder to consult a doctor for personal medical advice.

User question: ${message}`;

    let lastError = '';

    for (const model of MODELS) {
      const generationConfig = {
        maxOutputTokens: 800,
        temperature: 0.6,
      };

      if (model.disableThinking) {
        generationConfig.thinkingConfig = { thinkingBudget: 0 };
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model.name}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig,
          }),
        }
      );

      const data = await response.json();
      if (response.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
        return res.json({ reply: data.candidates[0].content.parts[0].text });
      }
      lastError = `${model.name}: ${data.error?.message || response.status}`;
    }

    throw new Error(lastError);
  } catch (err) {
    console.error('Chatbot Error:', err.message);
    res.status(200).json({
      reply:
        'সাধারণত ১৮–৬৫ বছর বয়সী সুস্থ ব্যক্তি (ওজন কমপক্ষে ৫০ কেজি) প্রতি ৩–৪ মাস পরপর রক্ত দিতে পারেন। ব্যক্তিগত স্বাস্থ্য পরামর্শের জন্য অবশ্যই ডাক্তারের সাথে কথা বলুন।',
    });
  }
});

module.exports = router;