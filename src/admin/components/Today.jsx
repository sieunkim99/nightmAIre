import { Button } from "@/admin/ui/button";
import { cn } from "@/admin/lib/utils";
import { ROLE, fmtTime } from "@/admin/labels";
import { dreamLabel } from "./StatusBadge";

const who = (p) => `${p.family.label} · ${ROLE[p.role]} ${p.name}`;

// 덜 급한 한 줄: 이름표 + 사람들
function Quiet({ label, people }) {
  if (!people.length) return null;
  return (
    <div className="py-3 text-sm sm:flex sm:gap-4">
      <dt className="w-36 shrink-0 font-medium text-muted-foreground">{label}</dt>
      <dd>{people.map((p) => `${p.name} (${p.family.label})`).join(", ")}</dd>
    </div>
  );
}

// 화면의 초점: 오늘 연구자가 봐야 하는 것
export function Today({ loaded, flagged, idle, unopened, sentToday, onOpen }) {
  const date = new Date().toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "long" });
  return (
    <section>
      <p className="text-label2 font-medium text-muted-foreground">
        오늘 · {date}
        {loaded && <span className="font-normal"> · 오늘 받은 재료 <span className="tabular-nums">{sentToday}</span>개</span>}
      </p>
      <h2 className="mt-1 text-title3 font-bold text-balance">
        {!loaded ? "불러오는 중…" : flagged.length ? <>확인할 꿈 <span className="tabular-nums">{flagged.length}</span>개</> : "확인할 꿈이 없어요"}
      </h2>

      {flagged.length > 0 && (
        <ul className="mt-4 divide-y border-y">
          {flagged.map(({ d, p }) => {
            const [label, variant] = dreamLabel(d);
            return (
              <li key={p.id + d.id} className="flex items-center gap-3 py-3">
                <span className={cn("size-2 shrink-0 rounded-full", variant === "destructive" ? "bg-destructive" : "bg-warning")} aria-hidden />
                <div className="min-w-0 flex-1 text-sm sm:flex sm:items-baseline sm:gap-3">
                  <p className="font-medium">{label}</p>
                  <p className="text-muted-foreground">{who(p)} · {d.day}일째</p>
                </div>
                <span className="hidden text-xs text-muted-foreground tabular-nums sm:block">{fmtTime(d.sentAt)}</span>
                <Button variant="outline" size="sm" onClick={() => onOpen(p.id)}>보기</Button>
              </li>
            );
          })}
        </ul>
      )}

      {(idle.length > 0 || unopened.length > 0) && (
        <dl className={cn("divide-y", flagged.length ? "border-b" : "mt-4 border-y")}>
          <Quiet label="오늘 아직 안 보냄" people={idle} />
          <Quiet label="링크를 아직 안 엶" people={unopened} />
        </dl>
      )}
    </section>
  );
}
