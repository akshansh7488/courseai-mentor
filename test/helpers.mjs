import http from 'node:http';
import worker from '../dist/server/index.js';
export async function startMockOpenAI(handler){
 const calls=[];
 const server=http.createServer(async(req,res)=>{
  if(req.method!=='POST'||req.url!=='/v1/responses'){res.writeHead(404).end();return}
  const chunks=[];for await(const chunk of req)chunks.push(chunk);
  const body=JSON.parse(Buffer.concat(chunks));calls.push(body);
  const value=await handler(body);
  if(value?.hang)return;
  res.writeHead(value.status||200,{'Content-Type':'application/json'});
  res.end(JSON.stringify(value.error?{error:value.error}:{output:[{content:[{type:'output_text',text:JSON.stringify(value)}]}]}));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 return {calls,url:'http://127.0.0.1:'+server.address().port+'/v1',close(){server.closeAllConnections();server.close()}};
}
export function callWorker(path,body,env={},user,headers={}){
 if(user)headers['oai-authenticated-user-id']=user;
 return worker.fetch(new Request('http://local'+path,{method:body?'POST':'GET',headers,body:body&&JSON.stringify(body)}),env);
}
