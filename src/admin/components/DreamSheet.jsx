import { Fragment, useEffect, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/admin/ui/accordion";
import { Badge } from "@/admin/ui/badge";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/admin/ui/sheet";
import { api } from "@/admin/api";
import { Q, RESULT, ROLE, STATUS, fmtTime, needsLook } from "@/admin/labels";
import { ASSISTANTS } from "@/webapp/script.js";
import { StatusBadge } from "./StatusBadge";

const ORDER = Object.keys(Q);

function Section({ title, children }) {
  return (
    <section className="grid gap-2">
      <h4 className="text-label2 font-medium text-muted-foreground">{title}</h4>
      {children}
    </section>
  );
}

// 질문-답 표. rows: [이름, 값][]
function Defs({ rows, className = "text-body2" }) {
  return (
    <dl className={`grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-1 ${className}`}>
      {rows.map(([k, v], i) => (
        <Fragment key={i}>
          <dt className="text-label2 leading-6 text-muted-foreground">{k}</dt>
          <dd className="whitespace-pre-wrap">{v}</dd>
        </Fragment>
      ))}
    </dl>
  );
}

function Dream({ d, imgs, photo }) {
  const buddy = ASSISTANTS.find((a) => a.id === d.assistant);
  const g = d.gen || {};
  const meta = [
    `${fmtTime(d.sentAt)} 보냄`,
    buddy && `조수 ${buddy.name}`,
    d.photo && (d.photo.key ? "사진 붙임" : "사진 붙임(저장 전 방식, 사진 없음)"),
    g.ms && `${Math.round(g.ms / 1000)}초`,
    g.usage && `토큰 ${(g.usage.input + g.usage.output).toLocaleString()}`,
    g.images?.of && `그림 ${g.images.drawn}/${g.images.of}`,
    d.temp && "데모 꿈",
  ].filter(Boolean);
  const materials = [
    // 질문한 순서대로 (저장소는 열쇠 순서를 지켜 주지 않는다). 모르는 열쇠는 뒤에.
    ...Object.entries(d.input || {})
      .filter(([k]) => k !== "role")
      .sort(([a], [b]) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99))
      .map(([k, v]) => [Q[k] || k, String(v)]),
    ...(d.ingredients?.secret ? [["데려갈 물건", d.ingredients.secret]] : []),
    ["으스스함", d.ingredients?.spooky === "spooky" ? "꽤 으스스하게" : "조금만"],
  ];
  return (
    <AccordionItem value={d.id} className="rounded-lg border last:border-b">
      <AccordionTrigger className="items-center px-4 py-3 hover:no-underline">
        <span className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1">
          <span className="flex-1 font-semibold">{d.nightmare?.title || "(악몽 없음)"}</span>
          {g.result && RESULT[g.result] && <StatusBadge map={RESULT} k={g.result} />}
          <StatusBadge map={STATUS} k={d.status} />
          <span className="text-xs font-normal text-muted-foreground tabular-nums">{d.day}일째</span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="grid gap-5 border-t px-4 pt-4">
        <p className="text-xs text-muted-foreground">{meta.join(" · ")}</p>
        {g.error && <p className="text-label2 text-destructive">오류: {g.error}</p>}

        <Section title="재료 (참여자의 답)"><Defs rows={materials} /></Section>
        {/* 참여자가 붙인 AI 화면 사진과 서버가 읽은 내용. 본인의 앱과 가족에게는 보이지 않는다. */}
        {d.photo?.key && (
          <Section title="붙인 AI 화면">
            <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
              {photo ? <a href={photo} target="_blank" rel="noreferrer"><img src={photo} alt="참여자가 붙인 AI 화면" className="w-full rounded-md border" /></a> : <div className="grid h-32 place-items-center rounded-md border text-xs text-muted-foreground">사진 불러오는 중</div>}
              <div className="grid content-start gap-2">
                {d.photo.reading?.pii?.length > 0 && <p className="text-label2 text-destructive">개인정보 보임: {d.photo.reading.pii.join(", ")}</p>}
                {d.photo.reading ? (
                  <Defs rows={[["읽기", d.photo.reading.ok ? (d.photo.reading.demo ? "읽음 (데모 예시)" : "읽음") : "읽지 못함"], ["부탁한 것", d.photo.reading.asked || "-"], ["AI의 답", d.photo.reading.answered || "-"], ["주제", d.photo.reading.topic || "-"], ["참여자 확인", d.photo.confirmed ? "맞다고 함 (6번 질문 건너뜀)" : "확인 안 함 또는 고쳐 씀"]]} />
                ) : <p className="text-body2 text-muted-foreground">읽은 내용 없음</p>}
              </div>
            </div>
          </Section>
        )}
        {(g.presented?.length>0||d.selectionHistory?.length>0)&&<Section title="미래 탐색 및 선택"><Defs rows={[["미래 시점",d.ingredients?.timeHorizon||"미선택 (기존 기록)"],["등장 범위",d.ingredients?.socialScope||"미선택 (기존 기록)"],["가상 조건",(d.ingredients?.assumptions||[]).join(", ")],["직접 조건",d.ingredients?.whatIf||""],["제시 순서",(g.presentationHistory||[g.presented||[]]).map(list=>list.map(c=>c.title).join(" → ")).join("\n")],["선택 기록",(d.selectionHistory||[]).map(s=>s.skipped?"건너뜀":`${s.candidateId} · ${s.reason||"이유 없음"} · ${s.creativeIngredient||"재료 없음"}`).join("\n")]]}/></Section>}

        {g.validation?.failures?.length > 0 && (
          <Section title={`검증기 지적 (${g.validation.decision})`}>
            <ul className="grid gap-3 text-sm">
              {g.validation.failures.map((x, i) => (
                <li key={i}>
                  <p className="font-medium">{x.criterion}{x.location && <span className="ml-2 font-mono text-xs font-normal tracking-normal text-muted-foreground">{x.location}</span>}</p>
                  <p className="mt-0.5 text-muted-foreground">{x.problem}</p>
                </li>
              ))}
            </ul>
          </Section>
        )}
        {g.risks?.length > 0 && (
          <Section title="매핑된 위험">
            <div className="flex flex-wrap gap-1.5">
              {g.risks.map((r) => <Badge key={r.id} variant={r.safeguard ? "destructive" : "outline"} className="font-mono tracking-normal">{r.id}</Badge>)}
            </div>
          </Section>
        )}

        {d.nightmare && (
          <Section title="악몽">
            <p className="text-body2"><span className="font-semibold">규칙</span> {d.nightmare.rule}</p>
            <ol className="grid divide-y">
              {d.nightmare.scenes.map((s, i) => (
                <li key={i} className="grid gap-2 py-3 first:pt-1">
                  {imgs?.[i] && <img src={imgs[i]} alt="" loading="lazy" className="w-full max-w-sm rounded-md border" />}
                  <span className="text-label2 text-muted-foreground">{i + 1} · {s.beat}</span>
                  <p className="text-base whitespace-pre-wrap">{s.text}</p>
                </li>
              ))}
            </ol>
          </Section>
        )}

        <Section title="돌아보기 카드">
          {d.whatIf ? (
            d.whatIf.v === 2 ? (
              // 질문 6개 (2026-12-16부터)
              <Defs rows={reflectRows(d.whatIf)} />
            ) : (
              // 예전 두 질문으로 받은 답
              <Defs rows={[["위험하다고 느낌", d.whatIf.danger], ["이유", d.whatIf.why || "(안 씀)"], ["현실이 될까", d.whatIf.real], ["이유", d.whatIf.realWhy || "(안 씀)"], ["쓴 때", fmtTime(d.whatIf.at)]]} />
            )
          ) : (
            <p className="text-sm text-muted-foreground">아직 쓰지 않았어요.</p>
          )}
        </Section>
      </AccordionContent>
    </AccordionItem>
  );
}

// 옆 패널: 한 사람의 꿈 전부 (재료 답, 악몽, 검증 결과, 돌아보기 카드 답)
// 되돌아보기 카드(질문 6개)의 답을 표의 줄로
const reflectRows = (w) => [["위험하다고 생각한 부분", w.risk || "(안 씀)"], ["왜 위험한지", w.riskWhy || "(안 씀)"], ["실제로 일어날까", w.real || "(안 고름)"], ["든 감정", w.feeling || "(안 씀)"], ["새롭게 발견한 점", w.found || "(안 씀)"], ["과장된 부분", w.exaggerated || "(안 씀)"], ["쓴 때", fmtTime(w.at)]];

export function DreamSheet({ person: p, code, onClose }) {
  const dreams = [...(p.state?.dreams || [])].reverse();
  const [imgs, setImgs] = useState({});
  const hasPics = dreams.some((d) => d.nightmare?.scenes?.some((s) => s.imgKey));
  useEffect(() => {
    if (!hasPics) return;
    api(`/participants/${p.id}/images`, { code }).then(setImgs).catch(() => {});
  }, [p.id, hasPics, code]);

  const [photos, setPhotos] = useState({});
  const hasPhotos = dreams.some((d) => d.photo?.key);
  useEffect(() => {
    if (!hasPhotos) return;
    api(`/participants/${p.id}/photos`, { code }).then(setPhotos).catch(() => {});
  }, [p.id, hasPhotos, code]);

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full gap-0 sm:max-w-2xl">
        <SheetHeader className="border-b">
          <SheetTitle className="text-heading2">{p.name}의 꿈</SheetTitle>
          <SheetDescription>{p.family.label} · {ROLE[p.role]}{p.age ? ` · ${p.age}세` : ""} · 꿈 {dreams.filter((d) => d.nightmare).length}개</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-4">
          {!dreams.length && <p className="text-muted-foreground">아직 보낸 재료가 없어요.</p>}
          <Accordion type="multiple" defaultValue={dreams.filter(needsLook).map((d) => d.id)} className="grid gap-3">
            {dreams.map((d) => <Dream key={d.id} d={d} imgs={imgs[d.id]} photo={photos[d.id]} />)}
          </Accordion>
          {/* 가족의 꿈을 읽고 쓴 카드. 쓴 사람의 기록에만 있고, 꿈 주인의 앱에는 보이지 않는다. */}
          {Object.keys(p.state?.reflections || {}).length > 0 && (
            <div className="mt-6 grid gap-4">
              <h3 className="text-sm font-semibold">가족의 꿈에 쓴 돌아보기 카드 <span className="font-normal text-muted-foreground">(꿈 주인에게는 보이지 않음)</span></h3>
              {Object.entries(p.state.reflections).map(([id, w]) => {
                const owner = (p.family.participants || []).find((x) => (x.state?.dreams || []).some((d) => d.id === id));
                const title = owner?.state.dreams.find((d) => d.id === id)?.nightmare?.title;
                return <Section key={id} title={`${owner ? `${owner.name}의 꿈` : "가족의 꿈"}: ${title || id}`}><Defs rows={reflectRows(w)} /></Section>;
              })}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
