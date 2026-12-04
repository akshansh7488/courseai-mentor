const get=id=>document.getElementById(id);
const form=get('generate'), output=get('output'), status=get('status');
let history=[],busy=false;
function node(tag,text){const el=document.createElement(tag);el.textContent=text;return el}
get('forget').onclick=()=>{get('key').value='';status.textContent='Personal key cleared.'};
async function generate(profile,context=''){
  if(busy)return;
  busy=true;status.textContent='Preparing your learning material…';
  document.querySelectorAll('button').forEach(b=>b.disabled=true);
  try{
    const key=get('key').value.trim();
    const headers={'Content-Type':'application/json'};
    if(key)headers.Authorization='Bearer '+key;
    const response=await fetch('/api/classroom',{method:'POST',headers,body:JSON.stringify({...profile,context})});
    const result=await response.json();
    if(!response.ok)throw Error(result.error);
    if(!context){output.replaceChildren();history=[]}
    history.push(result);
    const section=node('article','');section.className='panel pad stack';
    section.append(node('h2',result.title));
    for(const item of result.sections){
      const block=node('section','');block.className='stack';
      const text=node('p',item.content);text.style.whiteSpace='pre-wrap';
      block.append(node('h3',item.heading),text);
      if(profile.task==='roadmap'){
        const button=node('button','Teach this lesson');button.className='button';
        button.onclick=()=>generate({...profile,task:'material',topic:item.heading},item.content);block.append(button)
      }
      section.append(block)
    }
    const follow=node('form','');follow.className='form';
    const label=node('label','Ask a follow-up');const input=document.createElement('input');input.required=true;input.maxLength=350;label.append(input);
    const submit=node('button','Ask tutor');submit.className='button primary';follow.append(label,submit);
    follow.onsubmit=e=>{e.preventDefault();generate({...profile,task:'tutor',topic:input.value},JSON.stringify(result).slice(0,14000))};
    const download=node('button','Download study notes');download.className='button';
    download.onclick=()=>{const notes=history.map(x=>[x.title,...x.sections.map(s=>s.heading+'\n'+s.content)].join('\n\n')).join('\n\n');const url=URL.createObjectURL(new Blob([notes],{type:'text/plain'}));const a=document.createElement('a');a.href=url;a.download='courseai-study-notes.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
    section.append(follow,download);output.append(section);section.scrollIntoView({block:'start'});status.textContent='Ready.';
  }catch(error){status.textContent=error.message}finally{busy=false;document.querySelectorAll('button').forEach(b=>b.disabled=false)}
}
form.onsubmit=e=>{e.preventDefault();generate(Object.fromEntries(new FormData(form)))};

const requestedTopic=new URLSearchParams(location.search).get('topic');
if(requestedTopic)form.elements.topic.value=requestedTopic.slice(0,350);
