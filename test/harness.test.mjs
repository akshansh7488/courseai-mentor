import test from 'node:test';
import assert from 'node:assert/strict';
import {createDB} from '../scripts/d1-sqlite.mjs';
import {callWorker} from './helpers.mjs';
test('create and read a course through migrated D1',async()=>{
 const env={DB:createDB()};
 const c=await(await callWorker('/api/courses',{title:'Lab'},env,'u')).json();
 assert.equal((await(await callWorker('/api/courses/'+c.id,null,env,'u')).json()).title,'Lab');
});
import {startMockOpenAI} from './helpers.mjs';
test('owner quota fails closed, personal calls bypass it',async t=>{
 const mock=await startMockOpenAI(()=>({title:'Test',sections:[]}));t.after(()=>mock.close());
 const env={OPENAI_API_KEY:'private-owner',OPENAI_BASE_URL:mock.url,AI_DAILY_LIMIT:2,DB:createDB()};
 const ask=(user,headers)=>callWorker('/api/classroom',{topic:'Circuits',task:'chat',level:'Beginner',weeks:'2'},env,user,headers);
 assert.equal((await ask()).status,503);assert.equal(mock.calls.length,0);
 for(const status of [200,200,429])assert.equal((await ask('u')).status,status);
 assert.equal((await ask(null,{Authorization:'Bearer sk-personaltesting12'})).status,200);
});
