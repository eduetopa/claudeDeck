import { useEffect, useState } from "react";
import { getDiff, getFileDiff } from "../api.js";

function parseDiff(diffText) {
  const lines = diffText.split("\n");
  return lines.map((line, i) => {
    let cls = "text-gray-300";
    if (line.startsWith("+") && !line.startsWith("+++")) cls = "text-green-400 bg-green-950";
    else if (line.startsWith("-") && !line.startsWith("---")) cls = "text-red-400 bg-red-950";
    else if (line.startsWith("@@")) cls = "text-blue-400 bg-blue-950";
    else if (line.startsWith("diff ") || line.startsWith("index ")) cls = "text-yellow-400";
    return { line, cls, i };
  });
}

export default function DiffViewer() {
  const [data, setData] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileDiff, setFileDiff] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const d = await getDiff();
      setData(d);
      if (d.modified?.length > 0) setSelectedFile(d.modified[0].path);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!selectedFile) return;
    getFileDiff(selectedFile).then((r) => setFileDiff(r.diff || ""));
  }, [selectedFile]);

  if (loading) {
    return <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">Loading diffs...</div>;
  }

  const displayDiff = selectedFile ? fileDiff : (data?.diff || "");
  const parsedLines = parseDiff(displayDiff);

  return (
    <div className="flex flex-col h-full bg-gray-950">
      <div className="px-3 py-2 border-b border-gray-800 flex items-center justify-between bg-gray-900">
        <span className="text-sm font-medium text-white">Git Diff</span>
        <button onClick={load} className="text-xs text-indigo-400 hover:text-indigo-300">Refresh</button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* File list */}
        <div className="w-36 flex-shrink-0 border-r border-gray-800 overflow-y-auto scrollbar-thin">
          <div
            onClick={() => setSelectedFile(null)}
            className={`px-2 py-1.5 cursor-pointer text-xs border-b border-gray-800 ${!selectedFile ? "bg-gray-800 text-white" : "text-gray-400 hover:bg-gray-800"}`}
          >
            All changes
          </div>
          {(data?.modified || []).map((f) => (
            <div
              key={f.path}
              onClick={() => setSelectedFile(f.path)}
              className={`px-2 py-1.5 cursor-pointer text-xs border-b border-gray-800 truncate ${
                selectedFile === f.path ? "bg-gray-800 text-white" : "text-gray-400 hover:bg-gray-800"
              }`}
              title={f.path}
            >
              <span className={`mr-1 font-bold ${f.status === "M" ? "text-yellow-400" : f.status === "A" ? "text-green-400" : "text-red-400"}`}>
                {f.status}
              </span>
              {f.path.split("/").pop()}
            </div>
          ))}
        </div>

        {/* Diff content */}
        <div className="flex-1 overflow-auto scrollbar-thin">
          {displayDiff ? (
            <pre className="font-mono text-xs leading-relaxed p-2">
              {parsedLines.map(({ line, cls, i }) => (
                <div key={i} className={`${cls} px-1`}>{line || " "}</div>
              ))}
            </pre>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500 text-sm">
              No changes
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
