// 참여 가족 등록 명령 (연구자 대시보드 /?admin 의 "가족 등록"과 같은 일을 한다). 아이용·보호자용 개인 링크를 출력한다.
//   node scripts/add-family.mjs --label "가족 01" --child 하린 --age 10 --parent 지현 [--relation 엄마] [--child-code k7f2q9] [--parent-code p3m8x1] [--real] [--base https://…]
// 이름·나이는 사전 인터뷰·설문에서 받은 것. --real을 주지 않으면 테스트 가족(데모 버튼 보임)으로 만든다.
// 실제 아이 정보는 IRB·보호자 동의서의 저장 조항이 확정된 뒤에만 넣는다.
// 저장 위치는 서버와 같다: Supabase(표가 있고 연결되면) 또는 server/data/study.json.
import "dotenv/config";
import { createFamily, studyStorage } from "../server/study.mjs";

const arg = (n) => {
  const i = process.argv.indexOf("--" + n);
  return i === -1 ? undefined : process.argv[i + 1];
};
const flag = (n) => process.argv.includes("--" + n);

const base = (arg("base") || "http://localhost:5173").replace(/\/$/, "");
try {
  const fam = await createFamily({
    label: arg("label"),
    note: arg("note") || "",
    test: !flag("real"),
    child: { name: arg("child"), age: Number(arg("age")), code: arg("child-code") },
    parent: { name: arg("parent"), relation: arg("relation"), code: arg("parent-code") },
  });
  const { mode } = await studyStorage();
  console.log(`${fam.label}${fam.test ? " (테스트)" : ""} 등록 — 저장: ${mode === "supabase" ? "Supabase" : "server/data/study.json"}`);
  for (const p of fam.participants) console.log(`  ${p.role === "child" ? "아이  " : "보호자"} ${p.name}: ${base}/?c=${p.code}`);
  process.exit(0);
} catch (err) {
  console.error("등록하지 못했어요:", err.message);
  process.exit(1);
}
