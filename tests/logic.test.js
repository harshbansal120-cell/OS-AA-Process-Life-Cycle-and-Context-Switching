import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createSimulation, runToCompletion, defaultProcesses, stepSimulation } from '../src/logic.js';

const cases=[];
function test(name, fn) { try { fn(); cases.push({name,ok:true}); } catch (error) { cases.push({name,ok:false,error:error.message}); } }

test('single process completes its exact CPU burst with no process-to-process switch',()=>{
  const result=runToCompletion(createSimulation([{id:'P1',name:'Process 1',cpuBurst:3,ioAfter:0,ioTicks:0}],2));
  assert.equal(result.clock,3); assert.equal(result.contextSwitches,0); assert.equal(result.processes[0].state,'Terminated'); assert.equal(result.processes[0].executed,3);
});
test('two three-tick bursts under quantum two require three context switches',()=>{
  const result=runToCompletion(createSimulation([{id:'P1',name:'Process 1',cpuBurst:3,ioAfter:0,ioTicks:0},{id:'P2',name:'Process 2',cpuBurst:3,ioAfter:0,ioTicks:0}],2));
  assert.equal(result.clock,6); assert.equal(result.contextSwitches,3); assert.equal(result.processes.filter(p=>p.state==='Terminated').length,2);
});
test('I/O block, completion and resumed execution preserve the expected totals',()=>{
  const result=runToCompletion(createSimulation([{id:'P1',name:'Process 1',cpuBurst:2,ioAfter:1,ioTicks:2},{id:'P2',name:'Process 2',cpuBurst:3,ioAfter:0,ioTicks:0}],2));
  assert.equal(result.clock,5); assert.equal(result.contextSwitches,3); assert.deepEqual(result.processes.map(p=>p.state),['Terminated','Terminated']); assert.ok(result.log.some(e=>e.text.includes('I/O completed')));
});
test('default scenario exposes ready, running and blocked state transitions',()=>{
  let s=createSimulation(defaultProcesses,2); s=stepSimulation(s); assert.equal(s.processes[0].state,'Ready');s=stepSimulation(s);s=stepSimulation(s);s=stepSimulation(s);s=stepSimulation(s);s=stepSimulation(s);assert.equal(s.processes.find(p=>p.id==='P1').state,'Blocked');assert.ok(s.blocked.includes('P1'));assert.ok(s.ready.includes('P2'));
});
test('dispatch restores the blocked process saved program counter and accumulator',()=>{
  const inputs=[{id:'P1',name:'Process 1',cpuBurst:2,ioAfter:1,ioTicks:1},{id:'P2',name:'Process 2',cpuBurst:2,ioAfter:0,ioTicks:0}];let s=createSimulation(inputs,2);
  s=stepSimulation(s);s=stepSimulation(s);s=stepSimulation(s);s=stepSimulation(s);assert.equal(s.processes[0].state,'Blocked');
  s=stepSimulation(s);s=stepSimulation(s);assert.ok(s.ready.includes('P1'));
  s=stepSimulation(s);s=stepSimulation(s);assert.equal(s.running,'P1');assert.equal(s.processes[0].pc,1);assert.equal(s.processes[0].accumulator,1);
});
test('portal tabs are linked to their tailored content and local feedback handler',()=>{const index=readFileSync(new URL('../index.html',import.meta.url),'utf8'),app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');for(const [id,label] of [['introduction','Introduction'],['objectives','Objective'],['experimentList','List of experiments'],['audience','Target Audience'],['alignment','Learning Alignment'],['feedback','Feedback']]){assert.match(index,new RegExp(`data-page=\"${id}\"[^>]*>${label}<\\/button>`),`${label} tab missing`);assert.ok(app.includes(`${id},`),`${label} renderer missing`)}assert.ok(app.includes("localStorage.setItem('os-vlab-feedback'"));});
test('experiment navigation is hidden until launched from the experiment list',()=>{const index=readFileSync(new URL('../index.html',import.meta.url),'utf8'),app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');assert.match(index,/<div id="experimentNavGroup" hidden>/);assert.match(app,/if\(e\.target\.closest\('\[data-open-experiment\]'\)\)\{experimentOpened=true;page='overview'/);assert.match(app,/data-open-experiment>Open the experiment/);assert.ok(app.includes("experimentPages.has(requested)&&!experimentOpened?'experimentList':requested"));});
test('invalid burst and quantum values are rejected',()=>{
  assert.throws(()=>createSimulation(defaultProcesses,0),/positive whole number/);
  assert.throws(()=>createSimulation([{id:'P1',name:'Process 1',cpuBurst:0,ioAfter:0,ioTicks:0}],2),/CPU burst/);
});

for(const c of cases) console.log(`${c.ok?'PASS':'FAIL'} ${c.name}${c.error?`: ${c.error}`:''}`);
console.log(`${cases.filter(c=>c.ok).length}/${cases.length} checks passed`);
if(cases.some(c=>!c.ok)) process.exitCode=1;
