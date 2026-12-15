import test from "node:test";
import assert from "node:assert/strict";
import {practiceFutures,practiceScene,PRACTICE_CONDITIONS} from "./directorPractice.js";
test("each condition provides two distinct fictional futures",()=>{for(const c of [null,...PRACTICE_CONDITIONS.map(x=>x.id)]){const f=practiceFutures(c);assert.equal(f.length,2);assert.notEqual(f[0].id,f[1].id);}});
test("selected future and prop change the practice scene",()=>{const a=practiceScene("repeat","garden","key"),b=practiceScene("repeat","cloud","hat");assert.equal(a.ending,"garden");assert.equal(b.ending,"cloud");assert.match(a.text,/열쇠/);assert.match(b.text,/모자/);assert.notEqual(a.text,b.text);});
test("no prop is valid and unknown future returns null",()=>{assert.equal(practiceScene(null,"garden","none").prop,"none");assert.equal(practiceScene(null,"invalid","none"),null);});
