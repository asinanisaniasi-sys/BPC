'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHandler } = require('../includes/inbox');
const { createGemini, INSTRUCTION } = require('../includes/gemini');
const dm = {type:'message', isGroup:false, senderID:'person', threadID:'person', messageID:'1', body:'What is the moon?'};
function setup(generate) {
  const sent = [];
  const api = {getCurrentUserID: () => 'bot', sendMessage: (text, thread, cb, message) => {sent.push({text, thread, message}); cb(null);}};
  return {sent, handle:createHandler(api, {generate})};
}
test('only responds once to inbox messages and ignores groups and self', async () => {
  const {sent, handle} = setup(async () => 'চাঁদ পৃথিবীর উপগ্রহ।');
  await handle(dm); await handle(dm);
  await handle({...dm,messageID:'2',isGroup:true});
  await handle({...dm,messageID:'3',isGroup:undefined});
  await handle({...dm,messageID:'4',senderID:'bot'});
  assert.deepEqual(sent, [{text:'চাঁদ পৃথিবীর উপগ্রহ।',thread:'person',message:'1'}]);
});
test('sends every message including help to Gemini with Bengali instruction', async () => {
  let request;
  const generate = createGemini({apiKey:'test-secret',fetch:async (url, init) => {request={url,init}; return {ok:true,json:async () => ({candidates:[{content:{parts:[{text:'বাংলা উত্তর'}]}}]})};}});
  const {sent,handle} = setup(generate); await handle({...dm,body:'help'});
  assert.equal(sent[0].text,'বাংলা উত্তর');
  assert.equal(request.url, 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent');
  assert.ok(!request.url.includes('test-secret'));
  assert.equal(request.init.headers['x-goog-api-key'],'test-secret');
  const body=JSON.parse(request.init.body);
  assert.equal(body.systemInstruction.parts[0].text, INSTRUCTION);
  assert.equal(body.contents[0].parts[0].text,'help');
  assert.ok(!request.init.body.includes('person'));
});
test('API errors and blocked responses get a Bengali error', async () => {
  for (const response of [{ok:false,status:429},{ok:true,json:async () => ({promptFeedback:{blockReason:'SAFETY'}})}]) {
    const generate=createGemini({apiKey:'secret',fetch:async () => response});
    const {sent,handle}=setup(generate); await handle(dm);
    assert.match(sent[0].text,/দুঃখিত/); assert.ok(!sent[0].text.includes('secret'));
  }
});
test('requires a key and validates the model', () => {
  assert.throws(() => createGemini({apiKey:''}));
  assert.throws(() => createGemini({apiKey:'key',model:'../../example'}));
});
test('replies to messages in one thread in order', async () => {
  let release; const first = new Promise(resolve => {release=resolve;});
  const {sent,handle}=setup(async body => body === 'one' ? first : 'দুই');
  const a=handle({...dm,body:'one'}); const b=handle({...dm,messageID:'2',body:'two'});
  release('এক'); await Promise.all([a,b]);
  assert.deepEqual(sent.map(item => item.text), ['এক','দুই']);
});

test('allows an explicitly configured model', async () => {
  let url;
  const generate = createGemini({apiKey:'key', model:'custom-model', fetch:async (endpoint) => {
    url = endpoint; return {ok:true,json:async () => ({candidates:[{content:{parts:[{text:'উত্তর'}]}}]})};
  }});
  await generate('প্রশ্ন');
  assert.match(url, /models\/custom-model:generateContent$/);
});
