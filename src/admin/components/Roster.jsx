import { CopyIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { Badge } from "@/admin/ui/badge";
import { Button } from "@/admin/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/admin/ui/table";
import { cn } from "@/admin/lib/utils";
import { ROLE, fmtTime, needsLook } from "@/admin/labels";
import { studyDay, DAYS } from "@/webapp/store.js";

const nights = Array.from({ length: DAYS }, (_, k) => k + 1);

// 일곱 밤 줄 (이 대시보드의 시그니처): 7일을 이어진 점 일곱 개로.
// 꿈을 만든 밤 = 채운 점과 개수, 빈 밤 = 고리, 아직 안 온 밤 = 옅은 고리, 오늘 = 가는 바깥 고리, 확인할 꿈 = warning.
function SevenNights({ dreams, day, started }) {
  return (
    <ol className="relative inline-flex gap-2 before:absolute before:inset-x-3 before:top-1/2 before:h-px before:bg-border" aria-label="7일 진행">
      {nights.map((k) => {
        const those = dreams.filter((d) => d.day === k);
        const n = those.filter((d) => d.nightmare || d.status === "brewing").length;
        const flag = those.some(needsLook);
        const future = !started || k > day;
        return (
          <li
            key={k}
            title={`${k}일째${n ? ` · 꿈 ${n}개` : ""}${flag ? " · 확인할 꿈 있음" : ""}`}
            className={cn(
              "relative grid size-6 place-items-center rounded-full border bg-background text-xs font-semibold tabular-nums",
              flag ? "border-warning bg-warning text-white" : n ? "border-primary bg-primary text-primary-foreground" : future ? "border-border/60" : "border-muted-foreground/40",
              started && k === day && "ring-1 ring-muted-foreground ring-offset-2 ring-offset-background",
            )}
          >
            {n || (flag ? "!" : "")}
          </li>
        );
      })}
    </ol>
  );
}

const head = "h-9 text-xs font-medium text-muted-foreground";

// 가족 한 곳: 참여자별 장부 표
export function Family({ family: f, onEdit, onDelete, onOpen, onManage, onCopy }) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <div className="flex items-center gap-2 border-b bg-muted/50 py-2 pr-2 pl-4">
        <h3 className="text-sm font-semibold">{f.label}</h3>
        <span className="text-xs text-muted-foreground">{f.test ? "테스트" : "실제 참여"}{f.note ? ` · ${f.note}` : ""}</span>
        <Button variant="ghost" size="icon-sm" className="ml-auto text-muted-foreground" aria-label={`${f.label} 고치기`} title="고치기" onClick={onEdit}><PencilIcon /></Button>
        <Button variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-destructive" aria-label={`${f.label} 지우기`} title="지우기" onClick={onDelete}><Trash2Icon /></Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className={cn(head, "pl-4 lg:w-[26%]")}>참여자</TableHead>
            <TableHead className={head}>일곱 밤</TableHead>
            <TableHead className={cn(head, "text-right")}>꿈</TableHead>
            <TableHead className={cn(head, "hidden lg:table-cell")}>마지막 활동</TableHead>
            <TableHead className={head}>개인 링크</TableHead>
            <TableHead className={cn(head, "pr-4")} />
          </TableRow>
        </TableHeader>
        <TableBody>
          {f.participants.map((p) => {
            const ds = p.state?.dreams || [];
            const started = Boolean(p.state?.startedAt);
            const day = studyDay(p.state);
            return (
              <TableRow key={p.id}>
                <TableCell className="py-3 pl-4">
                  <div className="font-semibold">{p.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {[ROLE[p.role], p.age ? `${p.age}세` : p.relation, !started ? "아직 열지 않음" : day > DAYS ? "7일 완료" : `${day}일째`].filter(Boolean).join(" · ")}
                  </div>
                </TableCell>
                <TableCell className="py-3"><SevenNights dreams={ds} day={day} started={started} /></TableCell>
                <TableCell className="py-3 text-right font-semibold tabular-nums">{ds.filter((d) => d.nightmare).length}</TableCell>
                <TableCell className="hidden py-3 text-muted-foreground tabular-nums lg:table-cell">{started ? fmtTime(p.updatedAt) : "–"}</TableCell>
                <TableCell className="py-3">
                  <div className="flex items-center gap-1">
                    <code className={cn("font-mono text-xs tracking-normal text-muted-foreground", p.revoked && "line-through opacity-60")}>?c={p.code}</code>
                    {p.revoked ? (
                      <Badge variant="destructive">끊김</Badge>
                    ) : (
                      <Button variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label={`${p.name}의 링크 복사`} title="링크 복사" onClick={() => onCopy(p)}><CopyIcon /></Button>
                    )}
                  </div>
                </TableCell>
                <TableCell className="py-3 pr-4 text-right">
                  <Button variant="outline" size="sm" onClick={() => onOpen(p.id)}>꿈 보기</Button>
                  <Button variant="ghost" size="sm" className="ml-1 text-muted-foreground" onClick={() => onManage(p)}>관리</Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
