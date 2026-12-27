const express = require('express');
const router = express.Router();

// Fastest active Gemini models
const MODELS = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'];

router.post('/ask', async (req, res) => {
  try {
    const { message } = req.body;
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is missing');
    }

    const prompt = `You are BloodCare AI, a friendly Blood Donation Assistant.
Rules:
1. Reply in the SAME language the user used (Bangla for Bangla/Banglish, English for English).
2. Keep the answer complete, natural, and concise (2-3 sentences).
3. If it's a medical/eligibility question, end with a short reminder to consult a doctor.

User: ${message}`;

    let lastError = '';

    for (const model of MODELS) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(10000),
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              maxOutputTokens: 500,
              temperature: 0.6,
            },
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
        'সাধারণত ১৮–৬৫ বছর বয়সী সুস্থ ব্যক্তি (ওজন কমপক্ষে ৫০ কেজি) প্রতি ৩–৪ মাস পরপর রক্ত দিতে পারেন। ব্যক্তিগত স্বাস্থ্য পরামর্শের জন্য অবশ্যই ডাক্তারের সাথে কথা বলুন।',
    });
  }
});

module.exports = router;