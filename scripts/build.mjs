import fs from 'node:fs';
fs.mkdirSync('dist/server',{recursive:true});fs.mkdirSync('dist/.openai',{recursive:true});
const assets={};
for(const name of fs.readdirSync('public')){const binary=name.endsWith('.mp4');assets['/'+name]={type:({'html':'text/html','css':'text/css','js':'text/javascript','mp4':'video/mp4'})[name.split('.').pop()],binary,data:fs.readFileSync('public/'+name,binary?'base64':'utf8')}}
for(const name of ['pdf','pdf.worker'])assets['/'+name+'.mjs']={type:'text/javascript',data:fs.readFileSync('node_modules/pdfjs-dist/legacy/build/'+name+'.min.mjs','utf8')};
const modules=['ai','content','chat','plans','worker'].map(name=>fs.readFileSync('server/'+name+'.mjs','utf8')
  .replace(/^import .* from ['"].*['"];?$/gm,'').replace(/^export (?!default)/gm,''));
fs.writeFileSync('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+modules.join('\n'));
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
