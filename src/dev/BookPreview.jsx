// 개발용 미리보기: 서버 로그에서 가장 최근 그림 있는 꿈을 꺼내 꿈 읽기 화면만 띄운다 (?book).
import { useEffect, useState } from "react";
import DreamPlayer from "../components/DreamPlayer.jsx";

export default function BookPreview() {
  const [dream, setDream] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    fetch("/api/events")
      .then((r) => r.json())
      .then(({ events }) => {
        const d = [...events].reverse().find((e) => e.type === "dream_result" && e.dream?.cuts?.some((c) => c.img));
        d ? setDream(d.dream) : setErr("그림이 있는 꿈 기록이 없어요.");
      })
      .catch((e) => setErr(String(e)));
  }, []);
  if (err) return <p style={{ padding: 24 }}>{err}</p>;
  if (!dream) return <p style={{ padding: 24 }}>불러오는 중…</p>;
  return <DreamPlayer dream={dream} mode="live" nickname="하린" onReaction={() => {}} onCritique={() => {}} />;
}
