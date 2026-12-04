export const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function inline(text){return text.replace(/\[([^\]]+)\]\((https:\/\/[^\s()]+)\)/g,'<a href="$2" rel="noopener" target="_blank">$1</a>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>')}
export function markdown(text){
 return escapeHtml(text).split(/\x60{3}([^\n]*)\n([\s\S]*?)(?:\x60{3}|$)/g).map((part,i)=>{
  if(i%3===1)return '<figure class="code"><figcaption>'+part+' <button type="button" data-copy>Copy</button></figcaption>';
  if(i%3===2)return '<pre tabindex="0"><code>'+part+'</code></pre></figure>';
  return part.trim().split(/\n\s*\n/).map(block=>{
   if(/^#{1,6} /.test(block))return '<h3>'+inline(block.replace(/^#{1,6} /,''))+'</h3>';
   if(/^[-*] /.test(block))return '<ul>'+block.split('\n').map(x=>'<li>'+inline(x.replace(/^[-*] /,''))+'</li>').join('')+'</ul>';
   return '<p>'+inline(block).replaceAll('\n','<br>')+'</p>';
  }).join('');
 }).join('');
}
if(typeof document!=='undefined')document.addEventListener('click',async e=>{if(e.target.matches('[data-copy]')){try{await navigator.clipboard.writeText(e.target.closest('figure').querySelector('code').textContent);e.target.textContent='Copied'}catch{e.target.textContent='Select code to copy'}}});
