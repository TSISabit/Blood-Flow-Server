const express = require('express');
const router = express.Router();

// Fastest models first for low latency
const MODELS = [
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
  'gemini-flash-latest',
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
1. Language: Reply in the SAME language the user used. If the user writes in Bangla, reply in Bangla. If they write in Banglish (Bangla using English letters), reply in clear Bangla. If they write in English, reply in English.
2. Brevity: Keep your answer short, clear, and direct (maximum 2-3 sentences).
3. Topics: Focus on blood donor eligibility, preparation, donation process, and aftercare.
4. Disclaimer: End with a very short reminder (in the same language) to consult a doctor for personal medical advice.

User question: ${message}`;

    let lastError = '';

    for (const model of MODELS) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              maxOutputTokens: 220,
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
        'সাধারণত ১৮–৬৫ বছর বয়সী সুস্থ ব্যক্তি (ওজন কমপক্ষে ৫০ কেজি) প্রতি ৩–৪ মাস পরপর রক্ত দিতে পারেন। ব্যক্তিগত স্বাস্থ্য পরামর্শের জন্য অবশ্যই ডাক্তারের সাথে কথা বলুন। (Healthy adults aged 18–65 weighing 50kg+ can donate every 3–4 months. Consult a doctor for medical advice.)',
    });
  }
});

module.exports = router;