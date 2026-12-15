import { useState } from "react";
import { Button } from "@/admin/ui/button";
import { Checkbox } from "@/admin/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/admin/ui/dialog";
import { Input } from "@/admin/ui/input";
import { Label } from "@/admin/ui/label";
import { Separator } from "@/admin/ui/separator";
import { Textarea } from "@/admin/ui/textarea";
import { RELATIONS, ROLE } from "@/admin/labels";
import { Field } from "./Field";

// 대화상자 틀: 열려 있는 채로 그려지고, 닫히면 onClose
function Modal({ title, desc, onClose, children }) {
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-heading2">{title}</DialogTitle>
          <DialogDescription className={desc ? undefined : "sr-only"}>{desc || title}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

// 관계 칸의 추천 값 (직접 적어도 된다). 아이 화면에 "지현 (엄마)"처럼 보인다. 비우면 "보호자".
const Relations = () => <datalist id="adm-relations">{RELATIONS.map((r) => <option key={r} value={r} />)}</datalist>;

function TestCheck({ checked, onChange, label }) {
  return (
    <Label className="font-normal">
      <Checkbox checked={checked} onCheckedChange={(v) => onChange(Boolean(v))} />
      {label}
    </Label>
  );
}

export function FamilyForm({ onClose, onSubmit }) {
  const [f, setF] = useState({ label: "", note: "", child: "", age: "", parent: "", relation: "", test: true });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const age = Number(f.age);
  const ok = f.label.trim() && f.child.trim() && f.parent.trim() && age >= 5 && age <= 18;
  return (
    <Modal title="가족 등록" desc="아이와 보호자의 개인 링크가 하나씩 만들어져요. 이름은 앱 화면에서 부르는 데만 쓰고 꿈 생성에는 넘기지 않아요." onClose={onClose}>
      <form
        className="grid gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          const done = await onSubmit({ label: f.label, note: f.note, test: f.test, child: { name: f.child, age }, parent: { name: f.parent, relation: f.relation } });
          setBusy(false);
          if (done) onClose();
        }}
      >
        <Field label="가족 이름표">{(id) => <Input id={id} placeholder="예: 가족 02" value={f.label} onChange={set("label")} autoFocus />}</Field>
        <div className="grid grid-cols-[1fr_7rem] gap-3">
          <Field label="아이 이름 (앱에서 부를 이름)">{(id) => <Input id={id} value={f.child} onChange={set("child")} />}</Field>
          <Field label="나이">{(id) => <Input id={id} type="number" min="5" max="18" placeholder="5~18" value={f.age} onChange={set("age")} />}</Field>
        </div>
        <div className="grid grid-cols-[1fr_7rem] gap-3">
          <Field label="보호자 이름">{(id) => <Input id={id} value={f.parent} onChange={set("parent")} />}</Field>
          <Field label="아이와의 관계">{(id) => <Input id={id} list="adm-relations" placeholder="엄마" value={f.relation} onChange={set("relation")} />}</Field>
        </div>
        <Relations />
        <Field label="메모 (선택)">{(id) => <Textarea id={id} rows={2} value={f.note} onChange={set("note")} />}</Field>
        <TestCheck checked={f.test} onChange={(test) => setF((x) => ({ ...x, test }))} label="테스트 가족 (실제 참여자가 아님)" />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>취소</Button>
          <Button type="submit" disabled={!ok || busy}>등록</Button>
        </DialogFooter>
      </form>
    </Modal>
  );
}

// 시각(ms) → 날짜 입력 칸의 값 "YYYY-MM-DD"
const ymd = (t) => { if (!t) return ""; const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

export function FamilyEdit({ family, onClose, onSubmit }) {
  const started = ymd(family.participants?.find((p) => p.state?.startedAt)?.state.startedAt);
  // 꿈 만들기 약속 시간은 가족 모두의 기록에 같은 값으로 들어 있다
  const [f, setF] = useState({ label: family.label, note: family.note || "", test: Boolean(family.test), dreamBy: family.participants?.find((p) => p.state?.dreamBy)?.state.dreamBy || "", startDate: ymd(family.participants?.find((p) => p.state?.startedAt)?.state.startedAt) });
  return (
    <Modal title="가족 정보 고치기" onClose={onClose}>
      <form className="grid gap-4" onSubmit={async (e) => { e.preventDefault(); const { startDate, ...rest } = f; if (await onSubmit(startDate && startDate !== started ? f : rest)) onClose(); }}>
        <Field label="가족 이름표">{(id) => <Input id={id} value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} autoFocus />}</Field>
        <Field label="메모">{(id) => <Textarea id={id} rows={2} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />}</Field>
        <Field label="연구 시작 날짜 (이날이 1일째. 비워 두면 각자 처음 들어온 날)">{(id) => <Input id={id} type="date" value={f.startDate} onChange={(e) => setF({ ...f, startDate: e.target.value })} />}</Field>
        <Field label="꿈 만들기 약속 시간 (가족이 같이 정한 시간, 비우면 표시하지 않음)">{(id) => <Input id={id} type="time" value={f.dreamBy} onChange={(e) => setF({ ...f, dreamBy: e.target.value })} />}</Field>
        <TestCheck checked={f.test} onChange={(test) => setF({ ...f, test })} label="테스트 가족" />
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>취소</Button>
          <Button type="submit" disabled={!f.label.trim()}>저장</Button>
        </DialogFooter>
      </form>
    </Modal>
  );
}

export function DeleteFamily({ family, onClose, onSubmit }) {
  const [v, setV] = useState("");
  const n = family.participants.reduce((s, p) => s + (p.state?.dreams?.length || 0), 0);
  return (
    <Modal title={`${family.label} 지우기`} desc={`이 가족의 참여자 ${family.participants.length}명과 꿈 ${n}개가 모두 지워져요. 되돌릴 수 없어요. 먼저 내보내기로 받아 두세요.`} onClose={onClose}>
      <Field label="확인을 위해 가족 이름표를 그대로 적어 주세요">{(id) => <Input id={id} placeholder={family.label} value={v} onChange={(e) => setV(e.target.value)} autoFocus />}</Field>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>취소</Button>
        <Button variant="destructive" disabled={v.trim() !== family.label} onClick={async () => { if (await onSubmit()) onClose(); }}>지우기</Button>
      </DialogFooter>
    </Modal>
  );
}

// 참여자 한 사람: 이름·나이·관계 고치기, 링크 다시 발급·끊기
export function PersonDialog({ person: p, onClose, onPatch }) {
  const [name, setName] = useState(p.name || "");
  const [age, setAge] = useState(p.age || "");
  const [relation, setRelation] = useState(p.relation || "");
  const [sure, setSure] = useState(false);
  const changed = name.trim() !== p.name || (p.role === "child" && Number(age) !== p.age) || (p.role === "parent" && relation.trim() !== (p.relation || ""));
  return (
    <Modal title={`${ROLE[p.role]} ${p.name}`} desc={`${p.family?.label || ""} · 링크 ?c=${p.code}${p.revoked ? " (끊김)" : ""}`} onClose={onClose}>
      <div className="grid grid-cols-[1fr_7rem] gap-3">
        <Field label="이름">{(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} />}</Field>
        {p.role === "child" && <Field label="나이">{(id) => <Input id={id} type="number" min="5" max="18" value={age} onChange={(e) => setAge(e.target.value)} />}</Field>}
        {p.role === "parent" && <Field label="아이와의 관계">{(id) => <Input id={id} list="adm-relations" placeholder="엄마" value={relation} onChange={(e) => setRelation(e.target.value)} />}</Field>}
        <Relations />
      </div>
      <Separator />
      <div className="grid gap-3">
        <div className="grid gap-1">
          <h3 className="text-sm font-semibold">링크</h3>
          <p className="text-sm text-muted-foreground">링크가 다른 사람에게 넘어갔다면 다시 발급하세요. 옛 링크는 바로 열리지 않게 되고, 기록은 그대로 남아요.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!sure ? (
            <Button variant="outline" onClick={() => setSure(true)}>링크 다시 발급</Button>
          ) : (
            <Button variant="destructive" onClick={async () => { await onPatch({ reissue: true }, "새 링크를 만들었어요. 다시 전달해 주세요."); setSure(false); }}>옛 링크를 끊고 새로 발급</Button>
          )}
          {p.revoked ? (
            <Button variant="outline" onClick={() => onPatch({ revoked: false }, "링크를 다시 이었어요")}>링크 다시 잇기</Button>
          ) : (
            <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => onPatch({ revoked: true }, "링크를 끊었어요")}>링크 끊기</Button>
          )}
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>닫기</Button>
        <Button disabled={!changed || !name.trim()} onClick={() => onPatch(p.role === "child" ? { name, age: Number(age) } : { name, relation }, "고쳤어요")}>저장</Button>
      </DialogFooter>
    </Modal>
  );
}
