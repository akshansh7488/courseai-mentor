import fs from 'node:fs';
fs.mkdirSync('dist/server',{recursive:true});fs.mkdirSync('dist/.openai',{recursive:true});
const assets={};
for(const name of fs.readdirSync('public')){const binary=name.endsWith('.mp4');assets['/'+name]={type:({'html':'text/html','css':'text/css','js':'text/javascript','mp4':'video/mp4'})[name.split('.').pop()],binary,data:fs.readFileSync('public/'+name,binary?'base64':'utf8')}}
for(const name of ['pdf','pdf.worker'])assets['/'+name+'.mjs']={type:'text/javascript',data:fs.readFileSync('node_modules/pdfjs-dist/legacy/build/'+name+'.min.mjs','utf8')};
const worker=fs.readFileSync('server/worker.mjs','utf8').split('\n').slice(2).join('\n');
fs.writeFileSync('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+fs.readFileSync('server/content.mjs','utf8').replaceAll('export const','const').replaceAll('export function','function')+'\n'+worker);
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
