import test from "node:test";
import assert from "node:assert/strict";
import {practiceLeverScene,practiceBlurScene,PRACTICE_PROPS,PRACTICE_DETAILS} from "./directorPractice.js";
import {TIME_HORIZONS,SOCIAL_SCOPES,readFutureControls} from "../../shared/futureControls.mjs";
test("all nine lever combinations visibly affect rehearsal",()=>{
 const texts=new Set();
 for(const t of TIME_HORIZONS)for(const s of SOCIAL_SCOPES){
 const scene=practiceLeverScene({timeHorizon:t.id,socialScope:s.id},"key");
 assert.match(scene.text,new RegExp(t.label));assert.match(scene.text,/열쇠/);texts.add(scene.text);
 }assert.equal(texts.size,9);
});
test("no implicit choice, props optional, invalid controls rejected",()=>{
 assert.equal(practiceLeverScene({},"none"),null);
 assert.equal(practiceBlurScene({}),null);
 assert.equal(readFutureControls({}),null);
 assert.throws(()=>readFutureControls({timeHorizon:"soon"}),/Invalid/);
 assert.throws(()=>readFutureControls({timeHorizon:"forever",socialScope:"self"}),/Invalid/);
 for(const p of PRACTICE_PROPS)assert.equal(practiceLeverScene({timeHorizon:"soon",socialScope:"self"},p.id).prop,p.id);
});
test("captured everyday details become distinct dream imagery, with source preserved",()=>{
 const controls={timeHorizon:"soon",socialScope:"self"};
 const paper=practiceLeverScene(controls,"none","paper"), reply=practiceLeverScene(controls,"none","reply"), action=practiceLeverScene(controls,"none","action");
 assert.match(paper.source,/파란 종이/);assert.match(paper.text,/파란 종이별의 그림자/);
 assert.match(reply.source,/AI가/);assert.match(reply.text,/반으로 접어 봐/);
 assert.match(action.source,/다시 펼쳐/);assert.match(action.text,/접힌 자국/);
 assert.equal(new Set([paper.text,reply.text,action.text]).size,3);
 assert.ok(practiceLeverScene(controls,"none").source);
});
test("capturing more of the day makes the dream more specific; capturing nothing stays generic",()=>{
 const controls={timeHorizon:"soon",socialScope:"self"};
 const none=practiceLeverScene(controls,"none",[]), all=practiceLeverScene(controls,"none",PRACTICE_DETAILS.map(d=>d.id));
 assert.equal(none.captured,0);assert.equal(all.captured,PRACTICE_DETAILS.length);
 for(const d of PRACTICE_DETAILS){assert.match(all.text,new RegExp(d.dream.slice(0,6)));assert.match(all.source,new RegExp(d.observed.slice(0,6)));}
 const blur=practiceBlurScene(controls);
 for(const d of PRACTICE_DETAILS)assert.doesNotMatch(blur.text,new RegExp(d.dream.slice(0,6)));
 assert.ok(all.text.length>none.text.length);
});
