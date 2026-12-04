import http from 'node:http';
import worker from '../dist/server/index.js';
http.createServer(async(req,res)=>{try{const chunks=[];for await(const c of req)chunks.push(c);const response=await worker.fetch(new Request('http://localhost:4173'+req.url,{method:req.method,body:chunks.length?Buffer.concat(chunks):undefined}));res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()))}catch{res.writeHead(500);res.end()}}).listen(4173,'127.0.0.1',()=>console.log('Demo running at http://localhost:4173'));
