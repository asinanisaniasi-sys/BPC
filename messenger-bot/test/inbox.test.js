'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHandler } = require('../includes/inbox');
function setup(opts = {}) {
  const sent = [];
  const api = { getCurrentUserID: () => 'bot', sendMessage: (text, thread, cb, message) => { sent.push({text, thread, message}); cb(null); } };
  return { sent, handle: createHandler(api, opts) };
}
const dm = {type: 'message', isGroup: false, senderID: 'person', threadID: 'person', messageID: '1', body: 'hello'};
test('responds only to new inbox messages, not self, groups or unknown thread type', async () => {
  const {sent, handle} = setup();
  await handle(dm); await handle(dm);
  await handle({...dm, messageID:'2', isGroup:true});
  await handle({...dm, messageID:'3', isGroup:undefined});
  await handle({...dm, messageID:'4', senderID:'bot'});
  assert.equal(sent.length, 1); assert.equal(sent[0].thread, 'person'); assert.equal(sent[0].message, '1');
});
test('uses configured API and never sends appstate', async () => {
  let request;
  const {sent, handle} = setup({replyUrl:'https://example.com/reply', apiKey:'private', fetch: async (url, init) => { request = init; return {ok:true, json:async () => ({reply:'Hello!'})}; }});
  await handle(dm);
  assert.equal(sent[0].text, 'Hello!'); assert.deepEqual(JSON.parse(request.body), {message:'hello',senderId:'person',threadId:'person'});
  assert.equal(request.headers.Authorization, 'Bearer private');
});
test('API failure never sends the fallback or an error to the user', async () => {
  const {sent, handle} = setup({replyUrl:'https://example.com',fetch:async () => ({ok:false})});
  await assert.rejects(handle(dm)); assert.equal(sent.length, 0);
});
test('help works without calling external API', async () => {
  const {sent, handle} = setup({replyUrl:'https://example.com',fetch:async () => { throw Error('unexpected'); }});
  await handle({...dm,body:'/help'}); assert.match(sent[0].text, /help/);
});
