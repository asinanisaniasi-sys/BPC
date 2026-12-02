'use strict';
const INSTRUCTION = 'তুমি Messenger ইনবক্সের একজন সহায়ক সহকারী। প্রশ্নের ভাষা যাই হোক, সবসময় প্রাঞ্জল বাংলায় উত্তর দাও। যথাসম্ভব সরাসরি ও নির্ভুল উত্তর দাও। কিছু না জানলে বা নিশ্চিত না হলে তা স্পষ্টভাবে বলো।';
function createGemini({ apiKey, model = 'gemini-3.5-flash-lite', fetch: fetchImpl = fetch }) {
  if (!apiKey || !apiKey.trim()) throw new Error('GEMINI_API_KEY সেট করুন।');
  if (!/^[a-zA-Z0-9._-]+$/.test(model)) throw new Error('GEMINI_MODEL সঠিক নয়।');
  return async message => {
    const response = await fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      redirect: 'error', signal: AbortSignal.timeout(30000),
      body: JSON.stringify({systemInstruction: {parts: [{text: INSTRUCTION}]}, contents: [{role: 'user', parts: [{text: message}]}]})
    });
    if (!response.ok) throw new Error(`Gemini request failed (${response.status})`);
    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('').trim();
    if (!text) throw new Error('Gemini returned no text');
    return text.slice(0, 18000);
  };
}
module.exports = { createGemini, INSTRUCTION };
