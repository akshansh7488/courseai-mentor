import {modelRequest,mentorControls,restoreKey} from './mentor.js';
const escapeText=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const getPlans=()=>JSON.parse(localStorage.courseaiPlans||'[]');
export function storePlan(plan){
 const plans=getPlans(), index=plans.findIndex(p=>p.id===plan.id);
 if(index<0)plans.unshift(plan);else plans[index]=plan;
 localStorage.courseaiPlans=JSON.stringify(plans);
}
export function planForm(plan={}){
 return '<form class="study-plan form panel pad"><h3>Make a study plan from this chat</h3>'+['subject','goal','level','hoursPerWeek','weeks'].map((key,i)=>{
 const label=['Subject','Goal','Starting level','Hours per week','Weeks'][i],value=plan[key]||['','','Beginner',3,4][i];
 return '<label>'+label+'<input required name="'+key+'" value="'+escapeText(value)+'" '+(i>=3?'type="number" min="1" max="'+(i===3?40:12)+'"':'')+'></label>'}).join('')+'<button class="button primary">Create study plan</button><p role="status"></p></form>';
}
export async function submitPlan(form,context){
 const fields=Object.fromEntries(new FormData(form)),status=form.querySelector('[role=status]'),button=form.querySelector('button');button.disabled=true;
 try{
  status.textContent='Creating roadmap…';
  const plan=await modelRequest('/api/plan',{...fields,context:context.slice(-4000),requireModel:true});
  Object.assign(plan,{id:crypto.randomUUID(),subject:fields.subject,done:[],cache:{}});storePlan(plan);
  form.innerHTML='<h3>'+escapeText(plan.title)+'</h3><p>'+escapeText(plan.summary)+'</p><a class="button" href="/planner.html?plan='+plan.id+'&lesson=1">Open lesson 1</a>';
 }catch(e){status.textContent=e.message;button.disabled=false}
}
export function modernPlan(plan,element,requested){
 const lessons=plan.weeks.flatMap(w=>w.lessons);
 element.innerHTML='<div class="panel pad stack"><h2>'+escapeText(plan.title)+'</h2><p>'+escapeText(plan.summary)+'</p><p data-progress></p>'+mentorControls+'</div>';
 restoreKey();let index=0;
 for(const w of plan.weeks){
  const section=document.createElement('section');section.className='panel pad stack';section.innerHTML='<h3>Week '+w.week+' · '+escapeText(w.theme)+'</h3>';
  for(const lesson of w.lessons){const i=index++,article=document.createElement('article');article.innerHTML='<strong>'+escapeText(lesson.title)+'</strong><p>'+escapeText(lesson.objective)+'</p><button class="button">Open lesson</button><div class="stack"></div>';section.append(article);
   const button=article.querySelector('button'),view=article.querySelector('div');
   button.onclick=async()=>{
    button.disabled=true;view.textContent='Preparing lesson…';
    try{
     plan.cache??={};const data=plan.cache[i]??await modelRequest('/api/plan/lesson',{plan:{title:plan.title,weeks:plan.weeks,capstone:plan.capstone},lesson:lessons[i]});
     plan.cache[i]=data;storePlan(plan);
     view.innerHTML='<h3>'+escapeText(data.objective)+'</h3><div class="md">'+renderLesson(data.explanation_markdown)+'</div><h3>Worked example</h3>'+renderLesson(data.worked_example.problem)+renderLesson(data.worked_example.solution_markdown)+'<h3>Exercise</h3>'+renderLesson(data.exercise.prompt)+'<details><summary>Hints</summary>'+data.exercise.hints.map(renderLesson).join('')+'</details><details><summary>Solution</summary>'+renderLesson(data.exercise.solution_markdown)+'</details>';
     data.quiz.forEach((q,n)=>{const group=document.createElement('fieldset');group.innerHTML='<legend>'+escapeText(q.question)+'</legend>'+q.options.map((o,j)=>'<label><input type="radio" name="quiz-'+i+'-'+n+'" value="'+j+'">'+escapeText(o)+'</label>').join('')+'<button class="button">Check answer</button><p role="status"></p>';group.querySelector('button').onclick=()=>{const checked=group.querySelector(':checked');group.querySelector('p').textContent=checked?((Number(checked.value)===q.answer_index?'Correct. ':'Review this. ')+q.explanation):'Choose an answer.'};view.append(group)});
     const complete=document.createElement('button');complete.className='button';complete.textContent=plan.done.includes(i)?'Mark incomplete':'Mark complete';complete.onclick=()=>{plan.done=plan.done.includes(i)?plan.done.filter(x=>x!==i):[...plan.done,i];storePlan(plan);progress();complete.textContent=plan.done.includes(i)?'Mark incomplete':'Mark complete'};view.append(complete);
    }catch(e){view.textContent=e.message}finally{button.disabled=false}
   };
   if(i===requested-1)queueMicrotask(()=>button.click());
  }element.append(section);
 }
 const cap=document.createElement('article');cap.className='panel pad';cap.textContent='Capstone · '+plan.capstone;element.append(cap);
 function progress(){element.querySelector('[data-progress]').textContent=plan.done.length+' of '+lessons.length+' completed'}progress();
}
import {markdown as renderLesson} from './markdown.js';
