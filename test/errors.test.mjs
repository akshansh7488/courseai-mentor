import test from 'node:test';
import assert from 'node:assert/strict';
import {markdown} from '../public/markdown.js';
import {callWorker,startMockOpenAI} from './helpers.mjs';
import {createDB} from '../scripts/d1-sqlite.mjs';
test('Markdown escapes prose and fenced HTML and restricts links',()=>{
 const html=markdown('<script>alert(1)</script> [bad](javascript:alert)\n\n```html\n<img onerror=a>\n```');
 assert.doesNotMatch(html,/<script|<img|href="javascript/);assert.match(html,/data-copy/);
});
test('provider errors are sanitized and refundable',async t=>{
 let reply;const mock=await startMockOpenAI(()=>reply);t.after(()=>mock.close());
 const env={DB:createDB(),OPENAI_API_KEY:'sk-secretneverexpose',OPENAI_BASE_URL:mock.url,AI_DAILY_LIMIT:3,AI_TIMEOUT_MS:100};
 const body={task:'chat',topic:'Testing',level:'Beginner',weeks:'2'};
 for(const [status,code,personal,provider] of [[503,'service_unavailable',false,{status:401,error:{}}],[504,'ai_timeout',false,{hang:true}],[502,'upstream',false,{status:500,error:{}}],[401,'invalid_key',true,{status:401,error:{}}],[402,'billing',true,{status:429,error:{code:'insufficient_quota'}}],[429,'rate_limited',true,{status:429,error:{}}]]){
  reply=provider;const r=await callWorker('/api/classroom',body,env,'u',personal?{Authorization:'Bearer sk-personaltesting12'}:{});assert.equal(r.status,status);const data=await r.json();assert.equal(data.code,code);assert.doesNotMatch(JSON.stringify(data),/sk-/);
 }
 assert.equal((await(await callWorker('/api/session',null,env,'u')).json()).ai.remaining,3);
});
