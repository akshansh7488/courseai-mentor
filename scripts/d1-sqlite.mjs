import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
export function createDB(){
 const sql=new DatabaseSync(':memory:');
 for(const file of readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())
  for(const stmt of readFileSync('drizzle/'+file,'utf8').split('--> statement-breakpoint'))sql.exec(stmt);
 function prepare(query,args=[]){
  const stmt=sql.prepare(query);
  return {bind:(...values)=>prepare(query,values),first:()=>stmt.get(...args)??null,all:()=>({results:stmt.all(...args)}),run:()=>({meta:stmt.run(...args)})};
 }
 return {prepare,batch(stmts){sql.exec('BEGIN');try{const results=stmts.map(s=>s.run());sql.exec('COMMIT');return results}catch(e){sql.exec('ROLLBACK');throw e}}};
}
