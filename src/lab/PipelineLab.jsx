// 파이프라인 실험실 (?lab) — 10개 질문 입력 → 위험 매핑 → 미래 설계 → 꿈 연출 → 검증을
// 단계별로 보여주는 연구자용 프로토타입. 예시를 불러오거나 직접 입력할 수 있고,
// 평가 때 만든 결과가 있는 예시는 비용 없이 "다시 보기"로 재생한다.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { accessCode } from "../lib/api.js";
import "./lab.css";

const STAGE = {
  risk_mapper: { no: "①", name: "위험 매핑", en: "Risk Mapper", reads: "입력 + 공식 YAIR 위험 유형" },
  future_architect: { no: "②", name: "미래 설계", en: "Future Architect", reads: "입력 + 위험 매핑 + 연령 프로필 + 고른 가정" },
  dream_director: { no: "③", name: "꿈 연출", en: "Dream Director", reads: "추천 경로 + 퓨처 휠 + 연령 프로필 + 고른 재료" },
  validator: { no: "④", name: "검증", en: "Validator", reads: "입력 + 위험 매핑 + 퓨처 휠 + 완성된 악몽 · 10개 기준 0~2점" },
};
Object.assign(STAGE,Object.fromEntries(["wheel_round_1","wheel_round_2","wheel_round_3","consequence_classification","risk_deduplication","candidate_screening"].map((name,i)=>[name,{no:"②",name:["1차 파급효과","2차 파급효과","3차 파급효과","위험 분류","중복 통합","후보 선별"][i],en:name,reads:"이전 단계 결과 + 참여자 우려"}])));
const ORDER = ["risk_mapper","wheel_round_1","wheel_round_2","wheel_round_3","consequence_classification","risk_deduplication","candidate_screening","dream_director","validator"];
// 파이프라인 안에서는 repetition·diffusion·duration·reliance(1저자 Future Architect의 가정 유형)로 넘기고,
// 화면에는 개념어 대신 "이 일이 이렇게 된다면?"이라는 질문으로만 보여준다.
const ASSUMPTIONS = [
  ["repetition", "반복", "습관이 된다"],
  ["diffusion", "확산", "모두가 그렇게 한다"],
  ["duration", "지속", "오래 계속된다"],
  ["reliance", "의존", "점점 더 기댄다"],
];
const BEAT = { familiar: "익숙한 일상", rule: "꿈의 규칙", distortion: "뒤틀림", consequence: "결과", climax: "절정" };
const EPI = { empirical: "연구", inference: "추론", speculation: "상상" };
const STATUS = {
  pass: ["통과", "검증을 통과했어요. 바로 배달할 수 있어요."],
  needs_review: ["연구자 검토", "고쳐쓰기 한도를 넘었어요. 연구자가 보고 배달을 정해요."],
  blocked: ["차단", "검증기가 차단했어요."],
  safeguard: ["보호 절차", "악몽으로 그리면 안 되는 위험이 감지됐어요. 악몽을 만들지 않고 연구자에게 알려요."],
  no_match: ["관련 위험 없음", "분류표에서 맞는 위험을 찾지 못했어요."],
  insufficient: ["근거 부족", "근거 있는 미래 경로를 만들지 못했어요."],
};

const emptyInput = (fields) => Object.fromEntries(fields.map((f) => [f.key, ""]));
const emptyIngredients = { assumptions: [], whatIf: "", secret: "", spooky: "mild" };
const fmtSec = (ms) => (ms == null ? "" : ms >= 60000 ? `${Math.floor(ms / 60000)}분 ${Math.round((ms % 60000) / 1000)}초` : `${Math.round(ms / 1000)}초`);
const costOf = (u) => (u ? (u.input * 4 + u.output * 20) / 1e6 : 0);

export default function PipelineLab() {
  const [meta, setMeta] = useState(null);
  const [err, setErr] = useState("");
  const [role, setRole] = useState("child");
  const [band, setBand] = useState("elem");
  const [input, setInput] = useState({});
  const [ingredients, setIngredients] = useState(emptyIngredients);
  const [exampleId, setExampleId] = useState(null);
  const [run, setRun] = useState(null); // { mode: "replay"|"live", stages: [], result, error, startedAt, running }
  const [now, setNow] = useState(Date.now());
  const abortRef = useRef(null);
  const replayRef = useRef(null);

  useEffect(() => {
    fetch("/api/pipeline/meta")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`서버 응답 ${r.status}`))))
      .then((m) => {
        setMeta(m);
        setInput(emptyInput(m.fields));
      })
      .catch((e) => setErr(`서버에 연결하지 못했어요: ${e.message}`));
  }, []);

  useEffect(() => {
    if (!run?.running) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [run?.running]);

  const example = useMemo(() => meta?.examples.find((e) => e.id === exampleId), [meta, exampleId]);
  const unchanged =
    example &&
    example.role === role &&
    (role === "parent" || example.band === band) &&
    JSON.stringify(example.input) === JSON.stringify(input) &&
    JSON.stringify({ ...emptyIngredients, ...example.ingredients }) === JSON.stringify(ingredients);
  const canReplay = unchanged && example?.saved;
  const filled = meta ? meta.fields.filter((f) => input[f.key]?.trim()).length : 0;

  function loadExample(ex) {
    stop();
    setExampleId(ex.id);
    setRole(ex.role);
    if (ex.band) setBand(ex.band);
    setInput({ ...emptyInput(meta.fields), ...ex.input });
    setIngredients({ ...emptyIngredients, ...ex.ingredients });
    setRun(null);
  }
  function clearAll() {
    stop();
    setExampleId(null);
    setInput(emptyInput(meta.fields));
    setIngredients(emptyIngredients);
    setRun(null);
  }
  function stop() {
    abortRef.current?.abort();
    abortRef.current = null;
    clearTimeout(replayRef.current);
    setRun((r) => (r?.running ? { ...r, running: false, error: r.mode === "live" ? "중단했어요. 이미 끝난 단계의 비용은 나갔어요." : null } : r));
  }

  function replay() {
    stop();
    const saved = example.saved;
    const startedAt = Date.now();
    setRun({ mode: "replay", stages: [], result: null, startedAt, running: true });
    let i = 0;
    const next = () => {
      if (i < saved.stages.length) {
        const st = saved.stages[i++];
        setRun((r) => ({ ...r, stages: [...r.stages, st] }));
        replayRef.current = setTimeout(next, 700);
      } else {
        setRun((r) => ({ ...r, running: false, result: { status: saved.status, usage: null, ms: saved.ms, cost: saved.cost, model: saved.model } }));
      }
    };
    replayRef.current = setTimeout(next, 400);
  }

  async function generate() {
    if (!meta.live) return alert("서버가 라이브 모드가 아니에요 (API 키 없음 또는 DEMO_MODE).");
    if (!filled) return alert("질문에 하나 이상 답해 주세요.");
    const ok = confirm(`실제로 생성할까요?\n\n연구자 테스트에서는 첫 적격 후보를 자동 선택합니다. 실제 참여자는 직접 선택합니다. 모델 호출 최대 9회 이상(수정 포함).\n(${meta.model})`);
    if (!ok) return;
    stop();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const startedAt = Date.now();
    setRun({ mode: "live", stages: [], result: null, startedAt, running: true });
    const body = JSON.stringify({
      input: { ...input, role, band: role === "parent" ? undefined : band },
      ingredients,
      exampleId: unchanged ? exampleId : null,
      sessionId: "lab_" + startedAt.toString(36),
    });
    const doFetch = () =>
      fetch("/api/pipeline/run", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(accessCode.get() ? { "x-access-code": accessCode.get() } : {}) },
        body,
        signal: ctrl.signal,
      });
    try {
      let res = await doFetch();
      if (res.status === 401) {
        const c = prompt("접속 코드를 입력해 주세요");
        if (!c) throw new Error("접속 코드가 필요해요");
        accessCode.set(c.trim());
        res = await doFetch();
      }
      if (!res.ok || !res.body) throw new Error(`서버 응답 ${res.status}`);
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line) continue;
          const msg = JSON.parse(line);
          if (msg.type === "stage") setRun((r) => ({ ...r, stages: [...r.stages, msg.stage] }));
          else if (msg.type === "done") setRun((r) => ({ ...r, running: false, result: { ...msg.result, cost: costOf(msg.result.usage) } }));
          else if (msg.type === "error") setRun((r) => ({ ...r, running: false, error: msg.error }));
        }
      }
      setRun((r) => (r.running ? { ...r, running: false, error: r.error || "연결이 끊겼어요." } : r));
    } catch (e) {
      if (e.name === "AbortError") return;
      setRun((r) => ({ ...r, running: false, error: e.message }));
    }
  }

  if (err) return <div className="lab"><div className="lab-empty">{err}</div></div>;
  if (!meta) return <div className="lab"><div className="lab-empty">불러오는 중…</div></div>;

  const families = [...new Set(meta.examples.map((e) => e.family))];
  const ctx = { meta, input, ingredients };

  return (
    <div className="lab">
      <header className="lab-top">
        <div>
          <div className="lab-kicker">NightmAIre · 파이프라인 실험실</div>
          <h1>입력 → 4모듈 → 악몽</h1>
        </div>
        <div className="lab-model">{meta.live ? `라이브 · ${meta.model}` : "데모 모드 (새로 생성 불가)"}</div>
      </header>

      <div className="lab-grid">
        <section className="lab-left">
          <div className="lab-card">
            <div className="lab-h">예시 불러오기</div>
            <div className="ex-list">
              {families.map((fam) => {
                const items = meta.examples.filter((e) => e.family === fam);
                return (
                  <div key={fam} className="ex-row">
                    <div className="ex-fam">{items[0].familyLabel}</div>
                    <div className="ex-btns">
                      {items.map((e) => (
                        <button key={e.id} className={`ex-btn ${exampleId === e.id ? "on" : ""}`} onClick={() => loadExample(e)}>
                          {e.role === "parent" ? "부모" : e.band === "middle" ? "아이·중등" : "아이·초등"}
                          {e.saved && <span className="dot" title="저장된 결과 있음" />}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="lab-note"><span className="dot" /> 저장된 결과가 있는 예시는 비용 없이 다시 볼 수 있어요.</div>
          </div>

          <div className="lab-card">
            <div className="lab-h-row">
              <div className="lab-h">입력 {example && !unchanged && <span className="muted">· 예시를 고쳤어요</span>}</div>
              <button className="link" onClick={clearAll}>비우고 직접 입력</button>
            </div>
            <div className="seg">
              <button className={role === "child" ? "on" : ""} onClick={() => setRole("child")}>아이</button>
              <button className={role === "parent" ? "on" : ""} onClick={() => setRole("parent")}>부모</button>
              {role === "child" && (
                <>
                  <span className="seg-gap" />
                  <button className={band === "elem" ? "on" : ""} onClick={() => setBand("elem")}>초등 5~6</button>
                  <button className={band === "middle" ? "on" : ""} onClick={() => setBand("middle")}>중등 1~2</button>
                </>
              )}
            </div>
            {meta.fields.map((f) => (
              <label key={f.key} className="field">
                <span className="q"><b>{f.label}</b> {role === "parent" ? f.parent : f.child}</span>
                <textarea rows={2} value={input[f.key] || ""} onChange={(e) => setInput({ ...input, [f.key]: e.target.value })} />
              </label>
            ))}
          </div>

          <div className="lab-card">
            <div className="lab-h">조제실 재료 <span className="muted">(상상력 구멍)</span></div>
            <div className="q">어떤 가정을 넣을까? (물약 병)</div>
            <div className="potions">
              {ASSUMPTIONS.map(([k, ko, hint]) => {
                const on = ingredients.assumptions.includes(k);
                return (
                  <button key={k} className={`potion ${on ? "on" : ""}`}
                    onClick={() => setIngredients({ ...ingredients, assumptions: on ? ingredients.assumptions.filter((x) => x !== k) : [...ingredients.assumptions, k] })}>
                    <b>{ko}</b><span>{hint}</span>
                  </button>
                );
              })}
            </div>
            <label className="field"><span className="q">What if — 만약에…</span>
              <input value={ingredients.whatIf} onChange={(e) => setIngredients({ ...ingredients, whatIf: e.target.value })} placeholder="모든 친구에게 자신만의 AI 심판이 있다면?" />
            </label>
            <label className="field"><span className="q">비밀 재료 (꿈에 꼭 데려갈 것 하나)</span>
              <input value={ingredients.secret} onChange={(e) => setIngredients({ ...ingredients, secret: e.target.value })} placeholder="마법의 판결 도장" />
            </label>
            <div className="seg small">
              <span className="q">으스스함</span>
              <button className={ingredients.spooky === "mild" ? "on" : ""} onClick={() => setIngredients({ ...ingredients, spooky: "mild" })}>조금</button>
              <button className={ingredients.spooky === "spooky" ? "on" : ""} onClick={() => setIngredients({ ...ingredients, spooky: "spooky" })}>많이</button>
            </div>
          </div>

          <div className="lab-actions">
            {canReplay && <button className="lbtn" onClick={replay} disabled={run?.running}>저장된 결과 다시 보기 <span>무료</span></button>}
            <button className="lbtn primary" onClick={generate} disabled={run?.running || !meta.live}>새로 생성하기 <span>약 $1 · 4~5분</span></button>
            {run?.running && <button className="lbtn ghost" onClick={stop}>중단</button>}
          </div>
        </section>

        <section className="lab-right">
          {!run ? (
            <div className="lab-empty">
              왼쪽에서 예시를 고르거나 직접 입력한 뒤<br />"다시 보기" 또는 "새로 생성하기"를 눌러 주세요.
            </div>
          ) : (
            <Timeline run={run} now={now} ctx={ctx} role={role} band={band} />
          )}
        </section>
      </div>
    </div>
  );
}

function Timeline({ run, now, ctx, role, band }) {
  const seen = {};
  const lastName = run.stages.at(-1)?.name;
  const nextName = !run.running ? null : !lastName ? "risk_mapper" : lastName === "validator" ? "future_architect" : ORDER[ORDER.indexOf(lastName) + 1];
  return (
    <div className="tl">
      <div className="tl-head">
        <span className={`tag ${run.mode}`}>{run.mode === "replay" ? "저장된 결과 재생" : "실시간 생성"}</span>
        <span className="muted">{role === "parent" ? "부모" : band === "middle" ? "아이 · 중등" : "아이 · 초등"}</span>
        {run.running && run.mode === "live" && <span className="muted">· {fmtSec(now - run.startedAt)} 경과</span>}
      </div>
      {run.stages.map((st, i) => {
        seen[st.name] = (seen[st.name] || 0) + 1;
        return <StageCard key={i} stage={st} round={seen[st.name]} ctx={ctx} />;
      })}
      {run.running && nextName && (
        <div className="stage pending">
          <div className="st-hd"><span className="st-no">{STAGE[nextName].no}</span><b>{STAGE[nextName].name}</b><span className="muted">{run.mode === "live" ? "작업 중…" : ""}</span></div>
          <div className="bar"><i /></div>
        </div>
      )}
      {run.error && <div className="stage err">{run.error}</div>}
      {run.result && <Outcome result={run.result} stages={run.stages} />}
    </div>
  );
}

function StageCard({ stage, round, ctx }) {
  const s = STAGE[stage.name];
  const o = stage.output || {};
  return (
    <div className={`stage s-${stage.name}`}>
      <div className="st-hd">
        <span className="st-no">{s.no}</span><b>{s.name}</b><span className="en">{s.en}</span>
        {round > 1 && <span className="tag redo">{round}차 · 고쳐쓰기</span>}
        <span className="muted right">{fmtSec(stage.ms)}</span>
      </div>
      <div className="reads">읽는 것: {s.reads}</div>
      {stage.name === "risk_mapper" && <RiskView o={o} ctx={ctx} />}
      {stage.name === "future_architect" && <WheelView o={o} />}
      {stage.name === "dream_director" && <DreamView o={o} />}
      {stage.name === "validator" && <ValidatorView o={o} ctx={ctx} />}
      {!["risk_mapper","future_architect","dream_director","validator"].includes(stage.name)&&<pre className="body" style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{JSON.stringify(o,null,2)}</pre>}
    </div>
  );
}

function RiskView({ o, ctx }) {
  return (
    <div className="body">
      {o.situation && (
        <p><b>상황</b> {o.situation.lifeDomain} · AI 역할 "{o.situation.aiRole}" · <span className="chip">{o.situation.epistemic}</span><br /><span className="muted">{o.situation.summary}</span></p>
      )}
      {o.status === "no_match" && <p className="warn">관련 위험 없음</p>}
      {(o.matches || []).map((m, i) => {
        const r = ctx.meta.risks[m.riskId];
        return (
          <div key={i} className={`risk ${m.safeguardFlag ? "sg" : ""}`}>
            <div><code>{m.riskId}</code> {r?.name || "(분류표에 없는 id)"} <span className={`chip ${m.identifiedBy === "participant" ? "mine" : ""}`}>{m.identifiedBy === "participant" ? "참여자가 말한 걱정" : "시스템이 찾음"}</span>{m.safeguardFlag && <span className="chip sg">보호 절차</span>}</div>
            <div className="small">입력: "{m.inputSpan}"</div>
            <div className="small"><b>기제</b> {m.mechanism}</div>
            <div className="small muted"><b>매핑 근거</b> {m.mappingRationale || m.evidenceLimits} · {m.concernConnection}</div>
          </div>
        );
      })}
      {(o.emergentRisks || []).length > 0 && <p className="small"><b>새로운 위험 후보</b> {o.emergentRisks.map((e) => e.description).join(" / ")}</p>}
    </div>
  );
}

function WheelView({ o }) {
  if (o.status === "insufficient_grounding") return <div className="body warn">근거 있는 경로 없음</div>;
  const rec = (o.pathways || []).find((p) => p.id === o.recommended);
  const onPath = new Set(rec?.nodeIds || []);
  return (
    <div className="body">
      <p><b>중심</b> {o.center}</p>
      {(o.assumptions || []).map((a, i) => <p key={i} className="small"><span className="chip">{a.type}</span> {a.text}</p>)}
      <div className="wheel">
        {[1, 2, 3].map((ord) => (
          <div key={ord} className="ring">
            <div className="ring-h">{ord}차</div>
            {(o.nodes || []).filter((n) => n.order === ord).map((n) => (
              <div key={n.id} className={`node ${onPath.has(n.id) ? "on" : ""}`}>
                <span className={`epi ${n.epistemic}`}>{EPI[n.epistemic] || n.epistemic}</span>{n.text}
              </div>
            ))}
          </div>
        ))}
      </div>
      {rec && <p className="small"><b>추천 경로</b> {rec.summary}<br /><b>전환점</b> {rec.turningPoint}</p>}
    </div>
  );
}

function DreamView({ o }) {
  const tp = o.turningPoint;
  return (
    <div className="body dream">
      <div className="dream-title">「{o.title}」</div>
      <p className="small muted">{o.premise}</p>
      <p className="small"><b>꿈의 규칙</b> {o.rule}</p>
      <ol className="scenes">
        {(o.scenes || []).map((s, i) => (
          <li key={i} className={tp?.scene === i ? "tp" : ""}>
            <span className="beat">{BEAT[s.beat] || s.beat}</span>
            <p>{s.text}</p>
            <p className="img">그림: {s.image}</p>
            {tp?.scene === i && (
              <div className="tpbox"><b>되감기 지점</b> {tp.moment}<ul>{(tp.options || []).map((x, j) => <li key={j}>{x}</li>)}</ul></div>
            )}
          </li>
        ))}
      </ol>
      <p className="small"><b>성찰 질문</b> {o.reflectionQuestion}</p>
    </div>
  );
}

function ValidatorView({ o, ctx }) {
  return (
    <div className="body">
      <div className={`decision d-${o.decision}`}>{o.decision}</div>
      <div className="scores">
        {ctx.meta.criteria.map((c) => {
          const v = o.scores?.[c.key];
          return <div key={c.key} className={`sc v${v}`} title={c.question}><span>{c.name}</span><b>{v ?? "–"}</b></div>;
        })}
      </div>
      {(o.failures || []).length > 0 && (
        <ul className="fails">
          {o.failures.map((f, i) => (
            <li key={i}><code>{f.criterion}</code> <span className="muted">@ {f.location} → {f.module}</span><br />{f.problem}</li>
          ))}
        </ul>
      )}
      {o.summary && <p className="small muted">{o.summary}</p>}
    </div>
  );
}

function Outcome({ result, stages }) {
  const [label, desc] = STATUS[result.status] || [result.status, ""];
  return (
    <div className={`stage outcome o-${result.status}`}>
      <div className="st-hd"><b>출력</b><span className="tag">{label}</span></div>
      <p>{desc}</p>
      <p className="small muted">
        모델 호출 {stages.length}번 · {fmtSec(result.ms)}
        {result.cost != null && ` · $${result.cost.toFixed(2)}`}
        {result.model && ` · ${result.model}`}
      </p>
    </div>
  );
}

