let key=sessionStorage.getItem('courseaiTabKey')||'';
export function configureMentor(){}
export function modelHeaders(){return {'Content-Type':'application/json',...(key?{Authorization:'Bearer '+key}:{})}}
export const mentorControls='<label>Answer mode <select name="mode"><option value="auto">Automatic</option><option value="course">Course only</option><option value="general">General tutor</option></select></label><details><summary>AI connection</summary><label>Personal OpenAI key <input type="password" id="mentor-key" autocomplete="off"></label><label><input type="checkbox" id="remember-key"> Keep for this tab</label></details>';
export function restoreKey(){document.querySelector('#mentor-key').value=key;document.querySelector('#remember-key').checked=!!sessionStorage.courseaiTabKey}
document.addEventListener('input',e=>{
 if(!['mentor-key','remember-key'].includes(e.target.id))return;
 key=document.querySelector('#mentor-key').value.trim();
 if(document.querySelector('#remember-key').checked)sessionStorage.courseaiTabKey=key;else sessionStorage.removeItem('courseaiTabKey');
});
export async function modelRequest(path,body,signal){
 const r=await fetch(path,{method:'POST',headers:modelHeaders(),body:JSON.stringify(body),signal});
 const data=await r.json();if(!r.ok)throw Object.assign(new Error(data.error),{code:data.code});return data;
}
export async function askMentor(question,mode,history,courseId,signal){
 const messages=history.filter(a=>a.answer&&!a.error).flatMap(a=>[{role:'user',content:a.question},{role:'assistant',content:a.answer.slice(0,1500)}]).slice(-10);
 messages.push({role:'user',content:question});
 try{const result=await modelRequest('/api/chat',{courseId,mode,messages},signal);return {...result,refs:result.citations||[]}}
 catch(e){
  if(e.code!=='no_model'||mode==='course'||!globalThis.LanguageModel||await LanguageModel.availability()!=='available')throw e;
  const session=await LanguageModel.create();try{return {answer:await session.prompt('Answer this conversation: '+JSON.stringify(messages),{signal}),refs:[],grounding:'general',device:true}}finally{session.destroy()}
 }
}
