const express = require('express');
const router = express.Router();

function getSmartFallback(message = '') {
  const text = message.toLowerCase();
  const isBangla =
    /[\u0980-\u09FF]/.test(message) ||
    /\b(ami|ki|kemon|acho|rokto|dite|parbo|hobe|koto|din|tika|vaccine|bhalo)\b/i.test(text);

  if (/\b(hi|hello|hey|kemon|salam|assalamu)\b/i.test(text)) {
    return isBangla
      ? 'হ্যালো! আমি BloodCare AI। রক্তদানের যোগ্যতা, প্রস্তুতি বা পরবর্তী যত্ন নিয়ে যেকোনো প্রশ্ন করতে পারেন।'
      : 'Hello! I am BloodCare AI. Ask me anything about blood donation eligibility, preparation, or aftercare.';
  }

  if (/\b(rabies|rabix|vaccine|tika|টিকা)\b/i.test(text)) {
    return isBangla
      ? 'কুকুর বা বিড়ালের কামড়ের কারণে র‍্যাবিস টিকা নিলে সাধারণত ১ বছর অপেক্ষা করে রক্ত দিতে হয়; তবে শুধু সুরক্ষার জন্য নিলে ১৪ দিন পরই দেওয়া যায়। নিশ্চিত হতে ডাক্তারের পরামর্শ নিন।'
      : 'If you took the rabies vaccine after an animal bite, you usually need to wait 1 year before donating blood; if taken preventively, 14 days is typically enough. Please consult a doctor to confirm.';
  }

  if (/\b(prepare|before|eat|food|drink|প্রস্তুতি|আগে)\b/i.test(text)) {
    return isBangla
      ? 'রক্তদানের আগে পর্যাপ্ত পানি পান করুন, পুষ্টিকর খাবার খান এবং ভালো ঘুম নিশ্চিত করুন। ব্যক্তিগত পরামর্শের জন্য ডাক্তারের সাথে কথা বলুন।'
      : 'Drink plenty of water, eat an iron-rich meal, and get a good night of sleep before donating blood. Please consult a healthcare professional for personal medical advice.';
  }

  if (/\b(after|aftercare|rest|dizzy|পরে|যত্ন)\b/i.test(text)) {
    return isBangla
      ? 'রক্তদানের পর ১০–১৫ মিনিট বিশ্রাম নিন, বেশি করে তরল খাবার খান এবং ২৪ ঘণ্টা ভারী কাজ এড়িয়ে চলুন। অস্বস্তি লাগলে ডাক্তারের পরামর্শ নিন।'
      : 'Rest for 10–15 minutes after donating, stay hydrated, and avoid heavy lifting for 24 hours. Please consult a doctor if you feel unwell.';
  }

  return isBangla
    ? 'সাধারণত ১৮–৬৫ বছর বয়সী সুস্থ ব্যক্তি (ওজন কমপক্ষে ৫০ কেজি) প্রতি ৩–৪ মাস পরপর রক্ত দিতে পারেন। ব্যক্তিগত স্বাস্থ্য পরামর্শের জন্য অবশ্যই ডাক্তারের সাথে কথা বলুন।'
    : 'Generally, healthy adults aged 18–65 weighing at least 50 kg can donate blood every 3–4 months. Please consult a healthcare professional for personal medical advice.';
}

router.post('/ask', async (req, res) => {
  const { message = '' } = req.body;
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) throw new Error('GEMINI_API_KEY is missing');

    const prompt = `You are BloodCare AI, a helpful Blood Donation Assistant.
Rules:
1. Reply in the SAME language the user used (Bangla for Bangla/Banglish, English for English).
2. Keep the answer complete, natural, and concise (2-3 sentences).
3. If it's a medical/eligibility question, end with a short reminder to consult a doctor.

User: ${message}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(8000),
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
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!response.ok || !reply) {
      throw new Error(data.error?.message || `HTTP ${response.status}`);
    }

    return res.json({ reply });
  } catch (err) {
    console.error('Chatbot Error:', err.message);
    return res.status(200).json({ reply: getSmartFallback(message) });
  }
});

module.exports = router;