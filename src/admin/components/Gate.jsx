import { useState } from "react";
import { Button } from "@/admin/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/admin/ui/card";
import { Input } from "@/admin/ui/input";
import { Field } from "./Field";

// 관리자 코드 입력 화면
export function Gate({ disabled, wrong, onSubmit }) {
  const [v, setV] = useState("");
  return (
    <div className="grid min-h-full place-items-center p-6">
      <Card className="w-full max-w-sm shadow-none">
        <CardHeader>
          <CardTitle className="text-heading2">연구자 대시보드</CardTitle>
          <CardDescription>
            {disabled ? "이 서버에는 관리자 코드(ADMIN_CODE)가 설정되어 있지 않아 대시보드가 닫혀 있어요." : "관리자 코드를 넣어 주세요."}
          </CardDescription>
        </CardHeader>
        {!disabled && (
          <CardContent>
            <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); if (v.trim()) onSubmit(v.trim()); }}>
              <Field label="관리자 코드">
                {(id) => <Input id={id} type="password" autoComplete="off" autoFocus aria-invalid={wrong || undefined} value={v} onChange={(e) => setV(e.target.value)} />}
              </Field>
              {wrong && <p className="text-label2 text-destructive" role="alert">코드가 맞지 않아요.</p>}
              <Button type="submit" className="w-full" disabled={!v.trim()}>들어가기</Button>
            </form>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
