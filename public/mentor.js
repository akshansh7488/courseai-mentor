let key='', nativeSession;
let hosted=false;
export function configureMentor(session){hosted=Boolean(session.user&&session.model)}
export const mentorControls='<label>Answer mode <select name="mode" class="field-select"><option value="auto">Course + general tutor</option><option value="general">General AI tutor</option><option value="course">Course sources only</option></select></label><details><summary>AI connection</summary><label>OpenAI API key <input id="mentor-key" type="password" autocomplete="off" placeholder="sk-…"></label><small>Kept in page memory and sent through CourseAI to OpenAI for tutoring. Your key pays for usage.</small></details>';
document.addEventListener('input',event=>{if(event.target.id==='mentor-key')key=event.target.value.trim()});
export function restoreKey(){const input=document.getElementById('mentor-key');if(input)input.value=key}
async function tutor(question,history){
  const context=history.slice(-4).map(a=>a.question+'\n'+a.answer).join('\n').slice(-13000);
  if(key||hosted){
    const headers={'Content-Type':'application/json'};if(key)headers.Authorization='Bearer '+key;
    const r=await fetch('/api/classroom',{method:'POST',headers,body:JSON.stringify({topic:question,task:'chat',level:'Adapt to the question',weeks:'Self-paced',goal:'Answer directly',context})});
    const v=await r.json();if(!r.ok)throw Error(v.error);
    return v.sections.map(x=>x.heading+'\n'+x.content).join('\n\n');
  }
  if(globalThis.LanguageModel && await LanguageModel.availability()==='available'){
    nativeSession??=await LanguageModel.create();
    return nativeSession.prompt('Answer this engineering or coding question directly. Include a worked example when helpful. Previous conversation:\n'+context+'\nQuestion: '+question);
  }
  return null;
}
export async function askMentor(question,mode,history,courseAsk){
  let course;
  if(mode!=='general'){
    course=await courseAsk(question,mode==='course');
    if(mode==='course'||course.refs?.length)return course;
  }
  const answer=await tutor(question,history);
  if(answer)return {status:'answered',mode:'general',answer,refs:[]};
  if(course?.status==='answered')return course;
  try{
    const response=await fetch('/api/technical-reference',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question})});
    const v=await response.json();
    if(v.match){
      const plain=text=>text.replace(/<[^>]*>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;|&#x27;/g,"'").replace(/&amp;/g,'&');
      return {status:'answered',answer:'Related community answer: '+plain(v.title)+'\n\n'+plain(v.html.replace(/<\/(?:p|pre|li)>/gi,'\n')).trim(),refs:[],external:{title:plain(v.author)+' · '+v.license,url:v.url}};
    }
  }catch{}
  return {status:'connection',answer:'General AI needs a connection on this device. Open AI connection below, enter your OpenAI API key, and retry this question.',refs:[]};
}
