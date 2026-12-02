'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHandler } = require('./includes/inbox');

function loadAppState() {
  const file = process.env.APPSTATE_PATH || path.join(__dirname, 'appstate.json');
  let state;
  try { state = JSON.parse(process.env.APPSTATE || fs.readFileSync(file, 'utf8')); }
  catch (_) { throw new Error('Appstate missing or invalid JSON. Set APPSTATE or APPSTATE_PATH.'); }
  if (!Array.isArray(state) || !state.length || state.some(c => !c || typeof c.key !== 'string' || typeof c.value !== 'string')) {
    throw new Error('Appstate must be a non-empty array of {key, value, ...} cookies.');
  }
  if (!['c_user', 'xs'].every(key => state.some(c => c.key === key && c.value))) {
    throw new Error('Appstate must contain c_user and xs cookies.');
  }
  return state;
}

function start() {
  const appState = loadAppState();
  const login = require('sahu-fca');
  login({ appState }, (err, api) => {
    if (err || !api) { console.error('Messenger login failed; check or refresh the appstate.'); process.exitCode = 1; return; }
    api.setOptions({ listenEvents: true, selfListen: false, autoReconnect: true });
    const listen = api.listenMqtt || api.listen;
    if (typeof listen !== 'function') { console.error('FCA listener unavailable.'); process.exitCode = 1; return; }
    const handle = createHandler(api, {
      replyUrl: process.env.REPLY_API_URL,
      apiKey: process.env.REPLY_API_KEY,
      botName: process.env.BOT_NAME || '𝐒𝐇𝐀𝐇𝐀𝐃𝐀𝐓 𝐂𝐇𝐀𝐓 𝐁𝐎𝐓',
      fallback: process.env.AUTO_REPLY || 'আপনার মেসেজ পেয়েছি। ধন্যবাদ!'
    });
    listen.call(api, (error, event) => {
      if (error) { console.error('Messenger listener error. Check connection and session.'); return; }
      handle(event).catch(() => console.error('Inbox reply failed.'));
    });
    console.log('Messenger inbox listener started.');
  }).catch(() => { console.error('Messenger login could not start.'); process.exitCode = 1; });
}
if (require.main === module) {
  try { start(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = { loadAppState, start };
