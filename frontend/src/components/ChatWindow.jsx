import { useEffect, useRef, useState } from "react";
import { sendChat, createWebSocket } from "../api.js";
import VoiceRecorder from "./VoiceRecorder.jsx";

export default function ChatWindow({ session }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const wsRef = useRef(null);
  const stripAnsi = (s) =>
    s.replace(/\x1b\[[0-9;]*[mGKHFJA-Za-z]/g, "").replace(/\x1b\][^\x07]*\x07/g, "");

  useEffect(() => {
    if (!session) return;
    setMessages([]);

    if (wsRef.current) wsRef.current.close();
    const ws = createWebSocket(session.id, (msg) => {
      if (msg.type === "delta" && msg.content) {
        const clean = stripAnsi(msg.content).trimEnd();
        if (!clean) return;
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === "assistant") {
            return [...prev.slice(0, -1), { ...last, content: last.content + "\n" + clean }];
          }
          return [...prev, { role: "assistant", content: clean }];
        });
      }
    });
    wsRef.current = ws;
    return () => ws.close();
  }, [session?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !session || sending) return;
    const text = input.trim();
    setInput("");
    setSending(true);
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    try {
      await sendChat(session.id, text);
    } finally {
      setSending(false);
    }
  };

  const handleTranscription = (text) => {
    if (text) {
      setMessages((prev) => [...prev, { role: "user", content: `🎤 ${text}` }]);
    }
  };

  if (!session) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-950">
        <div className="text-center text-gray-500">
          <div className="text-4xl mb-3">🤖</div>
          <div className="text-lg font-medium">Select or create a session</div>
          <div className="text-sm mt-1">to start chatting with Claude</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-950">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-800 bg-gray-900 flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${session.status === "running" ? "bg-green-400" : "bg-gray-500"}`} />
        <span className="font-medium text-white">{session.name}</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-3">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm whitespace-pre-wrap break-words ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white rounded-br-sm"
                  : "bg-gray-800 text-gray-100 rounded-bl-sm font-mono text-xs leading-relaxed"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-gray-800 bg-gray-900">
        <div className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Message Claude..."
            rows={1}
            style={{ resize: "none" }}
            className="flex-1 bg-gray-800 text-white text-sm px-3 py-2 rounded-xl outline-none focus:ring-1 focus:ring-indigo-500 placeholder-gray-500 min-h-[36px] max-h-32 overflow-auto"
            onInput={(e) => {
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 128) + "px";
            }}
          />
          <VoiceRecorder sessionId={session.id} onTranscription={handleTranscription} />
          <button
            onClick={handleSend}
            disabled={!input.trim() || sending}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-xl px-3 py-2 transition-colors"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
