import { useStudio } from "../studioStore.js";
import StudioMap from "../ui/StudioMap.jsx";

export default function Lobby() {
  const director = useStudio((s) => s.director);
  const setDirector = useStudio((s) => s.setDirector);
  const goTo = useStudio((s) => s.goTo);
  return (
    <section className="room lobby">
      <p className="lobby-kicker">꿈 제작소 · 악몽 부서</p>
      <h1 className="lobby-title">오늘부터 감독님이에요</h1>
      <p className="lobby-role">
        여기서 찍는 악몽은 진짜 일어날 일이 아니라 미리 찍어 보는 거예요.
        말이 안 되면 감독님이 퇴짜 놓으셔도 돼요.
      </p>
      {/* TODO: 시연 20초 — 조감독의 기억 하나가 악몽 한 컷으로 변하는 과정 */}
      <label className="lobby-name">
        감독 이름
        <input value={director} onChange={(e) => setDirector(e.target.value)} placeholder="예: 지우" maxLength={12} />
      </label>
      <button className="room-next" disabled={!director.trim()} onClick={() => goTo("vault")}>
        기억 보관소로 가기
      </button>
      <StudioMap />
    </section>
  );
}
