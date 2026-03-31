import React, { useEffect, useMemo, useRef, useState } from "react";

const FLOWISE_URL = "https://flowiseai.imagentu.cloud/api/v1/prediction/1e626c7a-9b6b-43a6-b561-0222cdd6bf64";
const FLOWISE_TOKEN = "Bearer QZxfXVUigrt1Yg0YK_QRZaOpghctmxSctBk7Hx4u98E";
const STORAGE_KEY = "fastship_chat_sessions_v2";
const BG_IMAGE = "https://cdn-platform.wareflex.io/web-marketing/resources/018f28ac-d34d-7275-b0ff-59860b13a9c1.jpg";
const BOT_AVATAR = "/lgt.jpg";

async function query(data) {
  const response = await fetch(FLOWISE_URL, {
    headers: { Authorization: FLOWISE_TOKEN, "Content-Type": "application/json" },
    method: "POST",
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Flowise error");
  return response.json();
}

function normalize(text) {
  return String(text)
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/_(.*?)_/g, "$1")
    .replace(/^\s*[-*]\s+/gm, "• ");
}

function welcomeMessage() {
  return { id: crypto.randomUUID(), role: "assistant", content: "Xin chào 👋 Mình là trợ lý FastShip. Rất vui được gặp bạn. Tôi có thể giúp gì cho bạn", createdAt: Date.now() };
}

function createSession(title) {
  return { id: crypto.randomUUID(), title: title || "Cuộc trò chuyện mới", messages: [welcomeMessage()], updatedAt: Date.now() };
}

function loadSessions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) && parsed.length ? parsed : [createSession("Trợ lý FastShip")];
  } catch {
    return [createSession("Trợ lý FastShip")];
  }
}

function titleFromText(text) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "Cuộc trò chuyện mới";
  return clean.length > 30 ? clean.slice(0, 30) + "..." : clean;
}

function Avatar(props) {
  const [err, setErr] = useState(false);
  const cls = props.className || "";
  if (err) return <div className={"grid place-items-center rounded-full bg-cyan-500 text-white " + cls}>FS</div>;
  return <img src={BOT_AVATAR} alt="avatar" className={"rounded-full object-cover " + cls} onError={() => setErr(true)} />;
}

function Typing() {
  return <div className="inline-flex items-center gap-1 rounded-2xl bg-white px-4 py-3 shadow-sm"><span className="typing-dot typing-dot-1" /><span className="typing-dot typing-dot-2" /><span className="typing-dot typing-dot-3" /></div>;
}

export default function FastShipChatbot() {
  const initial = useMemo(() => loadSessions(), []);
  const [sessions, setSessions] = useState(initial);
  const [activeId, setActiveId] = useState(initial[0].id);
  const [input, setInput] = useState("");
  const [typingId, setTypingId] = useState("");
  const listRef = useRef(null);

  const active = sessions.find((s) => s.id === activeId) || sessions[0];
  const isTyping = typingId === active.id;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [activeId, active.messages.length, isTyping]);

  const patchSession = (id, fn, title) => {
    setSessions((prev) => prev.map((s) => {
      if (s.id !== id) return s;
      return { ...s, title: s.title === "Cuộc trò chuyện mới" && title ? title : s.title, messages: fn(s.messages), updatedAt: Date.now() };
    }));
  };

  const addChat = () => {
    const next = createSession();
    setSessions((prev) => [next, ...prev]);
    setActiveId(next.id);
    setInput("");
  };

    const deleteChat = (id) => {
    const filtered = sessions.filter((s) => s.id !== id);
    const next = filtered.length ? filtered : [createSession("Trợ lý FastShip")];
    setSessions(next);
    if (!next.some((s) => s.id === activeId)) setActiveId(next[0].id);
  };

  const send = async () => {
    const text = input.trim();
    if (!text || typingId) return;

    const sessionId = active.id;
    const userMsg = { id: crypto.randomUUID(), role: "user", content: text, createdAt: Date.now() };
    patchSession(sessionId, (m) => [...m, userMsg], titleFromText(text));
    setInput("");
    setTypingId(sessionId);

    try {
      const result = await query({ question: text });
      const answer = result && (result.text || result.answer || result.response) ? (result.text || result.answer || result.response) : "He thong dang ban, vui long thu lai.";
      const botMsg = { id: crypto.randomUUID(), role: "assistant", content: normalize(answer), createdAt: Date.now() };
      patchSession(sessionId, (m) => [...m, botMsg]);
    } catch (e) {
      patchSession(sessionId, (m) => [...m, { id: crypto.randomUUID(), role: "assistant", content: "Khong the ket noi he thong luc nay.", createdAt: Date.now() }]);
    } finally {
      setTypingId("");
    }
  };

  const onKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden" style={{ backgroundImage: "linear-gradient(130deg, rgba(2,6,23,0.9), rgba(15,23,42,0.75)), url(" + BG_IMAGE + ")", backgroundSize: "cover", backgroundPosition: "center" }}>
      <style>{"@keyframes fadeInUp{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:translateY(0)}}@keyframes typing{0%,80%,100%{transform:scale(.6);opacity:.4}40%{transform:scale(1);opacity:1}}.message-fade{animation:fadeInUp .24s ease-out}.typing-dot{width:8px;height:8px;border-radius:9999px;background:#1e3a8a;display:inline-block;animation:typing 1.2s infinite ease-in-out}.typing-dot-2{animation-delay:.15s}.typing-dot-3{animation-delay:.3s}"}</style>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(34,211,238,0.22),transparent_35%),radial-gradient(circle_at_80%_10%,rgba(249,115,22,0.2),transparent_30%)]" />

      <div className="relative mx-auto flex h-screen max-w-7xl flex-col gap-3 p-3 md:h-[95vh] md:flex-row md:pt-6">
        <aside className="w-full rounded-3xl border border-white/15 bg-white/10 p-4 text-white backdrop-blur-xl md:w-80">
          <div className="mb-4 flex items-center gap-3"><Avatar className="h-12 w-12 border-2 border-cyan-300/70" /><div><h2 className="text-lg font-semibold">FastShip Assistant</h2><p className="text-xs text-cyan-100">Online 24/7 ⚡</p></div></div>
          <div className="mb-4"><button type="button" onClick={addChat} className="w-full rounded-2xl bg-cyan-400 px-4 py-3 text-base font-bold text-slate-900 shadow-lg shadow-cyan-500/30 transition hover:scale-[1.02] hover:bg-cyan-300">➕ Thêm cuộc trò chuyện</button></div>
          <div className="mb-2 flex items-center justify-between"><p className="text-xs uppercase tracking-[0.18em] text-cyan-100">Lịch sử chat</p><span className="rounded-full bg-white/15 px-2 py-1 text-[11px]">{sessions.length}</span></div>
          <div className="h-[calc(100vh-265px)] space-y-2 overflow-y-auto pr-1 md:h-[calc(95vh-220px)]">
            {sessions.map((s) => {
              const activeItem = s.id === active.id;
              const last = s.messages[s.messages.length - 1];
              return (
                <div key={s.id} className={"group rounded-2xl border p-3 " + (activeItem ? "border-cyan-300/70 bg-cyan-400/20" : "border-white/10 bg-white/5 hover:bg-white/10")}>
                  <button type="button" onClick={() => setActiveId(s.id)} className="w-full text-left"><p className="truncate text-sm font-semibold">💬 {String(s.title || "").replace(/Tro\s*ly/gi, "Trợ lý")}</p><p className="mt-1 line-clamp-2 text-xs text-white/75">{last && String(last.content).replace(/Tro\s*ly/gi, "Trợ lý")}</p></button>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-white/60"><span>{new Date(s.updatedAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}</span><button type="button" onClick={() => deleteChat(s.id)} className="rounded-xl bg-red-500/30 px-3 py-2 text-base text-red-100 ring-1 ring-red-300/70 shadow-md shadow-red-900/40 transition hover:bg-red-500/50">🗑</button></div>
                </div>
              );
            })}
          </div>
        </aside>

        <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border border-white/20 bg-white/85 shadow-2xl backdrop-blur-xl">
          <header className="flex items-center justify-between border-b border-slate-200/70 bg-white/90 px-4 py-3">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 border border-cyan-200" />
              <div>
                <p className="text-sm font-semibold text-slate-800">{String(active.title || "").replace(/Tro\s*ly/gi, "Trợ lý")}</p>
                <p className="text-xs text-slate-500">
                  📦Logistics Nội Địa
                  <br />
                  📍Tuyến: Toàn quốc
                  <br />
                  ✅ Cam kết: 12h-24h nhận hàng | Nguyên vẹn 100%
                  <br />
                  💸 Giá cước cạnh tranh - Phục vụ tận nơi
                  <br />
                  📩 Nhắn tin ngay để được hỗ trợ báo giá!
                </p>
              </div>
            </div>
            <div className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
              ● Online
            </div>
          </header>

          <main ref={listRef} className="flex-1 space-y-4 overflow-y-auto bg-slate-50/70 px-4 py-4 md:px-6">
            {active.messages.map((m) => {
              const isUser = m.role === "user";
              return (
                <div key={m.id} className={"message-fade flex " + (isUser ? "justify-end" : "justify-start")}>
                  <div className={"flex max-w-[86%] items-end gap-2 " + (isUser ? "flex-row-reverse" : "")}> {!isUser && <Avatar className="h-8 w-8 border border-cyan-200" />}<div className={"whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed " + (isUser ? "rounded-br-md bg-gradient-to-r from-orange-500 to-amber-500 text-white" : "rounded-bl-md border border-slate-200 bg-white text-slate-800")}>{String(m.content).replace(/Tro\s*ly/gi, "Trợ lý")}</div></div>
                </div>
              );
            })}

            {isTyping && <div className="message-fade flex justify-start"><div className="flex items-end gap-2"><Avatar className="h-8 w-8 border border-cyan-200" /><Typing /></div></div>}
          </main>

          <footer className="border-t border-slate-200/80 bg-white/95 px-4 py-3 md:px-6">
            <div className="mb-2 flex items-center gap-3 text-xs text-slate-500"><span className="rounded-full bg-sky-100 px-2 py-1 text-sky-700">🚀 Giao nhanh</span><span className="rounded-full bg-orange-100 px-2 py-1 text-orange-700">📦 An toàn</span><span className="rounded-full bg-emerald-100 px-2 py-1 text-emerald-700">📍 Theo dõi đơn</span></div>
            <div className="flex items-end gap-3"><textarea rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey} placeholder="Nhập nội dung cần hỗ trợ..." className="max-h-40 min-h-[50px] flex-1 resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100" /><button type="button" onClick={send} disabled={!input.trim() || !!typingId} className="inline-flex h-[50px] items-center justify-center rounded-2xl bg-gradient-to-r from-blue-700 to-cyan-500 px-5 font-semibold text-white shadow-lg shadow-cyan-500/30 disabled:cursor-not-allowed disabled:opacity-50">Gửi ✈</button></div>
          </footer>
        </section>
      </div>
    </div>
  );
}




