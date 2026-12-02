'use strict';

function createHandler(api, options = {}) {
  const seen = new Map();
  const queues = new Map();
  const now = options.now || Date.now;
  async function reply(event) {
    let text = options.fallback || 'আপনার মেসেজ পেয়েছি। ধন্যবাদ!';
    const body = event.body.trim();
    if (/^\/?(help|menu)$/i.test(body)) {
      text = `╭─── ${options.botName || 'CHAT BOT'} ───╮\n│ ইনবক্সে মেসেজ পাঠান।\n│ help — এই মেনু\n╰────────────────╯`;
    } else if (options.replyUrl) {
      const url = new URL(options.replyUrl);
      if (url.protocol !== 'https:') throw new Error('Reply API must use HTTPS');
      const headers = { 'Content-Type': 'application/json' };
      if (options.apiKey) headers.Authorization = `Bearer ${options.apiKey}`;
      const response = await (options.fetch || fetch)(url, {
        method: 'POST', headers, redirect: 'error', signal: AbortSignal.timeout(15000),
        body: JSON.stringify({ message: body, senderId: String(event.senderID), threadId: String(event.threadID) })
      });
      if (!response.ok) throw new Error('Reply API error');
      const data = await response.json();
      if (typeof data.reply !== 'string' || !data.reply.trim()) throw new Error('Reply API returned no reply');
      text = data.reply.trim().slice(0, 2000);
    }
    await new Promise((resolve, reject) => api.sendMessage(text, event.threadID, err => err ? reject(err) : resolve(), event.messageID));
  }
  return async event => {
    if (!event || !['message', 'message_reply'].includes(event.type) || event.isGroup !== false || !event.senderID || !event.threadID || !event.messageID || typeof event.body !== 'string' || !event.body.trim() || String(event.senderID) === String(api.getCurrentUserID())) return;
    const time = now();
    for (const [id, timestamp] of seen) if (time - timestamp > 300000) seen.delete(id);
    const key = `${event.threadID}:${event.messageID}`;
    if (seen.has(key)) return;
    seen.set(key, time);
    if (seen.size > 5000) seen.delete(seen.keys().next().value);
    const thread = String(event.threadID);
    const previous = queues.get(thread) || Promise.resolve();
    const current = previous.catch(() => {}).then(() => reply(event));
    queues.set(thread, current);
    try { await current; } finally { if (queues.get(thread) === current) queues.delete(thread); }
  };
}
module.exports = { createHandler };
