import test from "node:test";
import assert from "node:assert/strict";
import { exploreFutures, completeFutures } from "./futures.mjs";
import { VALIDATOR_CRITERIA } from "./prompts.mjs";
const input={role:"child",band:"elem",context:"친구와 싸웠을 때 AI에게 물어봤어",concern:"친구 이야기는 못 들었는데 어떻게 알지?"};
const mapped={status:"matched",situation:{summary:"친구와 다툰 뒤 AI에게 판단 요청"},participantConcern:{present:true,owner:"child"},matches:[{riskId:"behavi-03",identifiedBy:"participant",concernConnection:"direct"}]};
const node=(id,parentId)=>({id,parentId,consequence:"다른 관점을 확인할 기회가 줄어든다",riskIds:["behavi-03"],requiredAssumptions:["같은 일이 반복됨"],causalRationale:"반복되면 직접 확인을 건너뛸 수 있다",epistemic:"speculation",concernConnection:"direct",concernSpan:input.concern});
const choices={candidates:[{id:"c1",title:"친구와 대화하는 미래",preview:"AI 판단을 반복해서 참고한다면?",nodeIds:["F1-01","F2-01","F3-01"]}],excludedPaths:[]};
const fixture=()=>[structuredClone(mapped),{nodes:[node("F1-01","center")]},{nodes:[node("F2-01","F1-01")]},{nodes:[node("F3-01","F2-01")]},{classifications:[1,2,3].map(n=>({consequenceId:"F"+n+"-01",classification:"risk"}))},{duplicateGroups:[],uniqueRiskIds:["F1-01","F2-01","F3-01"]},structuredClone(choices)];
const mock=responses=>async()=>{assert.ok(responses.length,"unexpected model call");return {json:responses.shift(),usage:{input:1,output:1},ms:1}};
test("exploration pauses before dream direction and keeps original concern",async()=>{const r=await exploreFutures({input,call:mock(fixture())});assert.equal(r.status,"awaiting_selection");assert.equal(r.stages.length,7);assert.equal(r.riskMap.participantConcern.originalText,input.concern);assert.equal(r.candidates.length,1);assert.equal(r.candidates[0].nodeIds.length,3);});
test("unknown parent fails closed",async()=>{const data=fixture();data[2].nodes[0].parentId="F1-99";await assert.rejects(exploreFutures({input,call:mock(data)}),/Invalid parent/);});
test("unknown taxonomy id fails closed",async()=>{const data=fixture();data[0].matches[0].riskId="invented";await assert.rejects(exploreFutures({input,call:mock(data)}),/Invalid YAIR/);});
test("safeguard stops before future generation",async()=>{const data=structuredClone(mapped);data.matches[0].riskId="mental-01";const r=await exploreFutures({input,call:mock([data])});assert.equal(r.status,"safeguard");assert.equal(r.stages.length,1);});
test("parent concern stays parent-owned",async()=>{const r=await exploreFutures({input:{...input,role:"parent"},call:mock(fixture())});assert.equal(r.riskMap.participantConcern.owner,"parent");});
test("selection is checked before model call",async()=>{const exploration=await exploreFutures({input,call:mock(fixture())});await assert.rejects(completeFutures({input,exploration,selection:{candidateId:"bad"},call:mock([])}),/Unknown candidate/);});
const nightmare={selectedCandidateId:"c1",selectedEndingNodeId:"F3-01",scenes:Array.from({length:5},()=>({nodeIds:["F1-01"]})),turningPoint:{scene:2}};
const scores=Object.fromEntries(VALIDATOR_CRITERIA.map(([k])=>[k,2]));
test("validation pass requires all 12 scores",async()=>{const exploration=await exploreFutures({input,call:mock(fixture())});const r=await completeFutures({input,exploration,selection:{candidateId:"c1"},maxRevisions:0,call:mock([structuredClone(nightmare),{decision:"PASS",scores}])});assert.equal(r.status,"pass");assert.equal(r.stages.length,9);});
test("BLOCK is never overwritten by a selection mismatch",async()=>{const exploration=await exploreFutures({input,call:mock(fixture())});const r=await completeFutures({input,exploration,selection:{candidateId:"c1"},maxRevisions:0,call:mock([{...nightmare,selectedCandidateId:"wrong"},{decision:"BLOCK",scores:{}}])});assert.equal(r.status,"blocked");});
test("missing scores never pass",async()=>{const exploration=await exploreFutures({input,call:mock(fixture())});const r=await completeFutures({input,exploration,selection:{candidateId:"c1"},maxRevisions:0,call:mock([nightmare,{decision:"PASS",scores:{}}])});assert.equal(r.status,"needs_review");});

const controls={timeHorizon:"soon",socialScope:"self"};
function controlledFixture(){const f=fixture();for(const i of [1,2,3,6])f[i].futureControls=controls;return f;}
test("controls constrain every architect round and screening, never the risk report",async()=>{
 const replies=controlledFixture(), requests=[];
 const exploration=await exploreFutures({input,ingredients:controls,call:async(system,user)=>{requests.push({system,user});return mock(replies)();}});
 assert.deepEqual(exploration.futureControls,controls);
 for(const i of [1,2,3,6]){assert.match(requests[i].system,/Within the next few days/);assert.match(requests[i].system,/Only the protagonist/);assert.deepEqual(JSON.parse(requests[i].user).futureControls,controls);}
 assert.doesNotMatch(requests[0].system,/PARTICIPANT CREATIVE BOUNDARIES/);
});
test("architect cannot silently substitute a lever",async()=>{
 const f=controlledFixture();f[1].futureControls={...controls,timeHorizon:"grown_up"};
 await assert.rejects(exploreFutures({input,ingredients:controls,call:mock(f)}),/controls mismatch/);
});
test("saved exploration controls govern director and validator, mismatch cannot pass",async()=>{
 const exploration=await exploreFutures({input,ingredients:controls,call:mock(controlledFixture())});
 for(const echo of [controls,{...controls,socialScope:"community"},undefined]){
 const replies=[{...nightmare,futureControls:echo},{decision:"PASS",scores}];
 const r=await completeFutures({input,ingredients:{timeHorizon:"grown_up",socialScope:"community"},exploration,selection:{candidateId:"c1"},maxRevisions:0,call:async(system,user)=>{
 assert.match(system,/Within the next few days/);assert.match(system,/Only the protagonist/);
 assert.match(user,/"timeHorizon":\s*"soon"/);return mock(replies)();}});
 assert.equal(r.status,echo===controls?"pass":"needs_review");
 }
});
test("textual boundary violations flagged by validator are not delivered",async()=>{
 const exploration=await exploreFutures({input,ingredients:controls,call:mock(controlledFixture())});
 const r=await completeFutures({input,ingredients:controls,exploration,selection:{candidateId:"c1"},maxRevisions:0,call:mock([{...nightmare,futureControls:controls},{decision:"REVISE",scores:{...scores,selectionFidelity:0},failures:[{module:"dream_director",criterion:"selectionFidelity",instruction:"Remove crowd outside selected scope"}]}])});
 assert.equal(r.status,"needs_review");
});
test("all lever combinations override only age scope defaults",async()=>{
 for(const timeHorizon of ["soon","next_year","grown_up"])for(const socialScope of ["self","close","community"]){
 const c={timeHorizon,socialScope}, f=fixture();for(const i of [1,2,3,6])f[i].futureControls=c;
 let calls=0;
 const r=await exploreFutures({input,ingredients:c,call:async(system,user)=>{
 if(++calls===2){const p=JSON.parse(user).developmentalProfile;assert.match(p.language,/초등/);assert.match(p.fear,/위협/);assert.doesNotMatch(p.temporalScope,/먼 미래는 쓰지 않는다/);}
 return mock(f)();}});assert.equal(r.status,"awaiting_selection");
 }
});
