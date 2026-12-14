import { useId } from "react";
import { Label } from "@/admin/ui/label";
import { cn } from "@/admin/lib/utils";

// 이름표 + 입력 칸 한 묶음. children은 id를 받는 함수.
export function Field({ label, className, children }) {
  const id = useId();
  return (
    <div className={cn("grid gap-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children(id)}
    </div>
  );
}
