const str={type:'string'}, integer={type:'integer'};
const listOf=items=>({type:'array',items});
const enumOf=(...values)=>({type:'string',enum:values});
const shape=properties=>({type:'object',properties,required:Object.keys(properties),additionalProperties:false});
function conforms(schema,value){
 if(schema.type==='object')return !!value&&schema.required.every(k=>conforms(schema.properties[k],value[k]));
 if(schema.type==='array')return Array.isArray(value)&&value.every(item=>conforms(schema.items,item));
 if(schema.type==='integer')return Number.isInteger(value);
 return typeof value==='string'&&(!schema.enum||schema.enum.includes(value));
}
function aiError(status,code,message,retryable=false){throw Object.assign(new Error(message),{status,code,retryable})}
function limitFor(env){const n=Number(env.AI_DAILY_LIMIT??40);return Number.isSafeInteger(n)&&n>=0?n:40}
function resolveModel(req,env,user){
 const header=req.headers.get('authorization');
 if(header){if(!/^Bearer sk-[A-Za-z0-9_-]{12,512}$/.test(header))aiError(401,'invalid_key','Check your personal API key.');
 return {source:'personal',header};}
 if(env.OPENAI_API_KEY&&user&&env.DB)return {source:'owner',header:'Bearer '+env.OPENAI_API_KEY};
 return {reason:!env.OPENAI_API_KEY?'no_key':!user?'signin':'quota_storage'};
}
function unavailable(model){aiError(503,'no_model',(model.reason==='signin'?'Sign in for hosted AI or ':model.reason==='quota_storage'?'Quota storage is unavailable. Please ':'Please ')+'add your own key under AI connection. Your question is saved.',true)}
async function funded(req,env,user,cost,work){
 const model=resolveModel(req,env,user);if(!model.source)unavailable(model);
 const day=new Date().toISOString().slice(0,10),limit=limitFor(env);
 let remaining=null;
 if(model.source==='owner'){
  const result=await env.DB.prepare('INSERT INTO ai_usage(user_id,day,units) SELECT ?,?,? WHERE ?<=? ON CONFLICT(user_id,day) DO UPDATE SET units=units+excluded.units WHERE units+excluded.units<=?').bind(user.id,day,cost,cost,limit,limit).run();
  if(!result.meta.changes)aiError(429,'daily_limit',`Daily limit of ${limit} units reached. Resets at 00:00 UTC.`,true);
  remaining=limit-(await env.DB.prepare('SELECT units FROM ai_usage WHERE user_id=? AND day=?').bind(user.id,day).first()).units;
 }
 try{return await work(model,{source:model.source,remaining})}
 catch(e){if(model.source==='owner'&&e.status>=500)await env.DB.prepare('UPDATE ai_usage SET units=units-? WHERE user_id=? AND day=?').bind(cost,user.id,day).run();throw e}
}
async function callModel(env,model,name,schema,instructions,input,tokens=3200,timeout=40000){
 let res,data;
 try{
  res=await fetch((env.OPENAI_BASE_URL||'https://api.openai.com/v1')+'/responses',{method:'POST',signal:AbortSignal.timeout(Math.min(timeout,Number(env.AI_TIMEOUT_MS)||timeout)),headers:{Authorization:model.header,'Content-Type':'application/json'},body:JSON.stringify({model:env.OPENAI_MODEL||'gpt-4.1-mini',store:false,instructions,input:JSON.stringify(input),max_output_tokens:tokens,text:{format:{type:'json_schema',name,strict:true,schema}}})});
  data=await res.json().catch(e=>{if(res.ok)throw e;return {}});
 }catch(e){if(e.name==='TimeoutError'||e.name==='AbortError')aiError(504,'ai_timeout','AI timed out. Your question is saved.',true);aiError(502,'upstream','Could not reach AI. Please retry.',true)}
 if(res.status===401){if(model.source==='owner'){console.error('owner OpenAI key rejected');aiError(503,'service_unavailable','Hosted AI is unavailable.')}aiError(401,'invalid_key','Check your personal API key.')}
 if(res.status===429&&data.error?.code==='insufficient_quota')aiError(model.source==='personal'?402:503,model.source==='personal'?'billing':'service_unavailable','AI billing quota exhausted.');
 if(res.status===429)aiError(429,'rate_limited','AI rate limit reached. Please retry.',true);
 if(!res.ok)aiError(502,'upstream','AI service unavailable. Please retry.',true);
 try{const value=JSON.parse(data.output.flatMap(x=>x.content||[]).find(x=>x.type==='output_text').text);if(conforms(schema,value))return value}catch{}
 aiError(502,'invalid_output','Incomplete model response. Please retry.',true);
}
