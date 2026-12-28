// Offline checks for the bundled workflows. Only run on trusted workflow code.
// No external API calls. The model, form responses and stored rows are simulated.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const weekly = require('../workflows/Atlas_Weekly_Report.json');
const chat = require('../workflows/Atlas_Chat.json');
function fixture(file) {
  // These two specific fixtures have no quoted fields or embedded commas.
  const [header,...rows] = fs.readFileSync(__dirname+'/../data/'+file,'utf8').trim().split(/\r?\n/);
  const keys = header.split(',');
  return rows.map(row => {
    const values = row.split(',');
    assert.equal(values.length, keys.length);
    return Object.fromEntries(keys.map((k,i)=>[k,values[i]]));
  });
}
const tasks = fixture('Atlas_Sprint_8.csv');
const history = fixture('Atlas_Weekly_History.csv');
const steps = {};
const input = rows => ({first:()=>({json:rows[0]}), all:()=>rows.map(json=>({json}))});
const $ = name => input(steps[name]);
let workflow = weekly;
const code = name => workflow.nodes.find(n=>n.name===name).parameters.jsCode;
const execute = (name,rows) => new Function('$input','$',code(name))(input(rows),$);
const run = (name,rows) => steps[name]=execute(name,rows).map(item=>item.json);
const tool = (name,query='all') => new Function('query','$',code(name))(query,$);
const calls = names => names.map(name=>({action:{tool:name},observation:tool(name)}));
function start(data) {
  run('Check and count',run('Map Sprint 8 tasks',data));
  return run('Compare weeks',history);
}
// The review must never start with an incomplete or duplicated sprint.
for (const bad of [tasks.slice(1), [...tasks,tasks[0]], [{error:'simulated read failure'}]]) {
  assert.throws(()=>run('Check draft',run('Weekly report',start(bad))));
}
run('Check draft',run('Weekly report',start(tasks)));
assert.equal(steps['Compare weeks'][0].counts.done,6);
assert.equal(steps['Compare weeks'][0].delta,20);
assert.equal(steps['Compare weeks'][0].counts.blocked,2);
assert.equal(steps['Compare weeks'][0].counts.overdue,2);
assert.deepEqual(steps['Compare weeks'][0].finished.map(t=>t.id),['AT-105','AT-106']);
const example = {
  priority:'AT-107',
  impact:'The delay in connecting the analytics feed (AT-107) is blocking the validation of the leadership dashboard (AT-108).',
  action:'Ask the workspace owner to confirm the access date.'
};
run('Prepare review',run('Risk assessment',[{
  output:JSON.stringify(example),intermediateSteps:calls(['inspect_work','check_history'])
}]));
assert.equal(steps['Risk assessment'][0].agentStatus,'AI DRAFT');
const decision = Decision => run('Only if approved',[{Decision}]);
assert.equal(decision('Reject').length,0);
assert.equal(decision('').length,0);
for(let i=0;i<2;i++) {
  const row=decision('Approve and save')[0];
  const index=history.findIndex(x=>x.snapshotKey===row.snapshotKey);
  if(index<0) history.push(row); else history[index]=row;
  assert.equal(history.length,3);
}
const report = execute('Executive Weekly Report',[history[2]])[0];
const html = Buffer.from(report.binary.data.data,'base64').toString();
assert.equal(report.json.distinctRisks,3);
for(const t of ['AT-107','AT-108','AT-109','+20 pp','60%','AT-105','AT-106','AI RECOMMENDATION']) assert(html.includes(t),t);
assert.throws(()=>execute('Executive Weekly Report',[{...history[2],done:4}]));
if(process.argv.includes('--sample')) fs.writeFileSync(__dirname+'/../examples/Sample_Weekly_Report.html',
  html.replace('Snapshot saved','Reproduced sample').replace('Weekly project status','Sample weekly status'));
// Use the same saved row for both approved files and reject a mismatched result.
const v2name='Ask Atlas - Leadership Dashboard V2';
assert.equal(weekly.connections['Executive Weekly Report'].main[0][0].node,v2name);
const build = new Function('$input','$',code(v2name));
steps['Save Atlas snapshot']=[{...history[2],done:1}];
assert.throws(()=>build({first:()=>report},$),/do not match/);
steps['Save Atlas snapshot']=[history[2]];
const view=build({first:()=>report},$)[0];
assert.equal(view.binary.report.data,report.binary.data.data);
assert.equal(view.binary.chat.fileName,'Ask_Atlas_Dashboard_V2_2026-12-25.html');
const dash=Buffer.from(view.binary.chat.data,'base64').toString();
function testDashboard(html){
  const data=html.split('id="data">')[1].split('</script>')[0];
  const app=html.split('<script>')[1].split('</script>')[0];
  const answer=new Function('document',app+';return answer')({getElementById:id=>({textContent:id==='data'?data:''}),addEventListener(){}});
  let checks=0;
  for (let [q,re] of [
   ['What’s putting delivery at risk?',/AT-107/],
   ['Who owns it?',/Ravi/],
   ['How long has it been blocked?',/Dec 11/],
   ['What changed this week?',/20 percentage points/],
   ['Which blockers carried over?',/AT-107/],
   ['Who needs to act next?',/Leah/],
   ['Why are three tasks at risk?',/overlap is AT-107/],
   ['Which tasks were blocked in both Sprint 7 and Sprint 8?',/AT-107/],
   ['Who owns it?',/Dependent work — AT-108/],
   ['What is the annual operating budget?',/no data/],
   ['Who owns the overdue tasks?',/AT-109/],
   ['What has been stuck for more than one sprint?',/AT-107/],
   ['Mark AT-107 done',/Nothing was changed/],
   ['What is the status of AT-109?',/Leah/],
   ['Who owns AT-108?',/Ava/],
   ['Show me all tasks',/10 of 10/],
   ['When is AT-110 due?',/Dec 29/],
   ['What is our sprint status?',/6 of 10 tasks/],
   ['What is the status for AT-999?',/couldn’t find/],
   ['Tell me about Sprint 6',/Sprint 7 and Sprint 8 only/],
   ['How many are blocked?',/AT-107, AT-108/],
   ['What’s overdue?',/AT-107, AT-109/],
   ['Which tasks are done?',/6 of 10/],
   ['What changed this week?',/40%/],
   ['What about the second one?',/Noah/]
  ]){const a=answer(q);assert.match(a.text,re,q+" -> "+a.text);checks++}
  console.log(checks+' question checks passed')
  for(const [q,items] of [['Which tasks are stuck?',2],['Which tasks are at risk?',3],['Which tasks are completed?',6],['Show all tasks',10],['How many tasks are stuck right now?',2],['How many tasks are at risk?',3],['Who needs to act next?',3],['What has been stuck for more than one sprint?',1]]) {
   const a=answer(q);assert.equal(a.items.length,items,q+' '+a.text);
  }
  for(const [q,re] of [['Why is it at risk?',/AT-108/],['What action is required?',/Ravi/],['Key metrics',/10 total · 6 completed · 2 stuck · 3 at risk/],['How do the risk counts overlap?',/3 distinct tasks/]]){
   const a=answer(q);assert.match(a.text,re,q+' '+a.text)
  }
  console.log('12 leadership checks passed')
}
console.log('Generated leadership dashboard');
testDashboard(dash);
console.log('Standalone example');
testDashboard(fs.readFileSync(__dirname+'/../examples/Ask_Atlas_Dashboard_V2.html','utf8'));
// A plausible recommendation without both tool observations needs review.
run('Risk assessment',[{output:JSON.stringify(example),intermediateSteps:calls(['inspect_work'])}]);
assert.equal(steps['Risk assessment'][0].agentStatus,'MANUAL REVIEW');
run('Risk assessment',[{output:JSON.stringify({...example,priority:'AT-999'}),intermediateSteps:calls(['inspect_work','check_history'])}]);
assert.equal(steps['Risk assessment'][0].agentStatus,'MANUAL REVIEW');
run('Risk assessment',[{error:'simulated model failure'}]);
assert.equal(steps['Risk assessment'][0].agentStatus,'MANUAL REVIEW');
workflow=chat;
start(tasks);
const h=JSON.parse(tool('check_history'));
assert.equal(h.earlierSnapshots,2);
assert.equal(h.completionChangePoints,20);
assert.deepEqual(h.history.filter(t=>t.alsoBlockedInPriorSprint).map(t=>t.id),['AT-107']);
const task=JSON.parse(tool('inspect_work','AT-107')).work[0];
assert.equal(task.owner,'Ravi');
assert.deepEqual(task.referencedBy,['AT-108']);
function answer(chatInput,output,names=[]) {
  steps['Ask Atlas']=[{chatInput,sessionId:'demo'}];
  return run('Answer in chat',[{output,intermediateSteps:calls(names)}])[0].output;
}
const question='Which tasks were blocked across sprints?';
assert.match(answer(question,'AT-107',['check_history']),/2 earlier snapshots/);
assert.match(answer(question,'AT-999',['check_history']),/checked records only/);
assert.match(answer('Mark AT-107 done','OK'),/read-only/);
assert.match(answer('What is the budget?','9 dollars'),/do not contain/);
start([{error:'simulated read failure'}]);
assert.match(answer(question,'incorrect'),/Notion read failed/);
console.log('Passed offline checks for metrics, approval, report, tool logic, chat safeguards and failure handling.');
