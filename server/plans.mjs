const roadmapSchema=shape({title:str,summary:str,weeks:listOf(shape({week:integer,theme:str,lessons:listOf(shape({title:str,objective:str}))})),capstone:str});
const lessonSchema=shape({objective:str,explanation_markdown:str,worked_example:shape({problem:str,solution_markdown:str}),exercise:shape({prompt:str,hints:listOf(str),solution_markdown:str}),quiz:listOf(shape({question:str,options:listOf(str),answer_index:integer,explanation:str}))});
async function planLesson(req,env,user,body){
 if(!body.plan||!body.lesson||JSON.stringify(body).length>32000)fail(400,'Invalid lesson request.');
 return funded(req,env,user,1,async model=>{
  for(let attempt=0;attempt<2;attempt++){
   try{
    const lesson=await callModel(env,model,'lesson',lessonSchema,'Teach the selected lesson within its roadmap. Include a worked example, practice with hints and a solution, and exactly two quiz questions with four distinct options each and explained zero-based answer indices.',body);
    if(lesson.quiz.length===2&&lesson.quiz.every(q=>new Set(q.options).size===4&&q.options.length===4&&q.answer_index>=0&&q.answer_index<4))return lesson;
   }catch(e){if(e.code!=='invalid_output')throw e}
  }
  aiError(502,'invalid_output','The lesson was incomplete. Please retry.',true);
 });
}
async function makePlan(req,env,user,body){
 const weeks=Number(body.weeks??4),hoursPerWeek=Number(body.hoursPerWeek??Number(body.pace??180)/60);
 if(!Number.isInteger(weeks)||weeks<1||weeks>12||!(hoursPerWeek>=0.75&&hoursPerWeek<=40))fail(400,'Choose 1–12 weeks and 0.75–40 hours per week.');
 const profile={subject:clean(body.subject,100,'Subject'),goal:clean(body.goal,250,'Goal',false),level:body.level||'Beginner',context:clean(body.context,4000,'Context',false),weeks,hoursPerWeek};
 return funded(req,env,user,2,async m=>{
  const plan=await callModel(env,m,'roadmap',roadmapSchema,'Build a personalised roadmap with the requested number of weeks. Each week has at least one 45–90 minute guided lesson, with independent practice filling remaining time. Maximum 24 lessons total. Sequence prerequisites, objectives and capstone to match context.',profile);
  if(plan.weeks.length!==weeks||plan.weeks.some((w,i)=>w.week!==i+1||!w.lessons.length||w.lessons.length*0.75>hoursPerWeek)||plan.weeks.flatMap(w=>w.lessons).length>24)aiError(502,'invalid_output','Roadmap schedule was incomplete. Please retry.',true);
  return {format:2,...plan};
 });
}
