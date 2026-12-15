// 연구자 대시보드 (/?admin) — 가족 등록·링크 관리, 가족별 7일 진행, 확인할 꿈 알림, 꿈 내용 보기, 데이터 내보내기.
// 서버의 /api/admin/* 를 쓴다 (api.js). ADMIN_CODE로 잠겨 있다.
// 디자인 규칙은 .interface-design/system.md (위계: 오늘 확인할 것 → 참여 가족 장부 → 전체 숫자).
// 화면 구성: ui/ = shadcn/ui 원본 컴포넌트, components/ = 이 대시보드의 조각, labels.js = 말과 배지 색, admin.css = 색 토큰과 Montage 글자 단계.
import { useCallback, useEffect, useMemo, useState } from "react";
import { DownloadIcon, PlusIcon } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/admin/ui/alert";
import { Badge } from "@/admin/ui/badge";
import { Button } from "@/admin/ui/button";
import { Toaster } from "@/admin/ui/sonner";
import { KEY, api, exportJson } from "./api";
import { linkOf, needsLook } from "./labels";
import { DreamSheet } from "./components/DreamSheet";
import { DeleteFamily, FamilyEdit, FamilyForm, PersonDialog } from "./components/FamilyDialogs";
import { Gate } from "./components/Gate";
import { Family } from "./components/Roster";
import { Today } from "./components/Today";
import { studyDay, DAYS } from "@/webapp/store.js";
import "./admin.css";

const REFRESH_MS = 15000;

export default function Admin() {
  const [code, setCode] = useState(() => sessionStorage.getItem(KEY) || "");
  const [data, setData] = useState(null);
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState(null); // { kind, ... }
  const [open, setOpen] = useState(null); // 옆 패널에 펼친 참여자 id

  const load = useCallback(
    async (c = code) => {
      try {
        setData(await api("/overview", { code: c }));
        setLocked(false);
        setError("");
      } catch (err) {
        if (err.status === 401 || err.status === 403) setLocked(err.status);
        else setError(err.message);
      }
    },
    [code],
  );
  useEffect(() => {
    load();
    const id = setInterval(() => document.visibilityState === "visible" && load(), REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  // 서버에 고치고 → 다시 읽고 → 알림
  const act = async (fn, done) => {
    try {
      await fn();
      await load();
      if (done) toast(done);
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  };

  const families = data?.families || [];
  const people = useMemo(() => families.flatMap((f) => f.participants.map((p) => ({ ...p, family: f }))), [families]);
  const dreamsAll = useMemo(() => people.flatMap((p) => (p.state?.dreams || []).map((d) => ({ d, p }))), [people]);
  const flagged = dreamsAll.filter(({ d }) => needsLook(d));
  const midnight = new Date().setHours(0, 0, 0, 0);
  const active = people.filter((p) => !p.revoked); // 링크가 살아 있는 참여자
  const opened = people.find((p) => p.id === open);
  const close = () => setDialog(null);

  if (locked)
    return (
      <Gate
        disabled={locked === 403}
        wrong={locked === 401 && Boolean(code)}
        onSubmit={(c) => {
          sessionStorage.setItem(KEY, c);
          setCode(c);
        }}
      />
    );

  const stat = (label, n) => <span key={label}>{label} <span className="font-medium text-foreground tabular-nums">{n}</span></span>;

  return (
    <div className="min-h-full">
      <main className="mx-auto max-w-5xl space-y-12 px-6 pt-8 pb-24">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
          <div>
            <h1 className="text-headline2 font-semibold">nightmAIre 연구자 대시보드</h1>
            {data && (
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                {stat("가족", families.length)}
                {stat("꿈", dreamsAll.filter(({ d }) => d.nightmare).length)}
                {stat("What if 답", dreamsAll.filter(({ d }) => d.whatIf).length)}
                <span>{data.live ? "실제 생성 (꿈마다 과금)" : "데모 생성 (비용 없음)"}</span>
                {data.storage.mode === "supabase" ? <span>Supabase에 저장</span> : <Badge variant="warning">이 컴퓨터 파일에 저장</Badge>}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" className="text-muted-foreground" onClick={() => exportJson(data)} disabled={!data}><DownloadIcon />내보내기</Button>
            <Button onClick={() => setDialog({ kind: "family" })}><PlusIcon />가족 등록</Button>
          </div>
        </header>

        {error && (
          <Alert variant="destructive">
            <AlertTitle>서버에서 읽지 못했어요</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {data?.storage.note && (
          <Alert>
            <AlertDescription>{data.storage.note}</AlertDescription>
          </Alert>
        )}

        <Today
          loaded={Boolean(data)}
          flagged={flagged}
          idle={active.filter((p) => p.state?.startedAt && studyDay(p.state) <= DAYS && !(p.state.dreams || []).some((d) => d.sentAt >= midnight))}
          unopened={active.filter((p) => !p.state?.startedAt)}
          sentToday={dreamsAll.filter(({ d }) => d.sentAt >= midnight).length}
          onOpen={setOpen}
        />

        <section>
          <h2 className="text-label2 font-medium text-muted-foreground">참여 가족</h2>
          <div className="mt-4 space-y-4">
            {data && !families.length && (
              <div className="rounded-lg border border-dashed px-6 py-12 text-center">
                <p className="text-sm font-semibold">아직 등록한 가족이 없어요</p>
                <p className="mt-1 text-sm text-muted-foreground">가족을 등록하면 아이와 보호자의 개인 링크가 만들어져요.</p>
              </div>
            )}
            {families.map((f) => (
              <Family
                key={f.id}
                family={f}
                onEdit={() => setDialog({ kind: "editFamily", family: f })}
                onDelete={() => setDialog({ kind: "deleteFamily", family: f })}
                onOpen={setOpen}
                onManage={(p) => setDialog({ kind: "person", person: { ...p, family: f } })}
                onCopy={(p) => navigator.clipboard.writeText(linkOf(p.code)).then(() => toast(`${p.name}의 링크를 복사했어요`), () => toast.error("복사하지 못했어요"))}
              />
            ))}
          </div>
        </section>
      </main>

      {opened && <DreamSheet person={opened} code={code} onClose={() => setOpen(null)} />}

      {dialog?.kind === "family" && <FamilyForm onClose={close} onSubmit={(body) => act(() => api("/families", { method: "POST", body, code }), "가족을 등록했어요")} />}
      {dialog?.kind === "editFamily" && <FamilyEdit family={dialog.family} onClose={close} onSubmit={(body) => act(() => api(`/families/${dialog.family.id}`, { method: "PATCH", body, code }), "고쳤어요")} />}
      {dialog?.kind === "deleteFamily" && <DeleteFamily family={dialog.family} onClose={close} onSubmit={() => act(() => api(`/families/${dialog.family.id}`, { method: "DELETE", code }), "가족을 지웠어요")} />}
      {dialog?.kind === "person" && (
        <PersonDialog
          person={people.find((p) => p.id === dialog.person.id) || dialog.person}
          onClose={close}
          onPatch={(body, done) => act(() => api(`/participants/${dialog.person.id}`, { method: "PATCH", body, code }), done)}
        />
      )}
      <Toaster position="bottom-center" />
    </div>
  );
}
