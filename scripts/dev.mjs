// One command for a local demo. API gets an OS-assigned port; Vite advertises
// the only URL a developer needs and moves to the next port when occupied.
import { fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("../", import.meta.url));
const live = process.argv.includes("--live");
let web;
let stopping = false;
const api = fork(fileURLToPath(new URL("../server/index.mjs", import.meta.url)), [], {
  cwd: root,
  stdio: ["inherit", "inherit", "inherit", "ipc"],
  env: {
    ...process.env,
    NODE_ENV: "development",
    NIGHTMAIRE_API_PORT: "0",
    ...(live ? { DEMO_MODE: "0" } : { DEMO_MODE: "1", NIGHTMAIRE_STORAGE: "local" }),
  },
});

async function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  clearTimeout(startup);
  await web?.close();
  api.kill("SIGTERM");
  process.exitCode = code;
}
const startup = setTimeout(() => {
  console.error("API 서버 시작 시간이 초과됐어요.");
  void stop(1);
}, 30000);
api.once("error", err => { console.error(err.message); void stop(1); });
api.once("exit", code => { if (!stopping) void stop(code || 1); });
process.once("SIGINT", () => void stop());
process.once("SIGTERM", () => void stop());
api.once("message", async message => {
  if (message?.type !== "listening" || stopping) return;
  clearTimeout(startup);
  try {
    // Also inherited by Vite config when it restarts after a config edit.
    process.env.NIGHTMAIRE_API_PORT = String(message.port);
    web = await createServer({
      root,
      server: { port: 5173, strictPort: false, proxy: { "/api": `http://127.0.0.1:${message.port}` } },
    });
    if (stopping) { await web.close(); return; }
    await web.listen();
    console.log(live ? "\n라이브 개발 모드 · 생성 시 API 비용이 발생할 수 있어요." : "\n데모 미리보기 · 로컬 저장 · AI 생성 비용 없음");
    console.log("아래 Local 주소에서 흐름을 확인하고, /?admin 에서 참여자 링크를 추가하세요.\n");
    web.printUrls();
  } catch (err) { console.error(err.message); await stop(1); }
});
