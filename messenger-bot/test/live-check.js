'use strict';
// All third-party output is suppressed by the workflow. Only fixed status text is saved.
const fs = require('node:fs');
const { createGemini } = require('../includes/gemini');
const { loadAppState } = require('../inbox');
const results = [];
let finished = false;
function finish() {
  if (finished) return;
  finished = true;
  fs.writeFileSync('live-check-result.txt', results.join('\n') + '\n');
  fs.writeFileSync('live-check-status.txt', results.length === 2 && results.every(x => x.endsWith('OK')) ? 'PASS\n' : 'FAIL\n');
  process.exit(0);
}
setTimeout(() => { results.push('Live check timed out.'); finish(); }, 90000);
(async () => {
  try {
    const generate = createGemini({ apiKey: process.env.GEMINI_API_KEY });
    await generate('একটি ছোট বাংলা অভিবাদন লিখুন।');
    results.push('Gemini API: OK');
  } catch (_) { results.push('Gemini API: FAILED (check key, model availability and quota).'); }
  try {
    const appState = loadAppState();
    const login = require('sahu-fca');
    const api = await login({ appState });
    if (!api || typeof api.getCurrentUserID !== 'function' || !api.getCurrentUserID()) throw new Error('No account');
    results.push('Messenger login: OK');
  } catch (_) { results.push('Messenger login: FAILED (check appstate and account).'); }
  finish();
})();
