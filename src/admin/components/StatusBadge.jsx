import { Badge } from "@/admin/ui/badge";
import { RESULT, STATUS } from "@/admin/labels";

// labels.js의 [말, 변형] 표에서 상태 표시를 만든다.
// 색은 확인이 필요할 때만 쓴다: warning·destructive만 배지, 나머지는 회색 글자.
export function StatusBadge({ map, k }) {
  const [label, variant] = map[k] || [k, "outline"];
  if (variant !== "warning" && variant !== "destructive") return <span className="text-xs whitespace-nowrap text-muted-foreground">{label}</span>;
  return <Badge variant={variant}>{label}</Badge>;
}

// 꿈 하나를 대표하는 [말, 변형]: 파이프라인 결과가 있으면 그것, 없으면 상태
export const dreamLabel = (d) => RESULT[d.gen?.result] || STATUS[d.status] || [d.status, "outline"];
