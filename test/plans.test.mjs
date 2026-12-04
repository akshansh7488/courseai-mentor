import test from 'node:test';
import assert from 'node:assert/strict';
import {startMockOpenAI,callWorker} from './helpers.mjs';
test('study intent, four-week plan and one retry on invalid lesson',async t=>{
 const plan={subject:'Algorithms',goal:'Practice',weeks:4,level:'Beginner'};
 const mock=await startMockOpenAI(b=>{switch(b.text.format.name){
 case 'understand':return {standalone_question:'Teach me algorithms over four weeks',subject:'Algorithms',search_query:'',intent:'study_plan',programming_language:'',plan};
 case 'roadmap':assert.equal(JSON.parse(b.input).hoursPerWeek,3);return {title:'Course',summary:'Overview',capstone:'Build',weeks:Array.from({length:4},(_,i)=>({week:i+1,theme:'Practice',lessons:[{title:'Lesson',objective:'Learn'}]}))};
 default:return {quiz:[{}]};
 }});t.after(()=>mock.close());
 const env={OPENAI_BASE_URL:mock.url},key={Authorization:'Bearer sk-personaltesting12'};
 const post=(path,body)=>callWorker(path,body,env,null,key);
 assert.equal((await(await post('/api/chat',{mode:'auto',courseId:'algorithms',messages:[{role:'user',content:'Teach me algorithms over four weeks'}]})).json()).kind,'plan_offer');
 assert.equal((await(await post('/api/plan',{...plan,hoursPerWeek:3})).json()).weeks.length,4);
 assert.equal((await post('/api/plan/lesson',{plan,lesson:{title:'Lesson'}})).status,502);assert.equal(mock.calls.length,4);
});
