import test from 'node:test';
import assert from 'node:assert/strict';
import {callWorker,startMockOpenAI} from './helpers.mjs';
import {createDB} from '../scripts/d1-sqlite.mjs';
export function interpretation(q){return {standalone_question:q,intent:'concept',subject:'Study',programming_language:'',search_query:q,plan:{subject:'Algorithms',goal:'Practice',weeks:4,level:'Beginner'}}}
const result={kind:'answer',answer_markdown:'An explanation',used_excerpts:[],language_used:'javascript',assumptions:[]};
test('context, grounding, validated citations, novel topics and uploaded notes',async t=>{
 let resolved,indices=[];
 const mock=await startMockOpenAI(b=>b.text.format.name==='understand'?interpretation(resolved):{...result,used_excerpts:indices});t.after(()=>mock.close());
 const env={DB:createDB(),OPENAI_BASE_URL:mock.url,OPENAI_API_KEY:'test'};
 async function ask(q,courseId='algorithms',previous=[]){
  const r=await callWorker('/api/chat',{mode:'auto',courseId,messages:[...previous,{role:'user',content:q}]},env,'student');
  assert.equal(r.status,200);return r.json();
 }
 resolved='How to sort an array in JavaScript?';
 let a=await ask('How about in JavaScript?',undefined,[{role:'user',content:'How do I sort an array?'}]);
 assert.match(mock.calls[0].input,/sort an array/);assert.match(mock.calls[1].input,/sort an array in JavaScript/);assert.equal(a.language,'javascript');
 for(const q of ['Explain sorting algorithms','How do I use pandas to group rows?','A 12 V supply drives a 4.7 kΩ resistor, what current?']){resolved=q;a=await ask(q);assert.equal(a.grounding,'general');assert.deepEqual(a.citations,[])}
 indices=[0,99,0];resolved='Why does binary search need sorted input?';a=await ask(resolved);assert.equal(a.citations.length,1);assert.equal(a.grounding,'course');
 const course=await(await callWorker('/api/courses',{title:'Field lab'},env,'student')).json();
 const source=await(await callWorker('/api/courses/'+course.id+'/sources',{title:'Observation',kind:'notes',passages:[{page:1,text:'Calibration uses reference masses.'}]},env,'student')).json();
 resolved='Calibration reference masses';a=await ask(resolved,course.id);assert.equal(a.citations[0].id,source.id);
});
