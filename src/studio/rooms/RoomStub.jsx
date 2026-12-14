// 아직 만들지 않은 방의 자리. 방 이름, 설계안 요약, 이 방이 채울 필드를 보여준다.
import { roomById, ROOMS } from "../rooms.js";
import { useStudio } from "../studioStore.js";

// 받침에 따라 "로"/"으로" (ㄹ 받침은 "로")
const ro = (w) => {
  const c = w.charCodeAt(w.length - 1) - 0xac00;
  if (c < 0 || c > 11171) return "로";
  const jong = c % 28;
  return jong === 0 || jong === 8 ? "로" : "으로";
};

export default function RoomStub({ id, children }) {
  const r = roomById[id];
  const goTo = useStudio((s) => s.goTo);
  const next = ROOMS[r.no + 1];
  return (
    <section className="room">
      <header className="room-head">
        <span className="room-no">{r.no}</span>
        <h2>{r.name}</h2>
        <span className="room-min">약 {r.minutes}분</span>
      </header>
      <p className="room-blurb">{r.blurb}</p>
      {children}
      {r.collects.length > 0 && (
        <p className="room-collects">이 방에서 모으는 것: {r.collects.join(", ")}</p>
      )}
      {next && (
        <button className="room-next" onClick={() => goTo(next.id)}>
          {next.name}{ro(next.name)} 가기
        </button>
      )}
    </section>
  );
}
