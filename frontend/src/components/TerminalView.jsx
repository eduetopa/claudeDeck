import { useEffect, useRef, useState } from "react";
import { createWebSocket } from "../api.js";

export default function TerminalView({ session }) {
  const [output, setOutput] = useState("");
  const bottomRef = useRef(null);
  const wsRef = useRef(null);

  useEffect(() => {
    if (!session) return;
    setOutput("");

    if (wsRef.current) wsRef.current.close();
    const ws = createWebSocket(session.id, (msg) => {
      if (msg.type === "output") setOutput(msg.content);
    });
    wsRef.current = ws;
    return () => ws.close();
  }, [session?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [output]);

  if (!session) {
    return (
      <div className="flex-1 flex items-center justify-center bg-black text-gray-500 font-mono text-sm">
        No session selected
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-black">
      <div className="px-3 py-2 border-b border-gray-800 flex items-center gap-2 bg-gray-900">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <div className="w-3 h-3 rounded-full bg-yellow-500" />
          <div className="w-3 h-3 rounded-full bg-green-500" />
        </div>
        <span className="text-gray-400 text-xs font-mono ml-2">tmux — {session.name}</span>
      </div>
      <div className="flex-1 overflow-y-auto scrollbar-thin p-3">
        <pre className="font-mono text-xs text-green-400 whitespace-pre-wrap break-all leading-relaxed">
          {output || "Waiting for output..."}
        </pre>
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
