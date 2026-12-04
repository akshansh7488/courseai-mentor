import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {homedir} from 'node:os';
import {mkdirSync} from 'node:fs';
import {startMockOpenAI} from './helpers.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH||require.resolve('playwright',{paths:[process.cwd(),homedir()+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules']}));
test('mobile and desktop chat, plan, quiz and disconnected retry',async t=>{
 const mock=await startMockOpenAI(async b=>{
  const name=b.text.format.name;
  const plan={subject:'Algorithms',goal:'Practice',weeks:4,level:'Beginner'};
  if(name==='understand'){await new Promise(r=>setTimeout(r,180));return {intent:'coding',standalone_question:'Sort an array in JavaScript',programming_language:'javascript',subject:'Algorithms',search_query:'array sorting',plan}}
  if(name==='roadmap')return {title:'Algorithms',summary:'Practice fundamentals',weeks:Array.from({length:4},(_,i)=>({week:i+1,theme:'Algorithms',lessons:[{title:'Ordering',objective:'Order values'}]})),capstone:'Compare methods'};
  if(name==='lesson')return {objective:'Order values',explanation_markdown:'**Order** matters.',worked_example:{problem:'Order 2,1',solution_markdown:'1,2'},exercise:{prompt:'Try 4,2',hints:['Compare'],solution_markdown:'2,4'},quiz:[1,2].map(n=>({question:'Quiz '+n,options:['A','B','C','D'],answer_index:0,explanation:'A is correct.'}))};
  return {kind:'answer',answer_markdown:'JavaScript example\n\n```javascript\nconsole.log([2,1].sort((a,b)=>a-b));\n```',used_excerpts:[],language_used:'javascript',assumptions:[]};
 });t.after(()=>mock.close());
 const server=spawn(process.execPath,['--experimental-sqlite','scripts/dev.mjs'],{env:{...process.env,PORT:'0',DEV_DB:'1',DEV_USER_ID:'learner',OPENAI_API_KEY:'',OPENAI_BASE_URL:mock.url},stdio:['ignore','pipe','pipe']});t.after(()=>server.kill());
 const url=await new Promise((resolve,reject)=>{server.stdout.once('data',s=>resolve(s.toString().trim().split(' ').at(-1)));server.once('exit',()=>reject(Error('Dev server exited')))});
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'});t.after(()=>browser.close());mkdirSync('test-output',{recursive:true});
 for(const [width,height] of [[390,844],[1280,800]]){
  const page=await browser.newPage({viewport:{width,height}});page.setDefaultTimeout(6000);await page.goto(url);
  const input=page.getByRole('textbox',{name:'Question',exact:true});
  await input.fill('Describe lattice interpolation');await input.press('Enter');await page.getByRole('button',{name:'Retry',exact:true}).waitFor();await page.screenshot({path:'test-output/no-model-'+width+'.png'});
  await page.getByText('AI connection',{exact:true}).click();await page.locator('#mentor-key').fill('sk-personaltesting12');await page.locator('#remember-key').check();
  for(const q of ['How do I sort an array?','How about in JavaScript?']){
   await input.fill(q);await input.press('Enter');await page.getByRole('button',{name:'Cancel',exact:true}).waitFor();
   await page.waitForFunction(()=>!document.querySelector('[data-cancel]'));assert.ok(await input.evaluate(el=>el===document.activeElement));
  }
  await page.locator('[data-copy]').first().waitFor();
  const focusable=page.locator('a[href]:visible,button:visible,input:visible,textarea:visible,select:visible,summary:visible,pre[tabindex]:visible');
  await focusable.evaluateAll(nodes=>nodes.forEach((n,i)=>n.dataset.tabProbe=String(i)));
  const visited=new Set();for(let i=0;i<await focusable.count()+4;i++){await page.keyboard.press('Tab');visited.add(await page.evaluate(()=>document.activeElement.dataset.tabProbe))}
  for(const index of await focusable.evaluateAll(nodes=>nodes.filter(n=>!n.disabled).map(n=>n.dataset.tabProbe)))assert.ok(visited.has(index),'Unreachable control '+index);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:'test-output/chat-'+width+'.png'});
  await page.locator('[data-plan]').click();await page.getByRole('button',{name:'Create study plan'}).click();await page.getByText('Open lesson 1',{exact:true}).click();await page.locator('fieldset').first().waitFor();
  await page.locator('fieldset input').first().check();await page.getByText('Check answer',{exact:true}).first().click();await page.getByText('Correct. A is correct.').waitFor();await page.getByText('Mark complete',{exact:true}).click();
  await page.screenshot({path:'test-output/lesson-'+width+'.png'});await page.close();
 }
});
