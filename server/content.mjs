export const demo = { id: 'algorithms', title: 'Introduction to Algorithms', subtitle: 'Module 02 · Search & analysis' };
const note = (id,title,pages) => ({ id, title, kind:'notes', versions:[{ number:1, passages:pages.map((text,i)=>({text,page:i+1})), date:'2026-12-04' }] });
export const demoSources = [
  note('search-notes','Binary Search — Lecture Notes',[
    'Binary search finds a target in a sorted collection. Compare the target to the middle item. If the target is smaller, continue on the left half. If it is larger, continue on the right half. Sorted order guarantees the discarded half cannot contain the target.',
    'Each comparison halves the remaining search interval. This gives binary search O(log n) time. Linear search checks items one at a time and takes O(n) time in the worst case. An iterative binary search uses O(1) extra space.',
    'Maintain inclusive low and high bounds. While low is at most high, calculate mid, compare the target, and move low to mid + 1 or high to mid − 1. If the bounds cross, the target is absent. This also handles an empty collection.'
  ]),
  {id:'search-video',title:'Lecture 02 — Binary Search Walkthrough',kind:'video',url:'/lesson.mp4',versions:[{number:1,date:'2026-12-04',passages:[
    {start:0,end:8,text:'Binary search starts with a sorted list. Compare the target with the middle element.'},
    {start:8,end:16,text:'Searching for eight in [2, 4, 6, 8, 10], the midpoint is six. Keep the right half because eight is greater than six.'},
    {start:16,end:24,text:'The new midpoint is eight, so the search succeeds. Halving the remaining elements makes binary search logarithmic.'}
  ]}]},
  note('complexity','Understanding Big-O',[
    'Big-O describes an upper bound on how the time or space required by an algorithm grows as input size increases. Constant factors and lower-order terms are ignored when classifying growth.',
    'Common growth rates are O(1) constant, O(log n) logarithmic, O(n) linear, and O(n²) quadratic. For example, scanning each element scales linearly and repeatedly halving a search interval scales logarithmically.'
  ])
];
export const latest = source => source.versions.at(-1);
export const formatTime = seconds => `${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}`;
const stop = new Set('a an and are as at be by can could did do does explain for from how i in is it me of on or please show should that the their this to use was what when where which who why will with would you your'.split(' '));
const synonyms = { 'búsqueda':'search','binaria':'binary','ordenada':'sorted','ordenado':'sorted','लॉग':'log','बाइनरी':'binary','सर्च':'search','खोज':'search','क्रमबद्ध':'sorted','समय':'time','जटिलता':'complexity','mitad':'half','tiempo':'time','complejidad':'complexity', 'logarithmic':'log','complexity':'big', 'sorting':'sorted','ordered':'sorted','order':'sorted','halving':'half','halve':'half' };
export const keywords = input => [...new Set(input.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)?.map(x=>synonyms[x]||x).filter(x=>x.length>1&&!stop.has(x)) || [])];
export function retrieve(question,sources) {
  const terms=keywords(question);
  if (!terms.length) return [];
  const hits=[];
  for (const source of sources) {
    const version=latest(source);
    for (const [index,passage] of version.passages.entries()) {
      const body=new Set(keywords(passage.text));
      const title=new Set(keywords(source.title));
      const count=terms.filter(t=>body.has(t)).length;
      const titleCount=terms.filter(t=>title.has(t)).length;
      if (!count || (terms.length>=3 && count < 2)) continue;
      hits.push({score:count*3+titleCount*.45,id:source.id,title:source.title,kind:source.kind,number:version.number,index,...passage});
    }
  }
  hits.sort((a,b)=>b.score-a.score);
  return hits.filter(x=>x.score>=Math.max(3,(hits[0]?.score||0)*.52)).slice(0,5);
}
export function answerFromEvidence(question,hits) {
  if (!hits.length) return { status:'unsupported', answer:'I couldn’t find enough evidence in this course to answer that. Try rephrasing with a lesson term or switch to another course.', refs:[] };
  const top=hits[0];
  const other=hits.find(hit=>hit.id!==top.id && hit.score >= top.score*.65);
  return {status:'answered',answer:top.text,refs:(other?[top,other]:[top]).map(({score,...ref})=>ref),mode:'extractive'};
}
