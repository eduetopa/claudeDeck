import { useEffect, useState } from "react";
import { readFile } from "../api.js";

function getLanguageClass(filename) {
  const ext = filename.split(".").pop()?.toLowerCase();
  const map = {
    js: "javascript", jsx: "javascript", ts: "typescript", tsx: "typescript",
    py: "python", rb: "ruby", go: "go", rs: "rust", java: "java",
    css: "css", html: "html", json: "json", yaml: "yaml", yml: "yaml",
    md: "markdown", sh: "bash", bash: "bash",
  };
  return map[ext] || "text";
}

export default function FileViewer({ file, onClose }) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!file) return;
    setLoading(true);
    setError(null);
    readFile(file.path)
      .then(setContent)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [file?.path]);

  if (!file) return null;

  return (
    <div className="flex flex-col h-full bg-gray-950">
      <div className="px-3 py-2 border-b border-gray-800 flex items-center justify-between bg-gray-900">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs text-gray-400 truncate">{file.path}</span>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-white ml-2 flex-shrink-0">✕</button>
      </div>
      <div className="flex-1 overflow-auto scrollbar-thin">
        {loading ? (
          <div className="flex items-center justify-center h-full text-gray-500 text-sm">Loading...</div>
        ) : error ? (
          <div className="flex items-center justify-center h-full text-red-400 text-sm">{error}</div>
        ) : (
          <pre className="font-mono text-xs text-gray-300 p-3 leading-relaxed whitespace-pre-wrap break-all">
            {content.split("\n").map((line, i) => (
              <div key={i} className="flex">
                <span className="text-gray-600 select-none mr-4 text-right min-w-[2.5rem]">{i + 1}</span>
                <span>{line}</span>
              </div>
            ))}
          </pre>
        )}
      </div>
    </div>
  );
}
